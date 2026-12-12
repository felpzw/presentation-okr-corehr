import { OkrCycle, OkrCycleFormData } from '../../../models';

export interface NewCycleModalProps {
  isOpen: boolean;
  /** Ciclos já existentes — usados para acusar nome duplicado antes do POST. */
  cycles: OkrCycle[];
  onClose: () => void;
  /** Recebe o ciclo recém-criado (já com id, code e status). */
  onCreated: (cycle: OkrCycle) => void;
}

export type NewCycleFormData = OkrCycleFormData;
