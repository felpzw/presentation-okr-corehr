using MetalGroup.Domain.Entities;

namespace MetalGroup.Infra.Data.Repositories.Interfaces;

public interface IOkrCycleRepository
{
    Task<OkrCycle> CreateAsync(OkrCycle entity, CancellationToken cancellationToken);
    Task<IReadOnlyList<OkrCycle>> GetAllAsync(CancellationToken cancellationToken);
    Task<OkrCycle?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<OkrCycle?> GetByNameAsync(string name, CancellationToken cancellationToken);
}
