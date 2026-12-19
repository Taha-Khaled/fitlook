namespace Store.Application.Orders.Requests;

/// <summary>
/// Shipping details for a cash-on-delivery checkout (FR-014). The governorate sets the shipping fee;
/// the order stores its English name as the city.
/// </summary>
public sealed record PlaceOrderRequest(
    string ShippingName,
    string ShippingPhone,
    int? GovernorateId,
    string AddressLine,
    string? Notes);
