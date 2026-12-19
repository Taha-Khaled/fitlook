using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Store.API.Authorization;
using Store.Application.Common;
using Store.Application.Products.Requests;
using Store.Application.Products.Responses;
using Store.Application.Products.Services;

namespace Store.API.Controllers.Admin;

/// <summary>Admin product create, details, status and delete (spec FR-006–FR-012). Admins only.</summary>
[ApiController]
[Route("api/admin/products")]
[Authorize(Policy = Policies.AdminOnly)]
public sealed class AdminProductsController(AdminProductService products) : ControllerBase
{
    [HttpGet]
    public Task<PagedResponse<AdminProductListItemResponse>> List([FromQuery] AdminProductListQuery query, CancellationToken cancellationToken) =>
        products.ListAsync(query, cancellationToken);

    [HttpPost]
    [ProducesResponseType<AdminProductDetailsResponse>(StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] SaveProductRequest request, CancellationToken cancellationToken)
    {
        var product = await products.CreateAsync(request, cancellationToken);
        return Created($"/api/admin/products/{product.Id}", product);
    }

    [HttpGet("{id:int}")]
    public Task<AdminProductDetailsResponse> Get(int id, CancellationToken cancellationToken) =>
        products.GetAsync(id, cancellationToken);

    [HttpPut("{id:int}")]
    public Task<AdminProductDetailsResponse> Update(int id, [FromBody] SaveProductRequest request, CancellationToken cancellationToken) =>
        products.UpdateAsync(id, request, cancellationToken);

    /// <summary>Deletes the product for good; orders keep their lines (snapshots).</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await products.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    [HttpPatch("{id:int}/status")]
    public Task<AdminProductDetailsResponse> SetStatus(int id, [FromBody] SetProductStatusRequest request, CancellationToken cancellationToken) =>
        products.SetStatusAsync(id, request, cancellationToken);
}
