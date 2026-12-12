using MetalGroup.Infra.Data.Repositories.Interfaces;

namespace MetalGroup.Infra.Data.UnitOfWorks.Interfaces;

public interface IOkrUnitOfWork : IBaseUnitOfWork
{
    IOkrCycleRepository OkrCycleRepository { get; }
    IOkrObjectiveRepository OkrObjectiveRepository { get; }
    IEmployeeRepository EmployeeRepository { get; }
}
