import { OkrConfidence, OkrKeyResult, OkrMetricType } from '../models';

const clamp = (value: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, value));

/**
 * Progresso de um Key Result (0–100).
 * Espelha a regra do backend: para métricas contínuas usa a razão
 * (current - start) / (target - start); para Binary é 0 ou 100.
 */
export const calcKeyResultProgress = (kr: {
  metricType: OkrMetricType;
  startValue: number;
  targetValue: number;
  currentValue: number;
}): number => {
  if (kr.metricType === 'Binary') {
    return kr.currentValue >= kr.targetValue ? 100 : 0;
  }

  const range = kr.targetValue - kr.startValue;
  if (range === 0) return 0;

  const ratio = (kr.currentValue - kr.startValue) / range;
  return Math.round(clamp(ratio * 100) * 100) / 100;
};

/** Progresso do objetivo: média dos progressos dos key results ativos. */
export const calcObjectiveProgress = (
  keyResults: Pick<
    OkrKeyResult,
    'metricType' | 'startValue' | 'targetValue' | 'currentValue'
  >[],
): number => {
  if (!keyResults.length) return 0;

  const total = keyResults.reduce(
    (sum, kr) => sum + calcKeyResultProgress(kr),
    0,
  );

  return Math.round((total / keyResults.length) * 100) / 100;
};

/** Progresso do objetivo ponderado pelo peso de cada key result. */
export const calcWeightedObjectiveProgress = (
  keyResults: Pick<
    OkrKeyResult,
    'metricType' | 'startValue' | 'targetValue' | 'currentValue' | 'weight'
  >[],
): number => {
  if (!keyResults.length) return 0;

  const totalWeight = keyResults.reduce(
    (sum, kr) => sum + (Number(kr.weight) || 0),
    0,
  );

  if (totalWeight <= 0) return calcObjectiveProgress(keyResults);

  const weighted = keyResults.reduce(
    (sum, kr) => sum + calcKeyResultProgress(kr) * (Number(kr.weight) || 0),
    0,
  );

  return Math.round((weighted / totalWeight) * 100) / 100;
};

/** Soma dos pesos dos key results (usado em "Soma de pesos: X de 100"). */
export const sumWeights = (keyResults: { weight: number }[]): number =>
  Math.round(
    keyResults.reduce((sum, kr) => sum + (Number(kr.weight) || 0), 0) * 100,
  ) / 100;

/** Confiança derivada do progresso (simulação simples). */
export const deriveConfidence = (progress: number): OkrConfidence => {
  if (progress >= 70) return 'OnTrack';
  if (progress >= 40) return 'AtRisk';
  return 'Behind';
};

/** Classe de cor de texto por faixa de progresso (mesmas faixas da confiança). */
export const progressColorClass = (progress: number): string => {
  if (progress >= 70) return 'text-success';
  if (progress >= 40) return 'text-warning';
  return 'text-danger';
};
