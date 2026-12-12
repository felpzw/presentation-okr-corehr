import { Link2, Plus } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { CircularProgress } from '@/components/CircularProgress';
import { OkrObjectiveDetail } from '../../models';
import { getLevelLabel, getTypeLabel } from '../../utils/enumOptions';
import { progressColorClass, sumWeights } from '../../utils/progress';
import { KeyResultRow } from '../KeyResultRow';

interface ObjectiveCardProps {
  objective: OkrObjectiveDetail;
  onAddKeyResult?: (objective: OkrObjectiveDetail) => void;
  onOpenKeyResult?: (objective: OkrObjectiveDetail, keyResultId: string) => void;
}

export const ObjectiveCard = ({
  objective,
  onAddKeyResult,
  onOpenKeyResult,
}: ObjectiveCardProps) => {
  const participants = objective.participants ?? [];
  const belongsTo =
    objective.company?.name ??
    objective.team?.name ??
    objective.owner?.name ??
    '—';
  const weightsSum = sumWeights(objective.keyResults);

  return (
    <div className="rounded-xl border border-stroke bg-white p-6 shadow-default">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="text-sm text-gray-500">
            {getTypeLabel(objective.type)}
          </span>
          <h3 className="mt-1 font-Poppins text-lg font-semibold leading-snug text-black">
            {objective.title}
          </h3>
          <span className="mt-1 block text-xs text-gray-400">
            Peso {objective.weight}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <CircularProgress
            value={objective.progress}
            size={64}
            strokeWidth={6}
            barColor={progressColorClass(objective.progress)}
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <Avatar
            name={belongsTo}
            sizeClass="w-8 h-8"
            className="text-xs"
          />
          <span className="text-sm text-gray-600">
            Pertence a: <span className="font-medium text-black">{belongsTo}</span>
          </span>
        </div>
        {objective.owner && (
          <div className="flex items-center gap-2">
            <Avatar
              name={objective.owner.name}
              src={objective.owner.avatarUrl}
              sizeClass="w-8 h-8"
              className="text-xs"
            />
            <span className="text-sm text-gray-600">
              Responsável:{' '}
              <span className="font-medium text-black">
                {objective.owner.name}
              </span>
            </span>
          </div>
        )}
      </div>

      {objective.parent && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-600">
          <Link2 size={16} className="shrink-0 text-gray-400" />
          Vinculado a:{' '}
          <span className="font-medium text-black">
            {objective.parent.title}
          </span>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
            {getLevelLabel(objective.parent.level)}
          </span>
        </div>
      )}

      {participants.length > 0 && (
        <div
          className="mt-3 flex items-center gap-2 text-sm text-gray-600"
          title={participants.map((p) => p.name).join(', ')}
        >
          <span>Participantes:</span>
          <span className="flex -space-x-2">
            {participants.slice(0, 5).map((p) => (
              <Avatar
                key={p.idEmployee}
                name={p.name}
                src={p.avatarUrl}
                sizeClass="w-7 h-7"
                className="text-[10px] ring-2 ring-white"
                initialsCount={1}
              />
            ))}
          </span>
          {participants.length > 5 && (
            <span className="text-xs text-gray-500">
              +{participants.length - 5}
            </span>
          )}
        </div>
      )}

      <div className="mt-6 border-t border-stroke pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-black">Key results</h4>
            <p className="text-xs text-gray-500">
              Soma de pesos:{' '}
              <span
                className={
                  weightsSum === 100 ? 'text-success' : 'text-warning'
                }
              >
                {weightsSum}
              </span>{' '}
              de 100
            </p>
          </div>
          {onAddKeyResult && (
            <button
              type="button"
              onClick={() => onAddKeyResult(objective)}
              className="flex items-center gap-1 text-sm font-medium text-primary hover:brightness-90"
            >
              Adicionar <Plus size={16} />
            </button>
          )}
        </div>

        <div className="mt-2">
          {objective.keyResults.length === 0 ? (
            <p className="py-4 text-sm text-gray-400">
              Nenhum key result cadastrado.
            </p>
          ) : (
            objective.keyResults.map((kr) => (
              <KeyResultRow
                key={kr.id}
                keyResult={kr}
                onClick={
                  onOpenKeyResult
                    ? () => onOpenKeyResult(objective, kr.id)
                    : undefined
                }
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
