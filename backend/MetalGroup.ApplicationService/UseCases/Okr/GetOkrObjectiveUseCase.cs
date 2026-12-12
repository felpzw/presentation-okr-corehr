using AutoMapper;
using MetalGroup.ApplicationService.Interfaces.Okr;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.Results;
using MetalGroup.Infra.CrossCutting.Results.Okr;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;

namespace MetalGroup.ApplicationService.UseCases.Okr;

using ResultGet = Result<GetOkrObjectiveResponseDTO>;

public class GetOkrObjectiveUseCase(IOkrUnitOfWork uow, IMapper mapper) : IGetOkrObjectiveUseCase
{
    public async Task<ResultGet> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var objective = await uow.OkrObjectiveRepository.GetByIdAsync(id, cancellationToken);

        if (objective == null)
            return ResultGet.Failure(OkrErrors.OKR_OBJECTIVE_NOT_FOUND);

        return ResultGet.Success(mapper.Map<GetOkrObjectiveResponseDTO>(objective));
    }
}
