using Shouldly;
using Store.Application.Orders.Requests;
using Store.Application.Orders.Validators;

namespace Store.Infrastructure.Tests.Orders;

/// <summary>Guest checkout rules; no database needed.</summary>
public class GuestOrderRequestValidatorTests
{
    private readonly GuestOrderRequestValidator _validator = new();

    private static GuestOrderRequest Request(params GuestOrderItemRequest[] items) =>
        new("Guest Buyer", "01012345678", 1, "12 Tahrir Street", null, items);

    [Fact]
    public void ValidOrder_Passes() =>
        _validator.Validate(Request(new GuestOrderItemRequest(1, 2), new GuestOrderItemRequest(2, 5))).IsValid.ShouldBeTrue();

    [Fact]
    public void NoEmailIsNeeded_ButTheShippingRulesApply()
    {
        var result = _validator.Validate(new GuestOrderRequest("", "+20abc", null, "", null, [new(1, 1)]));

        result.Errors.Select(error => error.PropertyName).Distinct()
            .ShouldBe(["ShippingName", "ShippingPhone", "GovernorateId", "AddressLine"], ignoreOrder: true);
    }

    [Fact]
    public void EmptyOrMissingItems_Fail()
    {
        _validator.Validate(Request()).IsValid.ShouldBeFalse();
        _validator.Validate(Request() with { Items = null }).IsValid.ShouldBeFalse();
    }

    [Theory]
    [InlineData(0, 1)]
    [InlineData(1, 0)]
    [InlineData(1, 6)]
    public void BadItem_Fails(int variantId, int quantity) =>
        _validator.Validate(Request(new GuestOrderItemRequest(variantId, quantity))).IsValid.ShouldBeFalse();

    [Fact]
    public void SameVariantTwice_Fails() =>
        _validator.Validate(Request(new GuestOrderItemRequest(1, 1), new GuestOrderItemRequest(1, 2))).IsValid.ShouldBeFalse();

    [Fact]
    public void MoreThan30Lines_Fails()
    {
        var items = Enumerable.Range(1, 31).Select(id => new GuestOrderItemRequest(id, 1)).ToArray();

        _validator.Validate(Request(items)).IsValid.ShouldBeFalse();
    }
}
