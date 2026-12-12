namespace MetalGroup.Domain.DTOs.Response.Okr;

public class OkrOwnerDTO
{
    public Guid IdEmployee { get; set; }
    public required string Name { get; set; }
    public string? Role { get; set; }
}
