using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Store.Application.Common;
using Store.Application.Common.Errors;
using Store.Application.Common.Validation;
using Store.Domain.Entities;

namespace Store.Application.Shipping;

/// <summary>A governorate and its shipping fee, with both names (the store shows one per language).</summary>
public sealed record GovernorateResponse(int Id, string NameEn, string NameAr, decimal ShippingFee);

/// <summary>The admin's new shipping fee for one governorate.</summary>
public sealed record UpdateShippingFeeRequest(decimal? ShippingFee);

public sealed class UpdateShippingFeeRequestValidator : AbstractValidator<UpdateShippingFeeRequest>
{
    public UpdateShippingFeeRequestValidator()
    {
        RuleFor(request => request.ShippingFee)
            .NotNull()
            .InclusiveBetween(0m, Governorate.MaxShippingFee)
            .PrecisionScale(7, 2, ignoreTrailingZeros: true);
    }
}

/// <summary>Governorates for checkout (public) and their shipping fees (admin).</summary>
public sealed class GovernorateService(
    IAppDbContext db,
    IValidator<UpdateShippingFeeRequest> validator,
    ILogger<GovernorateService> logger)
{
    public Task<List<GovernorateResponse>> ListAsync(CancellationToken cancellationToken = default) =>
        db.Governorates
            .AsNoTracking()
            .OrderBy(governorate => governorate.Id)
            .Select(governorate => new GovernorateResponse(governorate.Id, governorate.NameEn, governorate.NameAr, governorate.ShippingFee))
            .ToListAsync(cancellationToken);

    public async Task<GovernorateResponse> UpdateShippingFeeAsync(
        int governorateId,
        UpdateShippingFeeRequest request,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateOrThrowAsync(request, cancellationToken);
        var governorate = await db.Governorates.SingleOrDefaultAsync(candidate => candidate.Id == governorateId, cancellationToken)
            ?? throw new NotFoundException(ErrorCodes.NotFound, "Governorate not found.");

        governorate.SetShippingFee(request.ShippingFee!.Value);
        await db.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Shipping fee of governorate {GovernorateId} set to {ShippingFee}", governorateId, governorate.ShippingFee);
        return new GovernorateResponse(governorate.Id, governorate.NameEn, governorate.NameAr, governorate.ShippingFee);
    }
}
