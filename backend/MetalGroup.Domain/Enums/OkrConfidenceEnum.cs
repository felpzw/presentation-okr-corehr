using System.ComponentModel.DataAnnotations;

namespace MetalGroup.Domain.Enums;

public enum OkrConfidenceEnum
{
    [Display(Name = "No caminho")]
    OnTrack = 0,

    [Display(Name = "Em risco")]
    AtRisk = 1,

    [Display(Name = "Atrasado")]
    Behind = 2
}
