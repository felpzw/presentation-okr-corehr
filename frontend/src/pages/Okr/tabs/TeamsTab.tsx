import { OkrObjectiveDetail } from '../models';
import { useOkrBoard } from '../hooks/useOkrBoard';
import { BoardLayout } from '../components/BoardLayout';
import { EntityListPanel } from '../components/EntityListPanel';
import { ObjectivesBoard } from '../components/ObjectivesBoard';

interface TeamsTabProps {
  cycle: string;
  refreshKey: number;
  onAddKeyResult: (objective: OkrObjectiveDetail) => void;
  onOpenKeyResult: (objective: OkrObjectiveDetail, keyResultId: string) => void;
}

/** O "time" do front é uma `CompanyArea` no backend (filtro `idCompanyArea`). */
export const TeamsTab = ({
  cycle,
  refreshKey,
  onAddKeyResult,
  onOpenKeyResult,
}: TeamsTabProps) => {
  const { entities, selectedId, setSelectedId, objectives, loadingObjectives } =
    useOkrBoard({ cycle, refreshKey, groupBy: 'team', autoSelectFirst: true });

  return (
    <BoardLayout
      side={
        <EntityListPanel
          items={entities}
          selectedId={selectedId}
          onSelect={setSelectedId}
          searchPlaceholder="Buscar time"
          emptyMessage="Nenhum time com OKR neste ciclo."
        />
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
