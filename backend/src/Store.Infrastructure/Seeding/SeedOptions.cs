namespace Store.Infrastructure.Seeding;

/// <summary>Settings of the "Seed" configuration section.</summary>
public sealed class SeedOptions
{
    public const string SectionName = "Seed";

    /// <summary>When false, the seeder does nothing at all.</summary>
    public bool Enabled { get; set; } = true;

    public string? AdminPassword { get; set; }

    public string? CustomerPassword { get; set; }

    /// <summary>Folder that holds the seed images; a missing file only logs a warning.</summary>
    public string? ImagesPath { get; set; }

    /// <summary>Which catalog an empty database is seeded with: the store's own (default) or the tests' demo catalog.</summary>
    public SeedCatalog Catalog { get; set; } = SeedCatalog.FitLook;
}

public enum SeedCatalog
{
    /// <summary>The Fit Look products (Data/FitLookCatalogSeedData.cs).</summary>
    FitLook,

    /// <summary>The demo catalog and demo orders the automated tests expect (Data/DemoCatalogSeedData.cs).</summary>
    Demo
}
