import { OkrKeyResult } from '../../models';
import { ProgressBar } from '../ProgressBar';
import { ConfidenceIndicator } from '../ConfidenceIndicator';
import Avatar from '@/components/Avatar';
import { relativeFromNow, formatKeyResultFraction } from '../../utils/format';

interface KeyResultRowProps {
  keyResult: OkrKeyResult;
  onClick?: () => void;
}

export const KeyResultRow = ({ keyResult, onClick }: KeyResultRowProps) => {
  const participants = keyResult.participants ?? [];

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`flex items-start gap-3 border-t border-stroke py-4 first:border-t-0 ${
        onClick
          ? 'cursor-pointer rounded-lg transition-colors hover:bg-gray-50'
          : ''
      }`}
    >
      <Avatar
        name={keyResult.owner?.name}
        src={keyResult.owner?.avatarUrl}
        sizeClass="w-8 h-8"
        className="mt-0.5 shrink-0 text-xs"
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-black">{keyResult.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
          <span>Peso {keyResult.weight}</span>
          <span aria-hidden>·</span>
          <span>Atualizado {relativeFromNow(keyResult.updatedAt)}</span>
          {keyResult.perspective && (
            <>
              <span aria-hidden>·</span>
              <span>{keyResult.perspective}</span>
            </>
          )}
          <ConfidenceIndicator confidence={keyResult.confidence} />
          {participants.length > 0 && (
            <span
              className="ml-1 flex items-center"
              title={participants.map((p) => p.name).join(', ')}
            >
              <span className="mr-1.5">Participantes:</span>
              <span className="flex -space-x-1.5">
                {participants.slice(0, 3).map((p) => (
                  <Avatar
                    key={p.idEmployee}
                    name={p.name}
                    src={p.avatarUrl}
                    sizeClass="w-5 h-5"
                    className="text-[8px] ring-1 ring-white"
                    initialsCount={1}
                  />
                ))}
              </span>
              {participants.length > 3 && (
                <span className="ml-1">+{participants.length - 3}</span>
              )}
            </span>
          )}
        </div>
      </div>

      <div className="w-40 shrink-0">
        <div className="mb-1 text-right text-sm font-semibold text-black">
          {keyResult.progress.toFixed(2)}%
        </div>
        <ProgressBar value={keyResult.progress} hideLabel />
        <div className="mt-1 text-right text-xs text-gray-500">
          {formatKeyResultFraction(keyResult)}
        </div>
      </div>
    </div>
  );
};
