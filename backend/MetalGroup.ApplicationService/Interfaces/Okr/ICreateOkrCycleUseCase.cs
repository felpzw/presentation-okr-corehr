using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.Results;

namespace MetalGroup.ApplicationService.Interfaces.Okr;

public interface ICreateOkrCycleUseCase
{
    Task<Result<GetOkrCycleResponseDTO>> CreateAsync(CreateOkrCycleRequestDTO request, CancellationToken cancellationToken);
}
