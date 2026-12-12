using MetalGroup.Domain.Entities;
using MetalGroup.Infra.CrossCutting.CurrentUserContexts;
using MetalGroup.Infra.Data.Context;
using MetalGroup.Infra.Data.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace MetalGroup.Infra.Data.Repositories;

public class OkrCycleRepository(
    IBaseRepository<OkrCycle> baseRepository,
    ApplicationDbContext context,
    CurrentUserContext currentUserContext) : IOkrCycleRepository
{
    private IQueryable<OkrCycle> ScopedQuery() =>
        context.OkrCycle
            .Where(x =>
                x.DeletedAt == null &&
                (currentUserContext.IdPlatformCustomer.HasValue
                    ? x.IdPlatformCustomer == currentUserContext.IdPlatformCustomer.Value
                    : currentUserContext.IsPlatformManager));

    public async Task<OkrCycle> CreateAsync(OkrCycle entity, CancellationToken cancellationToken)
        => await baseRepository.CreateAsync(entity, cancellationToken);

    public async Task<IReadOnlyList<OkrCycle>> GetAllAsync(CancellationToken cancellationToken)
        => await ScopedQuery()
            .AsNoTracking()
            .OrderByDescending(x => x.StartDate)
            .ThenBy(x => x.Name)
            .ToListAsync(cancellationToken);

    public async Task<OkrCycle?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
        => await ScopedQuery()
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

    public async Task<OkrCycle?> GetByNameAsync(string name, CancellationToken cancellationToken)
        => await ScopedQuery()
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Name == name, cancellationToken);
}
