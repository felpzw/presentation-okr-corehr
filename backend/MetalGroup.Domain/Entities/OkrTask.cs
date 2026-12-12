using MetalGroup.Domain.Entities.Identity;
using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.Entities;

public class OkrTask
{
    public Guid Id { get; set; }
    public int Code { get; set; }
    public Guid IdOkrKeyResult { get; set; }
    public required string Title { get; set; }
    public OkrTaskStatusEnum Status { get; set; }
    public Guid? IdEmployeeAssignee { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public required string IdUserOfCreation { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? IdUserOfDeletion { get; set; }

    public OkrKeyResult? OkrKeyResult { get; set; }
    public Employee? EmployeeAssignee { get; set; }
    public User? UserOfCreation { get; set; }
    public User? UserOfDeletion { get; set; }
}
