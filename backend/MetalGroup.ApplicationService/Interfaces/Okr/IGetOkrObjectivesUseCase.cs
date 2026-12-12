using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.Results;

namespace MetalGroup.ApplicationService.Interfaces.Okr;

public interface IGetOkrObjectivesUseCase
{
    Task<Result<IReadOnlyList<GetOkrObjectiveResponseDTO>>> GetAsync(FilterOkrObjectiveRequestDTO filter, CancellationToken cancellationToken);
}
