using System.Net;
using Microsoft.EntityFrameworkCore;
using Shouldly;
using Store.API.Tests.Fixtures;
using static Store.API.Tests.Fixtures.CartRecords;

namespace Store.API.Tests;

/// <summary>Deleting a product for good. Own database: products are removed.</summary>
public class AdminProductDeleteTests(StoreApiFactory factory) : IClassFixture<StoreApiFactory>
{
    [Fact]
    public async Task OrderedProduct_IsDeleted_AndItsOrdersKeepTheirLines()
    {
        var (client, _) = await factory.NewCustomerAsync();
        var variantId = await factory.VariantIdAsync(RibbedTopWhiteS);
        await client.AddToCartAsync(variantId, 1);
        var order = await (await client.CheckoutAsync()).ReadOrderAsync();
        int productId;
        await using (var context = factory.CreateDbContext())
        {
            productId = await context.ProductVariants.Where(variant => variant.Id == variantId).Select(variant => variant.ProductId).SingleAsync();
        }

        var admin = await factory.LoginAdminAsync();
        var response = await admin.DeleteAsync($"/api/admin/products/{productId}");

        response.StatusCode.ShouldBe(HttpStatusCode.NoContent);
        (await admin.GetAsync($"/api/admin/products/{productId}")).StatusCode.ShouldBe(HttpStatusCode.NotFound);
        await using var after = factory.CreateDbContext();
        (await after.ProductVariants.AnyAsync(variant => variant.ProductId == productId)).ShouldBeFalse();
        var line = await after.OrderItems.SingleAsync(item => item.OrderId == order.Id);
        line.ProductVariantId.ShouldBeNull();
        line.ProductName.ShouldBe("Basic Ribbed Top");

        var details = await client.GetAsync($"/api/orders/{order.Id}");
        details.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task UnknownProduct_Returns404()
    {
        var admin = await factory.LoginAdminAsync();

        var response = await admin.DeleteAsync("/api/admin/products/999999");

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        (await response.ReadErrorAsync()).Code.ShouldBe("productNotFound");
    }

    [Fact]
    public async Task CustomerCannotDelete()
    {
        var (client, _) = await factory.NewCustomerAsync();

        (await client.DeleteAsync("/api/admin/products/1")).StatusCode.ShouldBe(HttpStatusCode.Forbidden);
    }
}
