using Shouldly;
using Store.Infrastructure.Seeding;
using Store.Infrastructure.Seeding.Data;

namespace Store.Infrastructure.Tests.Seeding;

/// <summary>The store's own catalog matches https://fit-look.store/ (no database needed).</summary>
public class FitLookCatalogSeedDataTests
{
    private static readonly (string Slug, string Name, decimal Price, decimal CompareAtPrice, string Category, string Color, int Images)[] Expected =
    [
        ("black-sweatshirt", "HOODIE -BLACK", 899m, 1090m, "men-hoodies", "Black", 4),
        ("hoodie-grey", "HOODIE-GREY", 899m, 1090m, "men-hoodies", "Gray", 5),
        ("hoodie-burgundy", "HOODIE-BURGUNDY", 899m, 1090m, "men-hoodies", "Burgundy", 3),
        ("pant-black", "PANT-BLACK", 690m, 890m, "men-pants", "Black", 4),
        ("pant-grey", "PANT-GREY", 690m, 890m, "men-pants", "Gray", 4)
    ];

    [Fact]
    public void Default_Catalog_IsFitLook()
    {
        new SeedOptions().Catalog.ShouldBe(SeedCatalog.FitLook);
        CatalogSeedSet.For(SeedCatalog.FitLook).ShouldBeSameAs(FitLookCatalogSeedData.Set);
        CatalogSeedSet.For(SeedCatalog.Demo).ShouldBeSameAs(DemoCatalogSeedData.Set);
    }

    [Fact]
    public void Products_MatchTheSite()
    {
        FitLookCatalogSeedData.Products
            .Select(p => (p.Slug, p.Name, p.Price, p.CompareAtPrice!.Value, p.CategorySlug, p.Colors.Single(), p.ImageCount))
            .ShouldBe(Expected);
        FitLookCatalogSeedData.Products.ShouldAllBe(p => p.Sizes.SequenceEqual(new[] { "M", "L", "XL", "XXL" }));
        FitLookCatalogSeedData.Products.ShouldAllBe(p => p.Description.Length > 0 && p.Description.Length <= 2000);
        FitLookCatalogSeedData.Set.Orders.ShouldBeEmpty();
    }

    [Fact]
    public void Categories_AreMenWithHoodiesAndPants()
    {
        FitLookCatalogSeedData.Categories.Select(c => (c.Slug, c.ParentSlug)).ShouldBe(
        [
            ("men", null),
            ("men-hoodies", "men"),
            ("men-pants", "men")
        ]);
        FitLookCatalogSeedData.Products.ShouldAllBe(p => FitLookCatalogSeedData.Categories.Any(c => c.Slug == p.CategorySlug && c.SkuCode != null));
        FitLookCatalogSeedData.Products.SelectMany(p => p.Colors).ShouldAllBe(color => FitLookCatalogSeedData.ColorCodes.ContainsKey(color));
    }

    [Fact]
    public void SoldOutHoodies_HaveNoStockInAnySize()
    {
        FitLookCatalogSeedData.SpecialStock.Select(s => (s.ProductSlug, s.Color, s.Size, s.Stock)).ShouldBe(
        [
            ("black-sweatshirt", "Black", "M", 0),
            ("black-sweatshirt", "Black", "L", 0),
            ("black-sweatshirt", "Black", "XL", 0),
            ("black-sweatshirt", "Black", "XXL", 0),
            ("hoodie-burgundy", "Burgundy", "M", 0),
            ("hoodie-burgundy", "Burgundy", "L", 0),
            ("hoodie-burgundy", "Burgundy", "XL", 0),
            ("hoodie-burgundy", "Burgundy", "XXL", 0)
        ]);
    }

    [Fact]
    public void EveryImage_IsInTheSeedImagesFolder()
    {
        var folder = SeedImagesFolder();
        foreach (var product in FitLookCatalogSeedData.Products)
        {
            var color = product.Colors.Single().ToLowerInvariant();
            for (var order = 1; order <= product.ImageCount; order++)
            {
                File.Exists(Path.Combine(folder, $"{product.Slug}-{color}-{order}.jpg")).ShouldBeTrue($"{product.Slug} image {order}");
            }
        }
    }

    private static string SeedImagesFolder()
    {
        for (var dir = new DirectoryInfo(AppContext.BaseDirectory); dir is not null; dir = dir.Parent)
        {
            var candidate = Path.Combine(dir.FullName, "src", "Store.API", "SeedImages");
            if (Directory.Exists(candidate))
            {
                return candidate;
            }
        }

        throw new DirectoryNotFoundException("backend/src/Store.API/SeedImages was not found above the test output folder.");
    }
}
