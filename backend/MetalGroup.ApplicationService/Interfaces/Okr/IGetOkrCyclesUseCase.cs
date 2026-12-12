using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.Results;

namespace MetalGroup.ApplicationService.Interfaces.Okr;

public interface IGetOkrCyclesUseCase
{
    Task<Result<IReadOnlyList<GetOkrCycleResponseDTO>>> GetAsync(CancellationToken cancellationToken);
}
