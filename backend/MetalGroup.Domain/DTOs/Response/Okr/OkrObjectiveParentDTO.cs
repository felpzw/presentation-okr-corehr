using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.DTOs.Response.Okr;

public class OkrObjectiveParentDTO
{
    public Guid Id { get; set; }
    public required string Title { get; set; }
    public OkrObjectiveLevelEnum Level { get; set; }
}
