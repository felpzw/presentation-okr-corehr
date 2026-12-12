using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrKeyResultMetricTypeEnum
{
    [Display(Name = "Número")]
    Number = 0,

    [Display(Name = "Percentual")]
    Percentage = 1,

    [Display(Name = "Moeda")]
    Currency = 2,

    [Display(Name = "Horas")]
    Hours = 3,

    [Display(Name = "Binário")]
    Binary = 4
}
