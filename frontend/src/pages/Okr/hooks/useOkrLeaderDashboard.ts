import { useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { OkrLeaderDashboard } from '../models';
import { okrObjectiveService } from '../services';
import { buildLeaderDashboard } from '../utils/aggregations';
import { getCurrentOkrUser } from '../utils/currentUser';

/**
 * Painel do Líder derivado no cliente a partir dos objetivos do ciclo
 * (`GET /api/v1/okr/leader-dashboard` é F5).
 */
export const useOkrLeaderDashboard = (cycle: string, refreshKey: number) => {
  const [dashboard, setDashboard] = useState<OkrLeaderDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const handleApiError = useApiErrorHandler();

  useEffect(() => {
    let active = true;
    setLoading(true);

    okrObjectiveService
      .list({ cycle })
      .then((objectives) => {
        if (!active) return;
        setDashboard(
          buildLeaderDashboard(objectives, getCurrentOkrUser().idEmployee),
        );
      })
      .catch((error) => {
        if (!active) return;
        setDashboard(null);
        handleApiError(error, 'Erro ao carregar o Painel do Líder.');
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [cycle, refreshKey, handleApiError]);

  return { dashboard, loading };
};
