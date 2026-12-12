using AutoMapper;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Domain.Entities;

namespace MetalGroup.ApplicationService.Mappings;

public class DomainToOkrDTOMappingProfile : Profile
{
    public DomainToOkrDTOMappingProfile()
    {
        CreateMap<OkrCycle, GetOkrCycleResponseDTO>();

        CreateMap<Employee, OkrOwnerDTO>()
            .ForMember(dest => dest.IdEmployee, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.FullName))
            .ForMember(dest => dest.Role, opt => opt.MapFrom(src => src.EmployeeJobPosition != null ? src.EmployeeJobPosition.Name : null));

        CreateMap<CompanyArea, OkrTeamDTO>();

        CreateMap<Company, OkrCompanyDTO>();

        CreateMap<OkrObjective, OkrObjectiveParentDTO>();

        CreateMap<OkrKeyResult, GetOkrKeyResultResponseDTO>()
            .ForMember(dest => dest.Owner, opt => opt.MapFrom(src => src.EmployeeOwner))
            .ForMember(dest => dest.Participants, opt => opt.MapFrom(src =>
                src.OkrKeyResultParticipants!
                    .Where(participant => participant.DeletedAt == null && participant.Employee != null)
                    .Select(participant => participant.Employee)))
            .ForMember(dest => dest.PartialTargets, opt => opt.MapFrom(src =>
                src.OkrKeyResultPartialTargets!
                    .OrderBy(partialTarget => partialTarget.MonthNumber)
                    .Select(partialTarget => partialTarget.Value)));

        CreateMap<OkrObjective, GetOkrObjectiveResponseDTO>()
            .ForMember(dest => dest.Owner, opt => opt.MapFrom(src => src.EmployeeOwner))
            .ForMember(dest => dest.Team, opt => opt.MapFrom(src => src.CompanyArea))
            .ForMember(dest => dest.Company, opt => opt.MapFrom(src => src.Company))
            .ForMember(dest => dest.Parent, opt => opt.MapFrom(src => src.ParentOkrObjective))
            .ForMember(dest => dest.Cycle, opt => opt.MapFrom(src => src.OkrCycle!.Name))
            .ForMember(dest => dest.Participants, opt => opt.MapFrom(src =>
                src.OkrObjectiveParticipants!
                    .Where(participant => participant.DeletedAt == null && participant.Employee != null)
                    .Select(participant => participant.Employee)))
            .ForMember(dest => dest.KeyResults, opt => opt.MapFrom(src =>
                src.OkrKeyResults!
                    .Where(keyResult => keyResult.DeletedAt == null)
                    .OrderBy(keyResult => keyResult.Code)));
    }
}
