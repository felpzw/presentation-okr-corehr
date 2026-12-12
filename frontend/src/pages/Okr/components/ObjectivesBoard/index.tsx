import { useState } from 'react';
import { ChevronDown, LayoutDashboard, Target } from 'lucide-react';
import { OkrObjectiveDetail } from '../../models';
import { ObjectiveCard } from '../ObjectiveCard';

interface ObjectivesBoardProps {
  objectives: OkrObjectiveDetail[];
  loading?: boolean;
  onAddKeyResult?: (objective: OkrObjectiveDetail) => void;
  onOpenKeyResult?: (objective: OkrObjectiveDetail, keyResultId: string) => void;
}

export const ObjectivesBoard = ({
  objectives,
  loading = false,
  onAddKeyResult,
  onOpenKeyResult,
}: ObjectivesBoardProps) => {
  const [view, setView] = useState<'okrs' | 'tasks'>('okrs');

  const weightsSum = objectives.reduce((sum, o) => sum + (o.weight || 0), 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-gray-100 p-1">
          {(['okrs', 'tasks'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                view === key
                  ? 'bg-primary text-white'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              {key === 'okrs' ? 'OKRs' : 'Tarefas'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2 rounded-full border border-primary px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-100"
          >
            <LayoutDashboard size={16} />
            Dashboard gerencial
          </button>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-stroke px-3 py-2 text-sm text-gray-600"
          >
            Todos key results
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      <div>
        <h2 className="font-Poppins text-xl font-semibold text-black">
          Objetivos e Projetos
        </h2>
        <p className="text-sm text-gray-500">
          Soma de pesos:{' '}
          <span className="font-semibold text-success">{weightsSum}</span> de 100
        </p>
      </div>

      {view === 'tasks' ? (
        <EmptyState
          title="Nenhuma tarefa neste ciclo"
          subtitle="A visão de Tarefas é exibida aqui."
        />
      ) : loading ? (
        <EmptyState title="Carregando objetivos..." />
      ) : objectives.length === 0 ? (
        <EmptyState title="Nenhum objetivo neste contexto" />
      ) : (
        <div className="flex flex-col gap-5">
          {objectives.map((objective) => (
            <ObjectiveCard
              key={objective.id}
              objective={objective}
              onAddKeyResult={onAddKeyResult}
              onOpenKeyResult={onOpenKeyResult}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const EmptyState = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stroke bg-white py-16 text-center">
    <Target className="mb-3 text-gray-300" size={40} />
    <p className="font-medium text-gray-600">{title}</p>
    {subtitle && <p className="mt-1 text-sm text-gray-400">{subtitle}</p>}
  </div>
);
