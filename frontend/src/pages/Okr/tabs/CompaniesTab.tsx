import { OkrObjectiveDetail } from '../models';
import { useOkrBoard } from '../hooks/useOkrBoard';
import { BoardLayout } from '../components/BoardLayout';
import { EntityListPanel } from '../components/EntityListPanel';
import { ObjectivesBoard } from '../components/ObjectivesBoard';

interface CompaniesTabProps {
  cycle: string;
  refreshKey: number;
  onAddKeyResult: (objective: OkrObjectiveDetail) => void;
  onOpenKeyResult: (objective: OkrObjectiveDetail, keyResultId: string) => void;
}

export const CompaniesTab = ({
  cycle,
  refreshKey,
  onAddKeyResult,
  onOpenKeyResult,
}: CompaniesTabProps) => {
  const { entities, selectedId, setSelectedId, objectives, loadingObjectives } =
    useOkrBoard({
      cycle,
      refreshKey,
      groupBy: 'company',
      autoSelectFirst: true,
    });

  return (
    <BoardLayout
      side={
        <EntityListPanel
          items={entities}
          selectedId={selectedId}
          onSelect={setSelectedId}
          searchPlaceholder="Buscar empresa"
          emptyMessage="Nenhuma empresa com OKR neste ciclo."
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
