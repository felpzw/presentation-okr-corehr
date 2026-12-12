import { useEffect, useMemo, useState } from 'react';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import {
  OkrBoardFilter,
  OkrBoardGroupBy,
  OkrEntitySummary,
  OkrObjectiveDetail,
} from '../models';
import { okrObjectiveService } from '../services';
import { summarizeObjectives } from '../utils/aggregations';

interface UseOkrBoardParams {
  /** Nome do ciclo selecionado — filtro `cycle` da API. */
  cycle: string;
  /** Incrementado pela página para forçar a recarga após uma escrita. */
  refreshKey: number;
  /** Agrupamento do painel lateral (dono / time / empresa). */
  groupBy: OkrBoardGroupBy;
  /** Entidade pré-selecionada (usuário logado na Home, "Ver" do Painel do Líder). */
  initialSelectedId?: string;
  /** Seleciona a primeira entidade quando nenhuma estiver selecionada. */
  autoSelectFirst?: boolean;
}

const filterKeyByGroup: Record<
  OkrBoardGroupBy,
  keyof Omit<OkrBoardFilter, 'cycle' | 'level'>
> = {
  owner: 'idEmployeeOwner',
  team: 'idCompanyArea',
  company: 'idCompany',
};

/**
 * Estado das abas de board: painel lateral (agregado no cliente a partir de
 * todos os objetivos do ciclo — F5 ainda não existe) e os objetivos da
 * entidade selecionada (filtrados na API).
 */
export const useOkrBoard = ({
  cycle,
  refreshKey,
  groupBy,
  initialSelectedId,
  autoSelectFirst = false,
}: UseOkrBoardParams) => {
  const [cycleObjectives, setCycleObjectives] = useState<OkrObjectiveDetail[]>(
    [],
  );
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [objectives, setObjectives] = useState<OkrObjectiveDetail[]>([]);
  const [loadingEntities, setLoadingEntities] = useState(true);
  const [loadingObjectives, setLoadingObjectives] = useState(false);
  const handleApiError = useApiErrorHandler();

  // Ao trocar de ciclo a seleção volta ao padrão — a entidade anterior pode
  // nem existir no novo ciclo.
  useEffect(() => {
    setSelectedId(initialSelectedId);
  }, [cycle, initialSelectedId]);

  useEffect(() => {
    let active = true;
    setLoadingEntities(true);

    okrObjectiveService
      .list({ cycle })
      .then((list) => active && setCycleObjectives(list))
      .catch((error) => {
        if (!active) return;
        setCycleObjectives([]);
        handleApiError(error, 'Erro ao carregar os objetivos do ciclo.');
      })
      .finally(() => active && setLoadingEntities(false));

    return () => {
      active = false;
    };
  }, [cycle, refreshKey, handleApiError]);

  const entities: OkrEntitySummary[] = useMemo(
    () => summarizeObjectives(cycleObjectives, groupBy),
    [cycleObjectives, groupBy],
  );

  useEffect(() => {
    if (!autoSelectFirst || loadingEntities) return;
    setSelectedId((current) => current ?? entities[0]?.id);
  }, [autoSelectFirst, loadingEntities, entities]);

  useEffect(() => {
    if (!selectedId) {
      setObjectives([]);
      return;
    }

    let active = true;
    setLoadingObjectives(true);

    okrObjectiveService
      .list({ cycle, [filterKeyByGroup[groupBy]]: selectedId })
      .then((list) => active && setObjectives(list))
      .catch((error) => {
        if (!active) return;
        setObjectives([]);
        handleApiError(error, 'Erro ao carregar os objetivos.');
      })
      .finally(() => active && setLoadingObjectives(false));

    return () => {
      active = false;
    };
  }, [selectedId, cycle, refreshKey, groupBy, handleApiError]);

  return {
    entities,
    selectedId,
    setSelectedId,
    objectives,
    loadingEntities,
    loadingObjectives,
  };
};
