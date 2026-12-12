using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrObjectiveLevelEnum
{
    [Display(Name = "Individual")]
    Individual = 0,

    [Display(Name = "Time")]
    Team = 1,

    [Display(Name = "Empresa")]
    Company = 2
}
