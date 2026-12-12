using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrObjectiveTypeEnum
{
    [Display(Name = "Objetivo")]
    Objective = 0,

    [Display(Name = "Projeto")]
    Project = 1
}
