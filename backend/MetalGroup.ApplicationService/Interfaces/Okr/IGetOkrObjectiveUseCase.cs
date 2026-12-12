using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.Results;

namespace MetalGroup.ApplicationService.Interfaces.Okr;

public interface IGetOkrObjectiveUseCase
{
    Task<Result<GetOkrObjectiveResponseDTO>> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}
