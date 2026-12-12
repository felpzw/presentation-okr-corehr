using MetalGroup.Domain.Entities.Identity;
using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.Entities;

public class OkrKeyResult
{
    public Guid Id { get; set; }
    public int Code { get; set; }
    public Guid IdOkrObjective { get; set; }
    public required string Title { get; set; }
    public OkrKeyResultMetricTypeEnum MetricType { get; set; }
    public decimal StartValue { get; set; }
    public decimal TargetValue { get; set; }
    public decimal CurrentValue { get; set; }
    public string? Unit { get; set; }
    public int Weight { get; set; }
    public decimal Progress { get; set; }
    public OkrStatusEnum Status { get; set; }
    public OkrConfidenceEnum? Confidence { get; set; }
    public string? Perspective { get; set; }
    public Guid? IdEmployeeOwner { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public required string IdUserOfCreation { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? IdUserOfDeletion { get; set; }

    public OkrObjective? OkrObjective { get; set; }
    public Employee? EmployeeOwner { get; set; }
    public User? UserOfCreation { get; set; }
    public User? UserOfDeletion { get; set; }
    public ICollection<OkrKeyResultParticipant>? OkrKeyResultParticipants { get; set; }
    public ICollection<OkrKeyResultPartialTarget>? OkrKeyResultPartialTargets { get; set; }
    public ICollection<OkrCheckin>? OkrCheckins { get; set; }
    public ICollection<OkrTask>? OkrTasks { get; set; }
}
