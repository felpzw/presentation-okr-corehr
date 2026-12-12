using MetalGroup.Infra.Data.Context;
using MetalGroup.Infra.Data.Repositories.Interfaces;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;

namespace MetalGroup.Infra.Data.UnitOfWorks;

public class OkrUnitOfWork(
    ApplicationDbContext context,
    IOkrCycleRepository okrCycleRepository,
    IOkrObjectiveRepository okrObjectiveRepository,
    IEmployeeRepository employeeRepository) : BaseUnitOfWork(context), IOkrUnitOfWork
{
    public IOkrCycleRepository OkrCycleRepository => okrCycleRepository;
    public IOkrObjectiveRepository OkrObjectiveRepository => okrObjectiveRepository;
    public IEmployeeRepository EmployeeRepository => employeeRepository;
}
