import { OkrKeyResult, OkrSeriesPoint } from '../models';

export type SeriesMode = 'accumulated' | 'partial';

export const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

const monthIndex = (iso: string): number => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? new Date().getMonth() : date.getMonth();
};

const buildPlannedAccumulated = (kr: OkrKeyResult): number[] => {
  if (kr.partialTargets?.length === 12) return kr.partialTargets;

  return MONTHS.map((_, i) => {
    const ratio = (i + 1) / 12;
    return (
      Math.round((kr.startValue + (kr.targetValue - kr.startValue) * ratio) * 100) /
      100
    );
  });
};

const buildRealizedAccumulated = (kr: OkrKeyResult): (number | null)[] => {
  const checkins = [...(kr.checkins ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const valueByMonth = new Map<number, number>();
  checkins.forEach((c) => valueByMonth.set(monthIndex(c.createdAt), c.value));

  const lastMonth = checkins.length
    ? Math.max(...checkins.map((c) => monthIndex(c.createdAt)))
    : new Date().getMonth();

  let running = kr.startValue;
  return MONTHS.map((_, i) => {
    if (valueByMonth.has(i)) running = valueByMonth.get(i)!;
    if (i > lastMonth) return null;
    return Math.round(running * 100) / 100;
  });
};

/** Monta a série mensal Planejado × Realizado para o gráfico do key result. */
export const buildKeyResultSeries = (kr: OkrKeyResult): OkrSeriesPoint[] => {
  const planned = buildPlannedAccumulated(kr);
  const realized = buildRealizedAccumulated(kr);

  return MONTHS.map((month, i) => ({
    month,
    planned: planned[i] ?? null,
    realized: realized[i] ?? null,
  }));
};
