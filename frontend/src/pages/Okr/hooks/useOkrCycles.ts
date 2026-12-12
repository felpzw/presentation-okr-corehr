import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { OkrCycle } from '../models';
import { okrCycleService } from '../services';
import { pickDefaultCycle, sortCycles } from '../utils/cycles';

/** Ciclos de metas do contratante e o ciclo selecionado (pelo `name`). */
export const useOkrCycles = () => {
  const [cycles, setCycles] = useState<OkrCycle[]>([]);
  const [selectedCycle, setSelectedCycle] = useState('');
  const [loading, setLoading] = useState(true);
  const handleApiError = useApiErrorHandler();

  useEffect(() => {
    let active = true;

    okrCycleService
      .list()
      .then((list) => {
        if (!active) return;
        setCycles(list);
        setSelectedCycle(
          (current) => current || pickDefaultCycle(list)?.name || '',
        );
      })
      .catch((error) =>
        handleApiError(error, 'Erro ao carregar os ciclos de metas.'),
      )
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [handleApiError]);

  /** Inclui o ciclo recém-criado na lista e já o seleciona. */
  const addCycle = useCallback((created: OkrCycle) => {
    setCycles((current) => sortCycles([created, ...current]));
    setSelectedCycle(created.name);
  }, []);

  return { cycles, selectedCycle, setSelectedCycle, loading, addCycle };
};
