namespace Store.Infrastructure.Seeding.Data;

public sealed record CategorySeed(string Name, string Slug, string? ParentSlug, string? SkuCode);

/// <summary>
/// One seeded product. <see cref="ImageCount"/> images per color: one image is
/// <c>{slug}-{color}.jpg</c>; more are <c>{slug}-{color}-{n}.jpg</c>, the first being the main image.
/// </summary>
public sealed record ProductSeed(
    int Number,
    string Name,
    string Slug,
    string Description,
    decimal Price,
    bool IsFeatured,
    string CategorySlug,
    IReadOnlyList<string> Colors,
    IReadOnlyList<string> Sizes,
    decimal? CompareAtPrice = null,
    int ImageCount = 1);

public sealed record SpecialStockSeed(string ProductSlug, string Color, string Size, int Stock);

/// <summary>A complete catalog the seeder can load: categories, products, stock exceptions and demo orders.</summary>
public sealed record CatalogSeedSet(
    IReadOnlyList<CategorySeed> Categories,
    IReadOnlyDictionary<string, string> ColorCodes,
    IReadOnlyList<ProductSeed> Products,
    IReadOnlyList<SpecialStockSeed> SpecialStock,
    IReadOnlyList<OrderSeed> Orders)
{
    public static CatalogSeedSet For(SeedCatalog catalog) => catalog switch
    {
        SeedCatalog.Demo => DemoCatalogSeedData.Set,
        _ => FitLookCatalogSeedData.Set
    };
}
