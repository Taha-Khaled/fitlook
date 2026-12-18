using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Store.Application.Common;
using Store.Application.Orders.Requests;
using Store.Application.Orders.Responses;
using Store.Application.Orders.Services;

namespace Store.API.Controllers;

/// <summary>
/// Checkout without an account: anyone can place a cash-on-delivery order from their browser cart
/// with shipping details only (no email). The order cannot be viewed through the API afterwards.
/// </summary>
[ApiController]
[Route("api/guest-orders")]
[AllowAnonymous]
public sealed class GuestOrdersController(CheckoutService checkout, IOptions<ShopOptions> shopOptions) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType<OrderDetailsResponse>(StatusCodes.Status201Created)]
    public async Task<IActionResult> PlaceOrder([FromBody] GuestOrderRequest request, CancellationToken cancellationToken)
    {
        var order = await checkout.GuestCheckoutAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, order);
    }

    /// <summary>The shipping fee added to every order, to show at guest checkout.</summary>
    [HttpGet("shipping")]
    public ShippingFeeResponse Shipping() => new(shopOptions.Value.ShippingFee);
}

public sealed record ShippingFeeResponse(decimal Fee);
