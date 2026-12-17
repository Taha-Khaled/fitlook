namespace Store.Application.Products.Requests;

/// <summary>
/// Body of create and update (contracts/api.md "POST /api/admin/products"). A null slug is
/// generated from the name on create and keeps the current slug on update. A null
/// <see cref="CompareAtPrice"/> means the product is not discounted.
/// </summary>
public sealed record SaveProductRequest(
    string? Name,
    string? Slug,
    string? Description,
    decimal Price,
    int CategoryId,
    bool IsFeatured,
    decimal? CompareAtPrice = null);
