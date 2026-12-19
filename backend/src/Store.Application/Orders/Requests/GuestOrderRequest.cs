namespace Store.Application.Orders.Requests;

/// <summary>
/// A cash-on-delivery order placed without an account: the shipping details (same rules as
/// <see cref="PlaceOrderRequest"/>, no email) and the items of the visitor's browser cart.
/// </summary>
public sealed record GuestOrderRequest(
    string ShippingName,
    string ShippingPhone,
    int? GovernorateId,
    string AddressLine,
    string? Notes,
    IReadOnlyList<GuestOrderItemRequest>? Items);

/// <summary>One cart line: the variant and how many.</summary>
public sealed record GuestOrderItemRequest(int VariantId, int Quantity);
