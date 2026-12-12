using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.DTOs.Response.Okr;

public class GetOkrCycleResponseDTO
{
    public Guid Id { get; set; }
    public int Code { get; set; }
    public required string Name { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public OkrCycleStatusEnum Status { get; set; }
}
