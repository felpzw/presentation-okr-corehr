import { useEffect, useState } from 'react';
import GenericModal from '@/components/Modal';
import toastMessages from '@/components/ToastMessages';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { OkrKeyResult } from '../../models';
import { okrSimulationService } from '../../services';
import { MONTHS } from '../../utils/series';

interface PartialTargetsModalProps {
  isOpen: boolean;
  objectiveId: string;
  keyResult: OkrKeyResult | null;
  onClose: () => void;
  onSaved?: () => void;
}

const linearTargets = (kr: OkrKeyResult): number[] =>
  MONTHS.map((_, i) => {
    const ratio = (i + 1) / 12;
    return (
      Math.round((kr.startValue + (kr.targetValue - kr.startValue) * ratio) * 100) /
      100
    );
  });

export const PartialTargetsModal = ({
  isOpen,
  objectiveId,
  keyResult,
  onClose,
  onSaved,
}: PartialTargetsModalProps) => {
  const [targets, setTargets] = useState<number[]>([]);
  const handleApiError = useApiErrorHandler();

  useEffect(() => {
    if (keyResult) {
      setTargets(
        keyResult.partialTargets?.length === 12
          ? keyResult.partialTargets
          : linearTargets(keyResult),
      );
    }
  }, [keyResult]);

  const handleChange = (index: number, value: string) => {
    setTargets((prev) =>
      prev.map((v, i) => (i === index ? Number(value) || 0 : v)),
    );
  };

  const handleSave = async () => {
    if (!keyResult) return;
    try {
      // F3 ainda sem endpoint — gravado na simulação local.
      await okrSimulationService.savePartialTargets(
        objectiveId,
        keyResult.id,
        targets,
      );
      toastMessages.success('Metas parciais salvas!');
      onSaved?.();
      onClose();
    } catch (error) {
      handleApiError(error, 'Erro ao salvar metas parciais.');
    }
  };

  return (
    <GenericModal
      isOpen={isOpen}
      onClose={onClose}
      title="Planejar metas parciais"
      className="max-w-lg"
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-500">
          Defina a meta acumulada esperada ao final de cada mês. Esses valores
          alimentam a linha <span className="font-medium">Planejado</span>.
        </p>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {MONTHS.map((month, index) => (
            <label key={month} className="text-xs text-gray-500">
              <span className="mb-1 block capitalize">{month}</span>
              <input
                type="number"
                value={targets[index] ?? 0}
                onChange={(e) => handleChange(index, e.target.value)}
                className="w-full rounded-lg border border-stroke px-2 py-1.5 text-sm text-black outline-none focus:border-primary"
              />
            </label>
          ))}
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stroke px-5 py-2 text-sm font-medium text-black hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-full bg-primary px-6 py-2 text-sm font-medium text-white hover:brightness-95"
          >
            Salvar
          </button>
        </div>
      </div>
    </GenericModal>
  );
};
