using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrTaskStatusEnum
{
    [Display(Name = "A fazer")]
    Todo = 0,

    [Display(Name = "Em progresso")]
    Doing = 1,

    [Display(Name = "Concluída")]
    Done = 2
}
