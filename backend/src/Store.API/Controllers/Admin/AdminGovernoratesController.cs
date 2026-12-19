using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Store.API.Authorization;
using Store.Application.Shipping;

namespace Store.API.Controllers.Admin;

/// <summary>Shipping fees per governorate. Admins only.</summary>
[ApiController]
[Route("api/admin/governorates")]
[Authorize(Policy = Policies.AdminOnly)]
public sealed class AdminGovernoratesController(GovernorateService governorates) : ControllerBase
{
    [HttpGet]
    public Task<List<GovernorateResponse>> List(CancellationToken cancellationToken) => governorates.ListAsync(cancellationToken);

    [HttpPut("{id:int}/shipping-fee")]
    public Task<GovernorateResponse> UpdateShippingFee(int id, [FromBody] UpdateShippingFeeRequest request, CancellationToken cancellationToken) =>
        governorates.UpdateShippingFeeAsync(id, request, cancellationToken);
}
