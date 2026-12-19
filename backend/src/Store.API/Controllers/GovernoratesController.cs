using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Store.Application.Shipping;

namespace Store.API.Controllers;

/// <summary>The governorates the store ships to, with their shipping fees, for checkout. Public.</summary>
[ApiController]
[Route("api/governorates")]
[AllowAnonymous]
public sealed class GovernoratesController(GovernorateService governorates) : ControllerBase
{
    [HttpGet]
    public Task<List<GovernorateResponse>> List(CancellationToken cancellationToken) => governorates.ListAsync(cancellationToken);
}
