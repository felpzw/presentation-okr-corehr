interface ProgressBarProps {
  value: number;
  className?: string;
  hideLabel?: boolean;
  /** Cor única opcional (sobrescreve a cor por faixa de progresso). */
  barColorClass?: string;
}

const getBarColor = (value: number) => {
  if (value >= 70) return 'bg-success';
  if (value >= 40) return 'bg-warning';
  return 'bg-danger';
};

export const ProgressBar = ({
  value,
  className = '',
  hideLabel = false,
  barColorClass,
}: ProgressBarProps) => {
  const safeValue = Math.min(100, Math.max(0, value ?? 0));

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="h-2 w-full min-w-[60px] overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            barColorClass ?? getBarColor(safeValue)
          }`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
      {!hideLabel && (
        <span className="w-12 shrink-0 text-right text-sm text-gray-600">
          {safeValue.toFixed(0)}%
        </span>
      )}
    </div>
  );
};
