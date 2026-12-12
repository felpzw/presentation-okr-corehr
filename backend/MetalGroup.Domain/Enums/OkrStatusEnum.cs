using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrStatusEnum
{
    [Display(Name = "Rascunho")]
    Draft = 0,

    [Display(Name = "Ativo")]
    Active = 1,

    [Display(Name = "Concluído")]
    Completed = 2,

    [Display(Name = "Cancelado")]
    Cancelled = 3
}
