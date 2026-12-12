using System.Net;

namespace MetalGroup.Infra.CrossCutting.Results.Okr;

public static class OkrErrors
{
    public static readonly Error OKR_CYCLE_NOT_FOUND = new("OKR_CYCLE_NOT_FOUND", "Ciclo de metas não encontrado", HttpStatusCode.NotFound);
    public static readonly Error OKR_CYCLE_NAME_REQUIRED = new("OKR_CYCLE_NAME_REQUIRED", "O nome do ciclo de metas é obrigatório", HttpStatusCode.BadRequest);
    public static readonly Error OKR_CYCLE_NAME_ALREADY_EXISTS = new("OKR_CYCLE_NAME_ALREADY_EXISTS", "Já existe um ciclo de metas com este nome", HttpStatusCode.BadRequest);
    public static readonly Error OKR_CYCLE_PERIOD_REQUIRED = new("OKR_CYCLE_PERIOD_REQUIRED", "As datas de início e fim do ciclo de metas são obrigatórias", HttpStatusCode.BadRequest);
    public static readonly Error OKR_CYCLE_INVALID_PERIOD = new("OKR_CYCLE_INVALID_PERIOD", "A data final do ciclo de metas deve ser maior ou igual à data inicial", HttpStatusCode.BadRequest);
    public static readonly Error OKR_OBJECTIVE_NOT_FOUND = new("OKR_OBJECTIVE_NOT_FOUND", "Objetivo não encontrado", HttpStatusCode.NotFound);
    public static readonly Error NO_PERMISSION = new("NO_PERMISSION", "Você não possui permissão para realizar esta ação", HttpStatusCode.Forbidden);
}
