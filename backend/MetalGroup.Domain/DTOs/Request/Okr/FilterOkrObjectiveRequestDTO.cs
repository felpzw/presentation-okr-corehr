using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.DTOs.Request.Okr;

public class FilterOkrObjectiveRequestDTO
{
    public required string Cycle { get; set; }
    public OkrObjectiveLevelEnum? Level { get; set; }
    public Guid? IdEmployeeOwner { get; set; }
    public Guid? IdCompanyArea { get; set; }
    public Guid? IdCompany { get; set; }
}
