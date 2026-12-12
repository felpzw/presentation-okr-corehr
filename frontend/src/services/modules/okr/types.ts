import { OperationResult } from '@/models/api';

/**
 * Contratos da API de OKR (corehr-api — fases F0/F1).
 *
 * Só existem aqui os tipos dos endpoints já implementados no backend:
 * ciclos (listar/criar) e objetivos (listar/detalhe). Escrita de objetivo,
 * key results, check-ins, agregações, tarefas e lembretes (F2–F7) ainda não
 * têm endpoint — ver `src/pages/Okr/services/okrSimulationService.ts`.
 *
 * Enums trafegam como STRING (JsonStringEnumConverter global da API) e datas
 * como `DateTime` sem offset (`2026-01-01T00:00:00`).
 */

/** Envelope `Result<T>` — em sucesso `errors` vem como array vazio. */
export interface OkrApiResponse<T> extends OperationResult {
  errors: string[];
  value: T;
  timestampUtc: string;
}

export type OkrCycleStatusDTO = 'Open' | 'Closed';

/** GetOkrCycleResponse */
export interface OkrCycleDTO {
  id: string;
  code: number;
  name: string;
  startDate: string;
  endDate: string;
  status: OkrCycleStatusDTO;
}

/** CreateOkrCycleRequest — período obrigatório (CHECK EndDate >= StartDate). */
export interface CreateOkrCycleRequestDTO {
  name: string;
  startDate: string;
  endDate: string;
}

/**
 * Query de GET /api/v1/Okr. `cycle` é o NOME do ciclo e é obrigatório
 * (ausente → 400 de validação). Os demais filtros seguem a convenção do
 * repositório da API (`idEmployeeOwner` / `idCompanyArea` / `idCompany`).
 */
export interface OkrObjectiveFilterParams {
  cycle: string;
  level?: string;
  idEmployeeOwner?: string;
  /** O "time" do front é uma CompanyArea no backend. */
  idCompanyArea?: string;
  idCompany?: string;
}

/** OkrOwnerDTO — não expõe avatar; `role` é o cargo (EmployeeJobPosition.Name). */
export interface OkrOwnerDTO {
  idEmployee: string;
  name: string;
  role?: string | null;
}

export interface OkrTeamDTO {
  id: string;
  name: string;
}

export interface OkrCompanyDTO {
  id: string;
  name: string;
  internalType: string;
}

export interface OkrParentDTO {
  id: string;
  title: string;
  level: string;
}

export interface OkrKeyResultDTO {
  id: string;
  /** Int sequencial — critério de ordenação dos key results. */
  code: number;
  title: string;
  metricType: string;
  startValue: number;
  targetValue: number;
  currentValue: number;
  unit?: string | null;
  weight: number;
  progress: number;
  status: string;
  confidence?: string | null;
  perspective?: string | null;
  owner?: OkrOwnerDTO | null;
  participants?: OkrOwnerDTO[] | null;
  /**
   * Valores existentes ordenados por mês, SEM o número do mês junto — pode
   * vir com menos de 12 posições (só os meses salvos).
   */
  partialTargets?: number[] | null;
  updatedAt: string;
}

/** GetOkrObjectiveResponse — ainda sem `checkins[]` (F4) e `tasks[]` (F6). */
export interface OkrObjectiveDTO {
  id: string;
  code: number;
  title: string;
  description?: string | null;
  type: string;
  level: string;
  status: string;
  progress: number;
  weight: number;
  confidence?: string | null;
  periodType: string;
  startDate: string;
  endDate: string;
  owner?: OkrOwnerDTO | null;
  team?: OkrTeamDTO | null;
  company?: OkrCompanyDTO | null;
  parent?: OkrParentDTO | null;
  participants?: OkrOwnerDTO[] | null;
  /** Nome do ciclo (o objetivo guarda o rótulo em string). */
  cycle: string;
  inactive: boolean;
  keyResults: OkrKeyResultDTO[];
}
