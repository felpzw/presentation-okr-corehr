using AutoMapper;
using MetalGroup.ApplicationService.Interfaces.Okr;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.Results;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;

namespace MetalGroup.ApplicationService.UseCases.Okr;

using ResultList = Result<IReadOnlyList<GetOkrCycleResponseDTO>>;

public class GetOkrCyclesUseCase(IOkrUnitOfWork uow, IMapper mapper) : IGetOkrCyclesUseCase
{
    public async Task<ResultList> GetAsync(CancellationToken cancellationToken)
    {
        var cycles = await uow.OkrCycleRepository.GetAllAsync(cancellationToken);

        return ResultList.Success(mapper.Map<IReadOnlyList<GetOkrCycleResponseDTO>>(cycles));
    }
}
