using MetalGroup.Domain.Enums;

namespace MetalGroup.Domain.DTOs.Response.Okr;

public class OkrCompanyDTO
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public CompanyInternalTypeEnum InternalType { get; set; }
}
