using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrCycleStatusEnum
{
    [Display(Name = "Aberto")]
    Open = 0,

    [Display(Name = "Encerrado")]
    Closed = 1
}
