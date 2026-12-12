import { OkrCycle } from '../models';

/** Mesma ordenação da API: do período mais recente para o mais antigo, depois nome. */
export const sortCycles = (cycles: OkrCycle[]): OkrCycle[] =>
  [...cycles].sort(
    (a, b) =>
      b.startDate.localeCompare(a.startDate) || a.name.localeCompare(b.name),
  );

const isCurrent = (cycle: OkrCycle, today: string) =>
  cycle.startDate.slice(0, 10) <= today && cycle.endDate.slice(0, 10) >= today;

/**
 * Ciclo selecionado ao abrir a tela: o ciclo aberto que contém a data de hoje;
 * na falta dele, o ciclo aberto mais recente; por fim, o primeiro da lista.
 */
export const pickDefaultCycle = (cycles: OkrCycle[]): OkrCycle | undefined => {
  const today = new Date().toISOString().slice(0, 10);
  const open = cycles.filter((cycle) => cycle.status === 'Open');

  return open.find((cycle) => isCurrent(cycle, today)) ?? open[0] ?? cycles[0];
};
