using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.Entities;

namespace MetalGroup.Infra.Data.Repositories.Interfaces;

public interface IOkrObjectiveRepository
{
    Task<IReadOnlyList<OkrObjective>> GetByFilterAsync(FilterOkrObjectiveRequestDTO filter, CancellationToken cancellationToken);
    Task<OkrObjective?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}
