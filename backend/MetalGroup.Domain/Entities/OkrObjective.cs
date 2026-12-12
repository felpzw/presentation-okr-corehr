using MetalGroup.Domain.Entities.Identity;
using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.Entities;

public class OkrObjective
{
    public Guid Id { get; set; }
    public int Code { get; set; }
    public Guid IdPlatformCustomer { get; set; }
    public Guid IdOkrCycle { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public OkrObjectiveTypeEnum Type { get; set; }
    public OkrObjectiveLevelEnum Level { get; set; }
    public OkrStatusEnum Status { get; set; }
    public decimal Progress { get; set; }
    public int Weight { get; set; }
    public OkrConfidenceEnum? Confidence { get; set; }
    public OkrPeriodTypeEnum PeriodType { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public Guid? IdEmployeeOwner { get; set; }
    public Guid? IdCompanyArea { get; set; }
    public Guid? IdCompany { get; set; }
    public Guid? IdParentOkrObjective { get; set; }
    public bool Inactive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public required string IdUserOfCreation { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? IdUserOfDeletion { get; set; }

    public PlatformCustomer? PlatformCustomer { get; set; }
    public OkrCycle? OkrCycle { get; set; }
    public Employee? EmployeeOwner { get; set; }
    public CompanyArea? CompanyArea { get; set; }
    public Company? Company { get; set; }
    public OkrObjective? ParentOkrObjective { get; set; }
    public User? UserOfCreation { get; set; }
    public User? UserOfDeletion { get; set; }
    public ICollection<OkrKeyResult>? OkrKeyResults { get; set; }
    public ICollection<OkrObjectiveParticipant>? OkrObjectiveParticipants { get; set; }
}
