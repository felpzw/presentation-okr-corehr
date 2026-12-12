using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.Entities;
using MetalGroup.Infra.CrossCutting.CurrentUserContexts;
using MetalGroup.Infra.Data.Context;
using MetalGroup.Infra.Data.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace MetalGroup.Infra.Data.Repositories;

public class OkrObjectiveRepository(
    ApplicationDbContext context,
    CurrentUserContext currentUserContext) : IOkrObjectiveRepository
{
    private IQueryable<OkrObjective> DetailedQuery() =>
        context.OkrObjective
            .AsNoTracking()
            .AsSplitQuery()
            .Include(x => x.OkrCycle)
            .Include(x => x.EmployeeOwner!.EmployeeJobPosition)
            .Include(x => x.CompanyArea)
            .Include(x => x.Company)
            .Include(x => x.ParentOkrObjective)
            .Include(x => x.OkrObjectiveParticipants!.Where(p => p.DeletedAt == null))
                .ThenInclude(x => x.Employee!.EmployeeJobPosition)
            .Include(x => x.OkrKeyResults!.Where(k => k.DeletedAt == null))
                .ThenInclude(x => x.EmployeeOwner!.EmployeeJobPosition)
            .Include(x => x.OkrKeyResults!.Where(k => k.DeletedAt == null))
                .ThenInclude(x => x.OkrKeyResultParticipants!.Where(p => p.DeletedAt == null))
                .ThenInclude(x => x.Employee!.EmployeeJobPosition)
            .Include(x => x.OkrKeyResults!.Where(k => k.DeletedAt == null))
                .ThenInclude(x => x.OkrKeyResultPartialTargets)
            .Where(x =>
                x.DeletedAt == null &&
                (currentUserContext.IdPlatformCustomer.HasValue
                    ? x.IdPlatformCustomer == currentUserContext.IdPlatformCustomer.Value
                    : currentUserContext.IsPlatformManager));

    public async Task<IReadOnlyList<OkrObjective>> GetByFilterAsync(FilterOkrObjectiveRequestDTO filter, CancellationToken cancellationToken)
    {
        var query = DetailedQuery()
            .Where(x => !x.Inactive && x.OkrCycle!.Name == filter.Cycle);

        if (filter.Level.HasValue)
            query = query.Where(x => x.Level == filter.Level.Value);

        if (filter.IdEmployeeOwner.HasValue)
            query = query.Where(x => x.IdEmployeeOwner == filter.IdEmployeeOwner.Value);

        if (filter.IdCompanyArea.HasValue)
            query = query.Where(x => x.IdCompanyArea == filter.IdCompanyArea.Value);

        if (filter.IdCompany.HasValue)
            query = query.Where(x => x.IdCompany == filter.IdCompany.Value);

        return await query
            .OrderBy(x => x.Code)
            .ToListAsync(cancellationToken);
    }

    public async Task<OkrObjective?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
        => await DetailedQuery().FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
}
