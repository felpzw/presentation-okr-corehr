import { OkrObjectiveDetail } from '../models';
import { useOkrBoard } from '../hooks/useOkrBoard';
import { BoardLayout } from '../components/BoardLayout';
import { EntityListPanel } from '../components/EntityListPanel';
import { ObjectivesBoard } from '../components/ObjectivesBoard';

interface CollaboratorsTabProps {
  cycle: string;
  refreshKey: number;
  /** Colaborador pré-selecionado ao abrir a aba (ex.: "Ver" do Painel do Líder). */
  initialSelectedId?: string;
  onAddKeyResult: (objective: OkrObjectiveDetail) => void;
  onOpenKeyResult: (objective: OkrObjectiveDetail, keyResultId: string) => void;
}

export const CollaboratorsTab = ({
  cycle,
  refreshKey,
  initialSelectedId,
  onAddKeyResult,
  onOpenKeyResult,
}: CollaboratorsTabProps) => {
  const { entities, selectedId, setSelectedId, objectives, loadingObjectives } =
    useOkrBoard({
      cycle,
      refreshKey,
      groupBy: 'owner',
      initialSelectedId,
      autoSelectFirst: true,
    });

  return (
    <BoardLayout
      side={
        <EntityListPanel
          items={entities}
          selectedId={selectedId}
          onSelect={setSelectedId}
          searchPlaceholder="Buscar colaborador"
          emptyMessage="Nenhum colaborador com OKR neste ciclo."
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
