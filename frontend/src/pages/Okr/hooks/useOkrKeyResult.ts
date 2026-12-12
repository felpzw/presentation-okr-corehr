import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { SearchableSelectOption } from '@/components/SearchableSelect/models';
import {
  OkrKeyResult,
  OkrObjectiveDetail,
  OkrOwner,
  OkrTaskStatus,
} from '../models';
import { okrObjectiveService, okrSimulationService } from '../services';
import { buildKeyResultSeries } from '../utils/series';

/**
 * Key result aberto no drawer. Não há endpoint dedicado: o KR é lido do
 * objetivo (`GET /Okr/{id}`), que já traz os key results aninhados.
 * As escritas (tarefas e participantes) ainda são simuladas — ver
 * `okrSimulationService`.
 */
export const useOkrKeyResult = (
  objectiveId: string,
  keyResultId: string | null,
) => {
  const [objective, setObjective] = useState<OkrObjectiveDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const handleApiError = useApiErrorHandler();

  const reload = useCallback(async () => {
    if (!objectiveId || !keyResultId) {
      setObjective(null);
      return;
    }

    setLoading(true);
    try {
      setObjective(await okrObjectiveService.getById(objectiveId));
    } catch (error) {
      setObjective(null);
      handleApiError(error, 'Erro ao carregar o key result.');
    } finally {
      setLoading(false);
    }
  }, [objectiveId, keyResultId, handleApiError]);

  useEffect(() => {
    reload();
  }, [reload]);

  const keyResult: OkrKeyResult | null = useMemo(
    () => objective?.keyResults.find((kr) => kr.id === keyResultId) ?? null,
    [objective, keyResultId],
  );

  const series = useMemo(
    () => (keyResult ? buildKeyResultSeries(keyResult) : []),
    [keyResult],
  );

  /**
   * Candidatos a participante do KR: os participantes do OBJETIVO
   * (regra "participante do KR ⊆ participantes do objetivo").
   */
  const searchParticipants = useCallback(
    async (query: string): Promise<SearchableSelectOption[]> => {
      const term = query.trim().toLowerCase();
      return (objective?.participants ?? [])
        .filter((p) => p.name.toLowerCase().includes(term))
        .map((p) => ({ id: p.idEmployee, value: p.idEmployee, label: p.name }));
    },
    [objective],
  );

  const runAndReload = useCallback(
    async (action: () => Promise<unknown>, fallbackMessage: string) => {
      try {
        await action();
        await reload();
        return true;
      } catch (error) {
        handleApiError(error, fallbackMessage);
        return false;
      }
    },
    [reload, handleApiError],
  );

  const addParticipant = useCallback(
    (option: SearchableSelectOption | null) => {
      if (!keyResultId || !option) return Promise.resolve(false);

      const idEmployee = String(option.value ?? option.id ?? '');
      const participant: OkrOwner | undefined = objective?.participants?.find(
        (p) => p.idEmployee === idEmployee,
      );
      if (!participant) return Promise.resolve(false);

      return runAndReload(
        () =>
          okrSimulationService.addKeyResultParticipant(
            objectiveId,
            keyResultId,
            participant,
          ),
        'Erro ao adicionar participante.',
      );
    },
    [objective, objectiveId, keyResultId, runAndReload],
  );

  const removeParticipant = useCallback(
    (idEmployee: string) => {
      if (!keyResultId) return Promise.resolve(false);
      return runAndReload(
        () =>
          okrSimulationService.removeKeyResultParticipant(
            objectiveId,
            keyResultId,
            idEmployee,
          ),
        'Erro ao remover participante.',
      );
    },
    [objectiveId, keyResultId, runAndReload],
  );

  const moveTask = useCallback(
    (taskId: string, status: OkrTaskStatus) => {
      if (!keyResultId) return Promise.resolve(false);
      return runAndReload(
        () =>
          okrSimulationService.updateTaskStatus(
            objectiveId,
            keyResultId,
            taskId,
            status,
          ),
        'Erro ao mover a tarefa.',
      );
    },
    [objectiveId, keyResultId, runAndReload],
  );

  return {
    objective,
    keyResult,
    series,
    loading,
    reload,
    searchParticipants,
    addParticipant,
    removeParticipant,
    moveTask,
  };
};
