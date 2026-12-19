using System.Net;
using System.Net.Http.Json;
using Shouldly;
using Store.API.Tests.Fixtures;
using static Store.API.Tests.Fixtures.CartRecords;

namespace Store.API.Tests;

/// <summary>Governorates and their shipping fees. Own database: fees change.</summary>
public class GovernorateTests(StoreApiFactory factory) : IClassFixture<StoreApiFactory>
{
    private sealed record GovernorateBody(int Id, string NameEn, string NameAr, decimal ShippingFee);

    [Fact]
    public async Task List_IsPublic_With27GovernoratesInBothLanguages()
    {
        var client = factory.CreateClient();

        var governorates = await client.GetFromJsonAsync<List<GovernorateBody>>("/api/governorates");

        governorates.ShouldNotBeNull().Count.ShouldBe(27);
        governorates[0].ShouldBe(new GovernorateBody(1, "Cairo", "القاهرة", 50m));
        governorates.ShouldContain(governorate => governorate.NameEn == "South Sinai" && governorate.NameAr == "جنوب سيناء");
    }

    [Fact]
    public async Task AdminChangesAFee_AndTheNextOrderToThatGovernorateUsesIt()
    {
        var admin = await factory.LoginAdminAsync();

        var update = await admin.PutAsJsonAsync("/api/admin/governorates/23/shipping-fee", new { shippingFee = 120.5m });

        update.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await update.Content.ReadFromJsonAsync<GovernorateBody>()).ShouldNotBeNull().ShippingFee.ShouldBe(120.5m);

        var (client, _) = await factory.NewCustomerAsync();
        await client.AddToCartAsync(await factory.VariantIdAsync(RibbedTopWhiteS), 1);
        var order = await (await client.CheckoutAsync(new
        {
            shippingName = "Test Customer",
            shippingPhone = "+201000000000",
            governorateId = 23,
            addressLine = "12 Corniche Street",
            notes = (string?)null
        })).ReadOrderAsync();

        order.City.ShouldBe("Red Sea");
        order.ShippingFee.ShouldBe(120.5m);
        order.Total.ShouldBe(300m + 120.5m);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(10_001)]
    public async Task OutOfRangeFee_Returns400(decimal fee)
    {
        var admin = await factory.LoginAdminAsync();

        var response = await admin.PutAsJsonAsync("/api/admin/governorates/1/shipping-fee", new { shippingFee = fee });

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task CustomerCannotChangeFees()
    {
        var (client, _) = await factory.NewCustomerAsync();

        var response = await client.PutAsJsonAsync("/api/admin/governorates/1/shipping-fee", new { shippingFee = 0 });

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
    }
}
