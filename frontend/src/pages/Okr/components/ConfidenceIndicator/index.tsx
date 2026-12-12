import { AlertTriangle, ThumbsUp, XCircle } from 'lucide-react';
import { OkrConfidence } from '../../models';
import { getConfidenceLabel } from '../../utils/enumOptions';

interface ConfidenceIndicatorProps {
  confidence?: OkrConfidence;
  size?: number;
}

const config: Record<
  OkrConfidence,
  { Icon: typeof ThumbsUp; className: string }
> = {
  OnTrack: { Icon: ThumbsUp, className: 'text-success' },
  AtRisk: { Icon: AlertTriangle, className: 'text-warning' },
  Behind: { Icon: XCircle, className: 'text-danger' },
};

export const ConfidenceIndicator = ({
  confidence,
  size = 14,
}: ConfidenceIndicatorProps) => {
  if (!confidence) return null;
  const { Icon, className } = config[confidence];

  return (
    <span title={getConfidenceLabel(confidence)} className={className}>
      <Icon size={size} />
    </span>
  );
};
