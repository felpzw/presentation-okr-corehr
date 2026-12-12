import {
  OkrCycleDTO,
  OkrKeyResultDTO,
  OkrObjectiveDTO,
  OkrOwnerDTO,
} from '@/services/modules/okr/types';
import {
  OkrConfidence,
  OkrCycle,
  OkrKeyResult,
  OkrLevel,
  OkrMetricType,
  OkrObjectiveDetail,
  OkrOwner,
  OkrPeriodType,
  OkrStatus,
  OkrType,
} from '.';

/**
 * Conversão dos DTOs da API para os modelos da tela.
 *
 * Duas diferenças estruturais:
 *  - a API usa `null` onde a tela usa `undefined`;
 *  - o contrato real NÃO traz `owner.avatarUrl`, `checkins[]` nem `tasks[]`
 *    (F4/F6) — esses campos ficam ausentes até os endpoints existirem.
 */

const orUndefined = <T>(value: T | null | undefined): T | undefined =>
  value ?? undefined;

const toOwner = (dto?: OkrOwnerDTO | null): OkrOwner | undefined =>
  dto
    ? {
        idEmployee: dto.idEmployee,
        name: dto.name,
        role: orUndefined(dto.role),
      }
    : undefined;

const toOwners = (list?: OkrOwnerDTO[] | null): OkrOwner[] =>
  (list ?? []).flatMap((item) => {
    const owner = toOwner(item);
    return owner ? [owner] : [];
  });

export const toCycle = (dto: OkrCycleDTO): OkrCycle => ({
  id: dto.id,
  code: dto.code,
  name: dto.name,
  startDate: dto.startDate,
  endDate: dto.endDate,
  status: dto.status,
});

const toKeyResult = (dto: OkrKeyResultDTO): OkrKeyResult => ({
  id: dto.id,
  code: dto.code,
  title: dto.title,
  metricType: dto.metricType as OkrMetricType,
  startValue: dto.startValue,
  targetValue: dto.targetValue,
  currentValue: dto.currentValue,
  unit: orUndefined(dto.unit),
  weight: dto.weight,
  progress: dto.progress,
  status: dto.status as OkrStatus,
  confidence: orUndefined(dto.confidence) as OkrConfidence | undefined,
  perspective: orUndefined(dto.perspective),
  owner: toOwner(dto.owner),
  participants: toOwners(dto.participants),
  updatedAt: dto.updatedAt,
  // Pode vir com menos de 12 posições (só os meses salvos) — utils/series
  // interpola quando a série está incompleta.
  partialTargets: orUndefined(dto.partialTargets),
});

export const toObjective = (dto: OkrObjectiveDTO): OkrObjectiveDetail => ({
  id: dto.id,
  code: dto.code,
  title: dto.title,
  description: orUndefined(dto.description),
  type: dto.type as OkrType,
  level: dto.level as OkrLevel,
  status: dto.status as OkrStatus,
  progress: dto.progress,
  weight: dto.weight,
  confidence: orUndefined(dto.confidence) as OkrConfidence | undefined,
  periodType: dto.periodType as OkrPeriodType,
  startDate: dto.startDate,
  endDate: dto.endDate,
  owner: toOwner(dto.owner),
  team: orUndefined(dto.team),
  company: orUndefined(dto.company),
  parent: dto.parent
    ? {
        id: dto.parent.id,
        title: dto.parent.title,
        level: dto.parent.level as OkrLevel,
      }
    : undefined,
  participants: toOwners(dto.participants),
  cycle: dto.cycle,
  inactive: dto.inactive,
  keyResults: (dto.keyResults ?? []).map(toKeyResult),
});
