import { OkrKeyResult, OkrMetricType } from '../models';

/** "Atualizado há X dias" a partir de uma data ISO. */
export const relativeFromNow = (iso?: string): string => {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';

  const diffMs = Date.now() - then;
  const day = 1000 * 60 * 60 * 24;
  const days = Math.floor(diffMs / day);

  if (days <= 0) {
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    if (hours <= 0) return 'agora há pouco';
    return `há ${hours} hora${hours > 1 ? 's' : ''}`;
  }
  return `há ${days} dia${days > 1 ? 's' : ''}`;
};

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/** `2026-07-01T00:00:00` -> `01/07/2026`. */
export const formatDate = (iso?: string): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date);
};

/** Período de um ciclo: `01/07/2026 – 30/09/2026`. */
export const formatPeriod = (startDate: string, endDate: string): string =>
  `${formatDate(startDate)} – ${formatDate(endDate)}`;

/** `2026-10-01` (input date) -> `2026-10-01T00:00:00` (DateTime sem offset da API). */
export const toApiDateTime = (date: string): string => `${date}T00:00:00`;

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 2,
});

/** Formata um valor de KR conforme a métrica (current / target na linha). */
export const formatMetricValue = (
  value: number,
  metricType: OkrMetricType,
): string => {
  switch (metricType) {
    case 'Currency':
      return currencyFormatter.format(value);
    case 'Percentage':
      return `${numberFormatter.format(value)}%`;
    case 'Hours':
      return `${numberFormatter.format(value)}h`;
    case 'Binary':
      return value >= 1 ? 'Sim' : 'Não';
    default:
      return numberFormatter.format(value);
  }
};

/** Linha "current / target" exibida ao lado da barra de progresso. */
export const formatKeyResultFraction = (kr: OkrKeyResult): string => {
  if (kr.metricType === 'Binary') {
    return kr.currentValue >= 1 ? 'Concluído' : 'Pendente';
  }
  return `${formatMetricValue(kr.currentValue, kr.metricType)} / ${formatMetricValue(
    kr.targetValue,
    kr.metricType,
  )}`;
};
