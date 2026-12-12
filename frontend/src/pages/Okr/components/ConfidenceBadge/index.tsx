import { OkrConfidence } from '../../models';
import { getConfidenceLabel } from '../../utils/enumOptions';

interface ConfidenceBadgeProps {
  confidence?: OkrConfidence;
}

const styles: Record<OkrConfidence, string> = {
  OnTrack: 'bg-success/10 text-success',
  AtRisk: 'bg-warning/10 text-warning',
  Behind: 'bg-danger/10 text-danger',
};

const dot: Record<OkrConfidence, string> = {
  OnTrack: 'bg-success',
  AtRisk: 'bg-warning',
  Behind: 'bg-danger',
};

export const ConfidenceBadge = ({ confidence }: ConfidenceBadgeProps) => {
  if (!confidence) {
    return <span className="text-sm text-gray-400">Sem check-in</span>;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[confidence]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot[confidence]}`} />
      {getConfidenceLabel(confidence)}
    </span>
  );
};
