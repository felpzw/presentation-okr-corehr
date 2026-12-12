import { useMemo } from 'react';
import { OkrEntitySummary, OkrObjectiveDetail } from '../models';
import { useOkrBoard } from '../hooks/useOkrBoard';
import { getCurrentOkrUser } from '../utils/currentUser';
import { BoardLayout } from '../components/BoardLayout';
import { EntityListItem, EntityListPanel } from '../components/EntityListPanel';
import { ObjectivesBoard } from '../components/ObjectivesBoard';

interface HomeTabProps {
  cycle: string;
  refreshKey: number;
  onAddKeyResult: (objective: OkrObjectiveDetail) => void;
  onOpenKeyResult: (objective: OkrObjectiveDetail, keyResultId: string) => void;
}

export const HomeTab = ({
  cycle,
  refreshKey,
  onAddKeyResult,
  onOpenKeyResult,
}: HomeTabProps) => {
  const currentUser = useMemo(getCurrentOkrUser, []);

  const { entities, selectedId, setSelectedId, objectives, loadingObjectives } =
    useOkrBoard({
      cycle,
      refreshKey,
      groupBy: 'owner',
      initialSelectedId: currentUser.idEmployee,
    });

  // Sem OKR no ciclo o usuário não aparece na agregação, mas o card dele
  // continua na tela (zerado) para que ele possa se selecionar.
  const me: OkrEntitySummary = useMemo(
    () =>
      entities.find((entity) => entity.id === currentUser.idEmployee) ?? {
        id: currentUser.idEmployee,
        name: currentUser.name || 'Você',
        progress: 0,
        objectivesCount: 0,
      },
    [entities, currentUser],
  );

  // Sem a hierarquia da F5, os "liderados" são os demais donos de OKR do ciclo.
  const reports = useMemo(
    () => entities.filter((entity) => entity.id !== currentUser.idEmployee),
    [entities, currentUser.idEmployee],
  );

  return (
    <BoardLayout
      side={
        <div className="flex flex-col gap-4">
          <EntityListItem
            item={me}
            featured
            selected={selectedId === me.id}
            onSelect={setSelectedId}
          />
          <EntityListPanel
            title="Seus Liderados"
            items={reports}
            selectedId={selectedId}
            onSelect={setSelectedId}
            emptyMessage="Você não possui liderados neste ciclo."
          />
        </div>
      }
    >
      <ObjectivesBoard
        objectives={objectives}
        loading={loadingObjectives}
        onAddKeyResult={onAddKeyResult}
        onOpenKeyResult={onOpenKeyResult}
      />
    </BoardLayout>
  );
};
