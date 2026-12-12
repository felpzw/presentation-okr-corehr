using AutoMapper;
using MetalGroup.ApplicationService.Interfaces.Okr;
using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.Results;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;

namespace MetalGroup.ApplicationService.UseCases.Okr;

using ResultList = Result<IReadOnlyList<GetOkrObjectiveResponseDTO>>;

public class GetOkrObjectivesUseCase(IOkrUnitOfWork uow, IMapper mapper) : IGetOkrObjectivesUseCase
{
    public async Task<ResultList> GetAsync(FilterOkrObjectiveRequestDTO filter, CancellationToken cancellationToken)
    {
        var objectives = await uow.OkrObjectiveRepository.GetByFilterAsync(filter, cancellationToken);

        return ResultList.Success(mapper.Map<IReadOnlyList<GetOkrObjectiveResponseDTO>>(objectives));
    }
}
