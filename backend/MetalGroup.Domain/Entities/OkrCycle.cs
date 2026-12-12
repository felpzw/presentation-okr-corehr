using MetalGroup.Domain.Entities.Identity;
using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.Entities;

public class OkrCycle
{
    public Guid Id { get; set; }
    public int Code { get; set; }
    public Guid IdPlatformCustomer { get; set; }
    public required string Name { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public OkrCycleStatusEnum Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public required string IdUserOfCreation { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? IdUserOfDeletion { get; set; }

    public PlatformCustomer? PlatformCustomer { get; set; }
    public User? UserOfCreation { get; set; }
    public User? UserOfDeletion { get; set; }
    public ICollection<OkrObjective>? OkrObjectives { get; set; }
}
