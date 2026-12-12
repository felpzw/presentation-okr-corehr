using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.DTOs.Response.Okr;

public class GetOkrKeyResultResponseDTO
{
    public Guid Id { get; set; }
    public int Code { get; set; }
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
    public OkrOwnerDTO? Owner { get; set; }
    public IReadOnlyList<OkrOwnerDTO>? Participants { get; set; }
    public IReadOnlyList<decimal>? PartialTargets { get; set; }
    public DateTime UpdatedAt { get; set; }
}
