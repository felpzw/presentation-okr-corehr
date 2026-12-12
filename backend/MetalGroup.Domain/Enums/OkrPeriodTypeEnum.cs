using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrPeriodTypeEnum
{
    [Display(Name = "Trimestre")]
    Quarter = 0,

    [Display(Name = "Semestre")]
    Semester = 1,

    [Display(Name = "Ano")]
    Year = 2,

    [Display(Name = "Personalizado")]
    Custom = 3
}
