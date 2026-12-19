using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Store.Application.Cart.Responses;
using Store.Application.Common;
using Store.Application.Common.Errors;
using Store.Application.Common.Validation;
using Store.Application.Orders.Requests;
using Store.Application.Orders.Responses;
using Store.Application.Orders.Validators;
using ValidationException = Store.Application.Common.Errors.ValidationException;
using Store.Domain;
using Store.Domain.Entities;

namespace Store.Application.Orders.Services;

/// <summary>
/// Cash-on-delivery checkout (FR-014–FR-020, research R5). Each attempt re-reads the cart and stock,
/// deducts stock through the domain, creates the Pending order and empties the cart in one
/// transaction. Every variant UPDATE carries the variant's rowversion, so a competing checkout makes
/// this attempt fail as a whole and the next attempt sees the real stock: the store never oversells.
/// </summary>
public sealed class CheckoutService(
    IAppDbContext db,
    IOrderNumberGenerator orderNumbers,
    IValidator<PlaceOrderRequest> validator,
    IValidator<GuestOrderRequest> guestValidator,
    TimeProvider timeProvider,
    ILogger<CheckoutService> logger)
{
    public async Task<OrderDetailsResponse> CheckoutAsync(
        int userId,
        PlaceOrderRequest request,
        CancellationToken cancellationToken = default)
    {
        var shipping = Normalize(request);
        await validator.ValidateOrThrowAsync(shipping, cancellationToken);
        var governorate = await GovernorateAsync(shipping.GovernorateId!.Value, cancellationToken);

        var attempt = 0;
        var order = await ConcurrencyRetry.RunAsync(
            db,
            token => PlaceOnceAsync(userId, shipping, governorate, ++attempt, token),
            () => CheckoutConflict(userId),
            cancellationToken);

        return OrderMapping.ToDetails(order);
    }

    /// <summary>
    /// A guest order (no account): the items come from the visitor's browser cart and are checked
    /// against the current catalog and stock exactly like a customer's cart; the order has no user.
    /// </summary>
    public async Task<OrderDetailsResponse> GuestCheckoutAsync(
        GuestOrderRequest request,
        CancellationToken cancellationToken = default)
    {
        var normalized = Normalize(request);
        await guestValidator.ValidateOrThrowAsync(normalized, cancellationToken);
        var governorate = await GovernorateAsync(normalized.GovernorateId!.Value, cancellationToken);
        var shipping = new ShippingDetails(
            normalized.ShippingName,
            normalized.ShippingPhone,
            governorate.NameEn,
            normalized.AddressLine,
            normalized.Notes);

        var attempt = 0;
        var order = await ConcurrencyRetry.RunAsync(
            db,
            token => PlaceGuestOnceAsync(shipping, governorate.ShippingFee, normalized.Items!, ++attempt, token),
            () => CheckoutConflict(null),
            cancellationToken);

        return OrderMapping.ToDetails(order);
    }

    /// <summary>One guest attempt; runs inside the transaction opened by <see cref="ConcurrencyRetry"/>.</summary>
    private async Task<Order> PlaceGuestOnceAsync(
        ShippingDetails shipping,
        decimal shippingFee,
        IReadOnlyList<GuestOrderItemRequest> lines,
        int attempt,
        CancellationToken cancellationToken)
    {
        var ids = lines.Select(line => line.VariantId).ToList();
        var variants = await db.ProductVariants
            .Include(variant => variant.Product)
            .Include(variant => variant.Color)
            .Include(variant => variant.Size)
            .Where(variant => ids.Contains(variant.Id))
            .ToDictionaryAsync(variant => variant.Id, cancellationToken);

        var changed = lines
            .Select(line => (Line: line, Variant: variants.GetValueOrDefault(line.VariantId)))
            .Select(entry => (entry.Line, entry.Variant, Status: StatusOf(entry.Variant, entry.Line.Quantity)))
            .Where(entry => entry.Status != CartItemStatus.Available)
            .ToList();
        if (changed.Count > 0)
        {
            logger.LogInformation("Guest checkout refused: {ChangedCount} cart lines changed", changed.Count);
            throw CartChanged(changed.Select(entry =>
                new ChangedLine(null, entry.Line.VariantId, entry.Status, entry.Variant?.Stock ?? 0)));
        }

        var items = lines.Select(line => Purchase(null, variants[line.VariantId], line.Quantity)).ToList();
        var orderNumber = await orderNumbers.NextAsync(cancellationToken);
        var order = Order.CreatePending(
            orderNumber,
            userId: null,
            shipping,
            items,
            shippingFee,
            timeProvider.GetUtcNow().UtcDateTime);

        db.Orders.Add(order);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation(
            "Guest order {OrderNumber} placed ({LineCount} lines, attempt {Attempt})",
            order.OrderNumber,
            items.Count,
            attempt);
        return order;
    }

    /// <summary>One attempt; runs inside the transaction opened by <see cref="ConcurrencyRetry"/>.</summary>
    private async Task<Order> PlaceOnceAsync(
        int userId,
        PlaceOrderRequest shipping,
        Governorate governorate,
        int attempt,
        CancellationToken cancellationToken)
    {
        var lines = await LoadCartAsync(userId, cancellationToken);
        if (lines.Count == 0)
        {
            throw new BadRequestException(ErrorCodes.CartEmpty, "Your cart is empty.");
        }

        EnsureAllAvailable(userId, lines);
        var items = lines.Select(line => Purchase(line.Id, line.ProductVariant, line.Quantity)).ToList();

        var orderNumber = await orderNumbers.NextAsync(cancellationToken);
        var order = Order.CreatePending(
            orderNumber,
            userId,
            new ShippingDetails(shipping.ShippingName, shipping.ShippingPhone, governorate.NameEn, shipping.AddressLine, shipping.Notes),
            items,
            governorate.ShippingFee,
            timeProvider.GetUtcNow().UtcDateTime);

        db.Orders.Add(order);
        db.CartItems.RemoveRange(lines);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation(
            "Order {OrderNumber} placed by user {UserId} ({LineCount} lines, attempt {Attempt})",
            order.OrderNumber,
            userId,
            items.Count,
            attempt);
        return order;
    }

    /// <summary>The customer's cart lines, tracked, with what the stock check and the snapshots need.</summary>
    private Task<List<CartItem>> LoadCartAsync(int userId, CancellationToken cancellationToken) =>
        db.CartItems
            .Include(line => line.ProductVariant).ThenInclude(variant => variant.Product)
            .Include(line => line.ProductVariant).ThenInclude(variant => variant.Color)
            .Include(line => line.ProductVariant).ThenInclude(variant => variant.Size)
            .Where(line => line.UserId == userId)
            .OrderBy(line => line.AddedAt)
            .ThenBy(line => line.Id)
            .ToListAsync(cancellationToken);

    /// <summary>FR-016: nothing is created when any line is no longer purchasable as it stands.</summary>
    private void EnsureAllAvailable(int userId, List<CartItem> lines)
    {
        var changed = lines
            .Select(line => (Line: line, Status: StatusOf(line.ProductVariant, line.Quantity)))
            .Where(entry => entry.Status != CartItemStatus.Available)
            .ToList();

        if (changed.Count == 0)
        {
            return;
        }

        logger.LogInformation("Checkout of user {UserId} refused: {ChangedCount} cart lines changed", userId, changed.Count);
        throw CartChanged(changed.Select(entry =>
            new ChangedLine(entry.Line.Id, entry.Line.ProductVariantId, entry.Status, entry.Line.ProductVariant.Stock)));
    }

    /// <summary>
    /// Deducts the stock and snapshots the current catalog data for the order. <paramref name="itemId"/>
    /// is the cart line's id (null for a guest line), for the error.
    /// </summary>
    private static OrderItem Purchase(int? itemId, ProductVariant variant, int quantity)
    {
        try
        {
            variant.Deduct(quantity);
        }
        catch (DomainException)
        {
            // Backstop (research R1): the stock check above normally reports this first.
            throw CartChanged([new ChangedLine(itemId, variant.Id, CartItemStatus.QuantityReduced, variant.Stock)]);
        }

        return new OrderItem(
            variant.Id,
            variant.Product.Name,
            variant.Color.Name,
            variant.Size.Name,
            variant.Product.Price,
            quantity);
    }

    /// <summary>Same rules as the cart's SQL status (research R7), on loaded data; a missing variant is unavailable.</summary>
    private static CartItemStatus StatusOf(ProductVariant? variant, int quantity)
    {
        if (variant is null || !variant.Product.IsActive)
        {
            return CartItemStatus.Unavailable;
        }

        if (variant.Stock == 0)
        {
            return CartItemStatus.OutOfStock;
        }

        return variant.Stock < quantity ? CartItemStatus.QuantityReduced : CartItemStatus.Available;
    }

    /// <summary>A line that cannot be bought as it stands. <see cref="ItemId"/> is null for a guest line.</summary>
    private sealed record ChangedLine(int? ItemId, int VariantId, CartItemStatus Status, int Stock);

    private static ConflictException CartChanged(IEnumerable<ChangedLine> changed) =>
        new(
            ErrorCodes.CartChanged,
            "Some items in your cart changed. Review your cart and try again.",
            new
            {
                items = changed.Select(line => new
                {
                    itemId = line.ItemId,
                    variantId = line.VariantId,
                    status = line.Status,
                    maxQuantity = Math.Min(line.Stock, StoreLimits.MaxQuantityPerVariant)
                }).ToList()
            });

    /// <summary><paramref name="userId"/> is null for a guest checkout.</summary>
    private ConflictException CheckoutConflict(int? userId)
    {
        logger.LogWarning(
            "Checkout of user {UserId} gave up after {Attempts} conflicting attempts",
            userId?.ToString() ?? "guest",
            ConcurrencyRetry.MaxAttempts);
        return new ConflictException(ErrorCodes.CheckoutConflict, "Your order could not be placed right now. Please try again.");
    }

    /// <summary>The chosen governorate (its fee and name go on the order); unknown → a field error.</summary>
    private async Task<Governorate> GovernorateAsync(int governorateId, CancellationToken cancellationToken) =>
        await db.Governorates.AsNoTracking().SingleOrDefaultAsync(governorate => governorate.Id == governorateId, cancellationToken)
        ?? throw ValidationException.ForField("governorateId", PlaceOrderRequestValidator.ChooseGovernorateMessage);

    private static GuestOrderRequest Normalize(GuestOrderRequest request) =>
        new(
            request.ShippingName?.Trim() ?? string.Empty,
            request.ShippingPhone?.Trim() ?? string.Empty,
            request.GovernorateId,
            request.AddressLine?.Trim() ?? string.Empty,
            string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
            request.Items);

    private static PlaceOrderRequest Normalize(PlaceOrderRequest request) =>
        new(
            request.ShippingName?.Trim() ?? string.Empty,
            request.ShippingPhone?.Trim() ?? string.Empty,
            request.GovernorateId,
            request.AddressLine?.Trim() ?? string.Empty,
            string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim());
}
