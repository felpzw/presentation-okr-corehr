using MetalGroup.Domain.Entities.Identity;
using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.Entities;

public class OkrCheckin
{
    public Guid Id { get; set; }
    public Guid IdOkrKeyResult { get; set; }
    public decimal Value { get; set; }
    public OkrConfidenceEnum Confidence { get; set; }
    public string? Comment { get; set; }
    public Guid IdEmployeeAuthor { get; set; }
    public DateTime CreatedAt { get; set; }
    public required string IdUserOfCreation { get; set; }

    public OkrKeyResult? OkrKeyResult { get; set; }
    public Employee? EmployeeAuthor { get; set; }
    public User? UserOfCreation { get; set; }
}
