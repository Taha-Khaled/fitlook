using Shouldly;
using Store.Domain;
using Store.Domain.Entities;

namespace Store.Domain.Tests.Entities;

/// <summary>Admin product rules (data-model.md "Changed: Product").</summary>
public class ProductTests
{
    private static readonly DateTime Now = new(2026, 11, 26, 10, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Create_StartsInactive_WithGivenDetails()
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, isFeatured: true, Now);

        product.IsActive.ShouldBeFalse();
        product.CategoryId.ShouldBe(4);
        product.Name.ShouldBe("Test Hoodie");
        product.Slug.ShouldBe("test-hoodie");
        product.Description.ShouldBe("Warm");
        product.Price.ShouldBe(500m);
        product.IsFeatured.ShouldBeTrue();
        product.CreatedAt.ShouldBe(Now);
    }

    [Theory]
    [InlineData("", "slug", 1)]
    [InlineData("  ", "slug", 1)]
    [InlineData("Name", "", 1)]
    [InlineData("Name", " ", 1)]
    [InlineData("Name", "slug", 0)]
    [InlineData("Name", "slug", -1)]
    public void Create_InvalidDetails_Throws(string name, string slug, decimal price)
    {
        Should.Throw<DomainException>(() => Product.Create(4, name, slug, string.Empty, price, false, Now));
    }

    [Fact]
    public void UpdateDetails_ChangesFields_ButNeverActiveFlagOrCreatedDate()
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, false, Now);
        product.Activate();

        product.UpdateDetails(5, "Zip Hoodie", "zip-hoodie", "Warmer", 650.50m, true);

        product.CategoryId.ShouldBe(5);
        product.Name.ShouldBe("Zip Hoodie");
        product.Slug.ShouldBe("zip-hoodie");
        product.Description.ShouldBe("Warmer");
        product.Price.ShouldBe(650.50m);
        product.IsFeatured.ShouldBeTrue();
        product.IsActive.ShouldBeTrue();
        product.CreatedAt.ShouldBe(Now);
    }

    [Theory]
    [InlineData("", "slug", 1)]
    [InlineData("Name", "", 1)]
    [InlineData("Name", "slug", 0)]
    public void UpdateDetails_InvalidDetails_ThrowsAndKeepsValues(string name, string slug, decimal price)
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, false, Now);

        Should.Throw<DomainException>(() => product.UpdateDetails(5, name, slug, "x", price, true));

        product.Name.ShouldBe("Test Hoodie");
        product.Price.ShouldBe(500m);
        product.CategoryId.ShouldBe(4);
    }

    [Fact]
    public void Create_WithoutCompareAtPrice_IsNotDiscounted()
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, false, Now);

        product.CompareAtPrice.ShouldBeNull();
    }

    [Fact]
    public void Create_KeepsCompareAtPrice_AboveThePrice()
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 899m, false, Now, compareAtPrice: 1090m);

        product.Price.ShouldBe(899m);
        product.CompareAtPrice.ShouldBe(1090m);
    }

    [Theory]
    [InlineData(500)]
    [InlineData(499.99)]
    [InlineData(0)]
    public void Create_CompareAtPriceNotAboveThePrice_Throws(decimal compareAtPrice)
    {
        Should.Throw<DomainException>(() => Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, false, Now, compareAtPrice));
    }

    [Fact]
    public void UpdateDetails_SetsAndClearsCompareAtPrice()
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, false, Now);

        product.UpdateDetails(4, "Test Hoodie", "test-hoodie", "Warm", 690m, false, compareAtPrice: 890m);
        product.CompareAtPrice.ShouldBe(890m);

        product.UpdateDetails(4, "Test Hoodie", "test-hoodie", "Warm", 690m, false);
        product.CompareAtPrice.ShouldBeNull();
    }

    [Fact]
    public void UpdateDetails_CompareAtPriceNotAboveThePrice_ThrowsAndKeepsValues()
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, false, Now, compareAtPrice: 600m);

        Should.Throw<DomainException>(() => product.UpdateDetails(4, "Test Hoodie", "test-hoodie", "Warm", 700m, false, 600m));

        product.Price.ShouldBe(500m);
        product.CompareAtPrice.ShouldBe(600m);
    }

    [Fact]
    public void ActivateAndDeactivate_FlipTheFlag_AndAreIdempotent()
    {
        var product = Product.Create(4, "Test Hoodie", "test-hoodie", "Warm", 500m, false, Now);

        product.Activate();
        product.Activate();
        product.IsActive.ShouldBeTrue();

        product.Deactivate();
        product.Deactivate();
        product.IsActive.ShouldBeFalse();
    }
}
