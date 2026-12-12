import { api } from '@/services/config/api';
import {
  CreateOkrCycleRequestDTO,
  OkrApiResponse,
  OkrCycleDTO,
  OkrObjectiveDTO,
  OkrObjectiveFilterParams,
} from './types';

/**
 * Endpoints reais do módulo de OKR (corehr-api, fases F0/F1).
 *
 * O contratante (IdPlatformCustomer) e a identidade (IdEmployee) saem das
 * claims do token — nenhum payload os envia.
 */
export const okrService = {
  /** Ciclos não excluídos do contratante (inclusive `Closed`), mais recentes primeiro. */
  getCycles: () => api.get<OkrApiResponse<OkrCycleDTO[]>>('/Okr/cycles'),

  /** Cria um ciclo. Nome único por contratante e período obrigatório. */
  createCycle: (payload: CreateOkrCycleRequestDTO) =>
    api.post<OkrApiResponse<OkrCycleDTO>>('/Okr/cycles', payload),

  /** Objetivos do ciclo com os key results aninhados. `cycle` é obrigatório. */
  getObjectives: (params: OkrObjectiveFilterParams) =>
    api.get<OkrApiResponse<OkrObjectiveDTO[]>>('/Okr', { params }),

  /** Detalhe do objetivo. Diferente da listagem, NÃO filtra `inactive`. */
  getObjectiveById: (id: string) =>
    api.get<OkrApiResponse<OkrObjectiveDTO>>(`/Okr/${id}`),
};
