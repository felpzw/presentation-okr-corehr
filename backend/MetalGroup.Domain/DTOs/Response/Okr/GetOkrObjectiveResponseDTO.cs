using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.DTOs.Response.Okr;

public class GetOkrObjectiveResponseDTO
{
    public Guid Id { get; set; }
    public int Code { get; set; }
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
    public OkrOwnerDTO? Owner { get; set; }
    public OkrTeamDTO? Team { get; set; }
    public OkrCompanyDTO? Company { get; set; }
    public OkrObjectiveParentDTO? Parent { get; set; }
    public IReadOnlyList<OkrOwnerDTO>? Participants { get; set; }
    public required string Cycle { get; set; }
    public bool Inactive { get; set; }
    public IReadOnlyList<GetOkrKeyResultResponseDTO> KeyResults { get; set; } = [];
}
