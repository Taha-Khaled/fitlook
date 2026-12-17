namespace Store.Infrastructure.Seeding.Data;

/// <summary>
/// The Fit Look catalog, copied from https://fit-look.store/ (names, descriptions and prices as
/// published there). The black and burgundy hoodies are marked sold out on the site, so all their
/// sizes start at 0. No demo orders.
/// </summary>
public static class FitLookCatalogSeedData
{
    private static readonly string[] Sizes = ["M", "L", "XL", "XXL"];

    private const decimal HoodiePrice = 899m;
    private const decimal HoodieCompareAtPrice = 1090m;
    private const decimal PantPrice = 690m;
    private const decimal PantCompareAtPrice = 890m;

    public static readonly IReadOnlyList<CategorySeed> Categories =
    [
        new("Men", "men", null, null),
        new("Hoodies", "men-hoodies", "men", "MHD"),
        new("Pants", "men-pants", "men", "MPT")
    ];

    public static readonly IReadOnlyDictionary<string, string> ColorCodes = new Dictionary<string, string>
    {
        ["Black"] = "BLK",
        ["Gray"] = "GRY",
        ["Burgundy"] = "BRG"
    };

    public static readonly IReadOnlyList<ProductSeed> Products =
    [
        new(1, "HOODIE -BLACK", "black-sweatshirt",
            "Comfortable oversized fit for everyday wear. Soft cotton blend fabric keeps you warm without bulk. "
            + "Perfect for layering or wearing solo. Classic black colorway matches everything in your wardrobe. "
            + "Durable construction built to last through countless washes. Ideal for casual outings, workouts, or relaxing at home.",
            HoodiePrice, true, "men-hoodies", ["Black"], Sizes, HoodieCompareAtPrice, ImageCount: 4),
        new(2, "HOODIE-GREY", "hoodie-grey",
            "Relaxed fit hoodie in soft light grey for everyday wear and comfort. "
            + "Perfect for layering or standalone styling, this versatile piece features a comfortable design "
            + "ideal for casual outings, gym sessions, or relaxation at home. "
            + "High-quality fabric ensures durability through regular wear and washing.",
            HoodiePrice, true, "men-hoodies", ["Gray"], Sizes, HoodieCompareAtPrice, ImageCount: 5),
        new(3, "HOODIE-BURGUNDY", "hoodie-burgundy",
            "Comfortable oversized fit for everyday wear. Soft cotton blend fabric keeps you warm without bulk. "
            + "Perfect for layering or wearing solo. colorway matches everything in your wardrobe. "
            + "Durable construction built to last through countless washes. Ideal for casual outings, workouts, or relaxing at home.",
            HoodiePrice, true, "men-hoodies", ["Burgundy"], Sizes, HoodieCompareAtPrice, ImageCount: 3),
        new(4, "PANT-BLACK", "pant-black",
            "Meet your new everyday essential: black wide-leg pants designed for men. "
            + "The relaxed silhouette offers an easy, versatile look that pairs well with T-shirts, shirts, and sneakers. "
            + "Style them casually or dress them up for a clean, modern outfit.",
            PantPrice, true, "men-pants", ["Black"], Sizes, PantCompareAtPrice, ImageCount: 4),
        new(5, "PANT-GREY", "pant-grey",
            "Men’s Grey Wide-Leg Pants\n"
            + "Refresh your everyday wardrobe with these men’s grey wide-leg pants. "
            + "Their relaxed silhouette offers an easy, versatile look that pairs effortlessly with tees, "
            + "shirts, and sweatshirts for casual styling.",
            PantPrice, true, "men-pants", ["Gray"], Sizes, PantCompareAtPrice, ImageCount: 4)
    ];

    /// <summary>Sold out on fit-look.store: every size of the black and burgundy hoodies.</summary>
    public static readonly IReadOnlyList<SpecialStockSeed> SpecialStock =
    [
        .. Sizes.Select(size => new SpecialStockSeed("black-sweatshirt", "Black", size, 0)),
        .. Sizes.Select(size => new SpecialStockSeed("hoodie-burgundy", "Burgundy", size, 0))
    ];

    public static readonly CatalogSeedSet Set = new(Categories, ColorCodes, Products, SpecialStock, []);
}
