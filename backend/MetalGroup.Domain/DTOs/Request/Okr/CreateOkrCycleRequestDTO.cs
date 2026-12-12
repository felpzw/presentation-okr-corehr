namespace MetalGroup.Domain.DTOs.Request.Okr;

public class CreateOkrCycleRequestDTO
{
    public required string Name { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}
