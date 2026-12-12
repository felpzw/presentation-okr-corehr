using MetalGroup.Domain.Entities.Identity;

namespace MetalGroup.Domain.Entities;

public class OkrObjectiveParticipant
{
    public Guid Id { get; set; }
    public Guid IdOkrObjective { get; set; }
    public Guid IdEmployee { get; set; }
    public DateTime CreatedAt { get; set; }
    public required string IdUserOfCreation { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? IdUserOfDeletion { get; set; }

    public OkrObjective? OkrObjective { get; set; }
    public Employee? Employee { get; set; }
    public User? UserOfCreation { get; set; }
    public User? UserOfDeletion { get; set; }
}
