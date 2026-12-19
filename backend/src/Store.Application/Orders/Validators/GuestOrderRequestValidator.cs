using FluentValidation;
using Store.Application.Common.Validation;
using Store.Application.Orders.Requests;
using Store.Domain;
using static Store.Application.Orders.Validators.PlaceOrderRequestValidator;

namespace Store.Application.Orders.Validators;

/// <summary>
/// Guest checkout: the same shipping rules as <see cref="PlaceOrderRequestValidator"/> (no email),
/// plus the cart's limits on the items. Runs on the trimmed request.
/// </summary>
public sealed class GuestOrderRequestValidator : AbstractValidator<GuestOrderRequest>
{
    public GuestOrderRequestValidator()
    {
        RuleFor(request => request.ShippingName).NotEmpty().Length(MinNameLength, MaxNameLength);

        RuleFor(request => request.ShippingPhone)
            .NotEmpty()
            .MaximumLength(PhoneNumbers.MaxLength)
            .Must(PhoneNumbers.IsValid)
            .WithMessage(PhoneNumbers.InvalidMessage);

        RuleFor(request => request.GovernorateId)
            .NotNull()
            .WithMessage(ChooseGovernorateMessage)
            .GreaterThan(0)
            .WithMessage(ChooseGovernorateMessage);
        RuleFor(request => request.AddressLine).NotEmpty().Length(MinAddressLength, MaxAddressLength);
        RuleFor(request => request.Notes).MaximumLength(MaxNotesLength);

        RuleFor(request => request.Items)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .WithMessage("Your cart is empty.")
            .Must(items => items!.Count <= StoreLimits.MaxCartLines)
            .WithMessage($"An order can have at most {StoreLimits.MaxCartLines} different items.")
            .Must(items => items!.Select(item => item.VariantId).Distinct().Count() == items!.Count)
            .WithMessage("Each item can appear only once.");

        RuleForEach(request => request.Items).ChildRules(item =>
        {
            item.RuleFor(line => line.VariantId).GreaterThan(0);
            item.RuleFor(line => line.Quantity).InclusiveBetween(1, StoreLimits.MaxQuantityPerVariant);
        });
    }
}
