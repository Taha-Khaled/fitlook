using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Shouldly;
using Store.API.Tests.Fixtures;
using static Store.API.Tests.Fixtures.CartRecords;

namespace Store.API.Tests;

/// <summary>Guest checkout: anyone can order from their browser cart with shipping details only. Own database: orders change stock.</summary>
public class GuestCheckoutTests(StoreApiFactory factory) : IClassFixture<StoreApiFactory>
{
    private static object GuestOrder(params object[] items) => new
    {
        shippingName = "Guest Buyer",
        shippingPhone = "01012345678",
        governorateId = 1,
        addressLine = "12 Tahrir Street",
        notes = (string?)null,
        items
    };

    private Task<HttpResponseMessage> PlaceAsync(object body)
    {
        var client = factory.CreateClient();
        return client.PostAsJsonAsync("/api/guest-orders", body);
    }

    [Fact]
    public async Task WithoutLogin_CreatesPendingOrderWithoutAccount_AndDeductsStock()
    {
        var variantId = await factory.VariantIdAsync(RibbedTopWhiteS);
        var stockBefore = await factory.StockAsync(RibbedTopWhiteS);

        var response = await PlaceAsync(GuestOrder(new { variantId, quantity = 2 }));

        response.StatusCode.ShouldBe(HttpStatusCode.Created);
        var order = await response.ReadOrderAsync();
        order.Status.ShouldBe("Pending");
        order.Subtotal.ShouldBe(600m);
        order.ShippingFee.ShouldBe(50m);
        order.Total.ShouldBe(650m);
        order.ShippingName.ShouldBe("Guest Buyer");
        order.Items.ShouldHaveSingleItem().Quantity.ShouldBe(2);
        (await factory.StockAsync(RibbedTopWhiteS)).ShouldBe(stockBefore - 2);

        await using var context = factory.CreateDbContext();
        var stored = await context.Orders.SingleAsync(saved => saved.Id == order.Id);
        stored.UserId.ShouldBeNull();
        stored.ShippingPhone.ShouldBe("01012345678");
    }

    [Fact]
    public async Task MoreThanInStock_Returns409CartChanged_AndCreatesNothing()
    {
        var variantId = await factory.VariantIdAsync(RibbedTopWhiteS);
        await using (var context = factory.CreateDbContext())
        {
            await context.ProductVariants.Where(variant => variant.Id == variantId)
                .ExecuteUpdateAsync(set => set.SetProperty(variant => variant.Stock, 1));
        }

        var response = await PlaceAsync(GuestOrder(new { variantId, quantity = 3 }));

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await response.ReadErrorAsync()).Code.ShouldBe("cartChanged");
        (await factory.StockAsync(RibbedTopWhiteS)).ShouldBe(1);
    }

    [Fact]
    public async Task UnknownVariant_Returns409CartChanged()
    {
        var response = await PlaceAsync(GuestOrder(new { variantId = 999_999, quantity = 1 }));

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await response.ReadErrorAsync()).Code.ShouldBe("cartChanged");
    }

    [Fact]
    public async Task NoItems_Returns400ValidationFailed()
    {
        var response = await PlaceAsync(GuestOrder());

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await response.ReadErrorAsync()).Code.ShouldBe("validationFailed");
    }

    [Fact]
    public async Task UnknownGovernorate_Returns400OnTheField()
    {
        var variantId = await factory.VariantIdAsync(RibbedTopWhiteS);
        var body = new
        {
            shippingName = "Guest Buyer",
            shippingPhone = "01012345678",
            governorateId = 99,
            addressLine = "12 Tahrir Street",
            items = new[] { new { variantId, quantity = 1 } }
        };

        var response = await PlaceAsync(body);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await response.ReadErrorAsync()).Errors.ShouldNotBeNull().Keys.ShouldBe(["governorateId"]);
    }

    [Fact]
    public async Task AdminSeesGuestOrder_ByShippingNameAndPhone_WithoutAccount()
    {
        var variantId = await factory.VariantIdAsync(RibbedTopWhiteS);
        var order = await (await PlaceAsync(GuestOrder(new { variantId, quantity = 1 }))).ReadOrderAsync();
        var admin = await factory.LoginAdminAsync();

        var page = await admin.GetAdminOrdersAsync("?search=01012345678");
        var row = page.Items.ShouldHaveSingleItem();
        row.CustomerName.ShouldBe("Guest Buyer");
        row.CustomerEmail.ShouldBeNull();

        var details = await (await admin.GetAsync($"/api/admin/orders/{order.Id}")).ReadOkAsync<AdminOrderBody>();
        details.Customer.ShouldBeNull();
        details.ShippingPhone.ShouldBe("01012345678");
    }
}
