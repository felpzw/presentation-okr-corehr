using AutoMapper;
using MetalGroup.ApplicationService.Interfaces.Okr;
using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Domain.Entities;
using MetalGroup.Domain.Enums;
using MetalGroup.Infra.CrossCutting.CurrentUserContexts;
using MetalGroup.Infra.CrossCutting.Extensions;
using MetalGroup.Infra.CrossCutting.Results;
using MetalGroup.Infra.CrossCutting.Results.Okr;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;

namespace MetalGroup.ApplicationService.UseCases.Okr;

using ResultCreate = Result<GetOkrCycleResponseDTO>;

public class CreateOkrCycleUseCase(
    CurrentUserContext currentUserContext,
    IOkrUnitOfWork uow,
    IMapper mapper) : ICreateOkrCycleUseCase
{
    private async Task<Result<bool>> ValidateCreateInputAsync(CreateOkrCycleRequestDTO request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return Result<bool>.Failure(OkrErrors.OKR_CYCLE_NAME_REQUIRED);

        if (request.StartDate == default || request.EndDate == default)
            return Result<bool>.Failure(OkrErrors.OKR_CYCLE_PERIOD_REQUIRED);

        if (request.EndDate < request.StartDate)
            return Result<bool>.Failure(OkrErrors.OKR_CYCLE_INVALID_PERIOD);

        var existingCycle = await uow.OkrCycleRepository.GetByNameAsync(request.Name.Trim(), cancellationToken);

        if (existingCycle != null)
            return Result<bool>.Failure(OkrErrors.OKR_CYCLE_NAME_ALREADY_EXISTS);

        return Result<bool>.Success(true);
    }

    public async Task<ResultCreate> CreateAsync(CreateOkrCycleRequestDTO request, CancellationToken cancellationToken)
    {
        if (!currentUserContext.IdPlatformCustomer.HasValue)
            return ResultCreate.Failure(OkrErrors.NO_PERMISSION);

        var validationResult = await ValidateCreateInputAsync(request, cancellationToken);

        if (validationResult.IsFailure)
            return ResultCreate.Failure(validationResult.Errors!);

        var datetimeNow = DateTime.Now.ToBrazilTimeZone();

        var cycle = new OkrCycle
        {
            Id = Guid.NewGuid(),
            IdPlatformCustomer = currentUserContext.IdPlatformCustomer.Value,
            Name = request.Name.Trim(),
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Status = OkrCycleStatusEnum.Open,
            CreatedAt = datetimeNow,
            UpdatedAt = datetimeNow,
            IdUserOfCreation = currentUserContext.UserId!
        };

        await uow.BeginTransactionAsync(cancellationToken);
        await uow.OkrCycleRepository.CreateAsync(cycle, cancellationToken);
        await uow.CommitAsync(cancellationToken);

        return ResultCreate.Success(mapper.Map<GetOkrCycleResponseDTO>(cycle));
    }
}
