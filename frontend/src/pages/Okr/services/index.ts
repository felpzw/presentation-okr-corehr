import { isAxiosError } from 'axios';
import { okrService } from '@/services';
import {
  OkrBoardFilter,
  OkrCycle,
  OkrCycleFormData,
  OkrObjectiveDetail,
} from '../models';
import { toCycle, toObjective } from '../models/mappers';
import { toApiDateTime } from '../utils/format';
import { okrSimulationService } from './okrSimulationService';

/**
 * Serviços da página de OKR: desembrulham o envelope `Result<T>` da API,
 * convertem os DTOs para os modelos da tela e aplicam a simulação local das
 * fases ainda sem endpoint (ver `okrSimulationService`).
 */

export const okrCycleService = {
  /** GET /Okr/cycles — ciclos do contratante (inclusive `Closed`), mais recentes primeiro. */
  list: async (): Promise<OkrCycle[]> => {
    const { data } = await okrService.getCycles();
    return (data?.value ?? []).map(toCycle);
  },

  /**
   * POST /Okr/cycles — nome único por contratante e período obrigatório.
   * Erros de negócio (`OKR_CYCLE_*`) sobem como AxiosError com `tag`.
   */
  create: async (form: OkrCycleFormData): Promise<OkrCycle> => {
    const { data } = await okrService.createCycle({
      name: form.name.trim(),
      startDate: toApiDateTime(form.startDate),
      endDate: toApiDateTime(form.endDate),
    });
    return toCycle(data.value);
  },
};

export const okrObjectiveService = {
  /**
   * GET /Okr?cycle=&level=&idEmployeeOwner=&idCompanyArea=&idCompany=
   * O backend já ordena por `code`, ignora excluídos e filtra `inactive = false`.
   */
  list: async (filter: OkrBoardFilter): Promise<OkrObjectiveDetail[]> => {
    const { data } = await okrService.getObjectives(filter);
    return (data?.value ?? []).map(toObjective).map(okrSimulationService.apply);
  },

  /**
   * GET /Okr/{id} — diferente da listagem, NÃO filtra `inactive`.
   * Não encontrado (404 OKR_OBJECTIVE_NOT_FOUND) devolve `null`.
   */
  getById: async (id: string): Promise<OkrObjectiveDetail | null> => {
    try {
      const { data } = await okrService.getObjectiveById(id);
      return data?.value
        ? okrSimulationService.apply(toObjective(data.value))
        : null;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null;
      throw error;
    }
  },
};

export { okrSimulationService };
