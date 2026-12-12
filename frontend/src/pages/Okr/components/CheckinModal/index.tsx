import { Controller, useForm } from 'react-hook-form';
import GenericModal from '@/components/Modal';
import { Input } from '@/components/Input';
import toastMessages from '@/components/ToastMessages';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { OkrCheckinFormData, OkrConfidence, OkrKeyResult } from '../../models';
import { okrSimulationService } from '../../services';
import { getCurrentOkrUser } from '../../utils/currentUser';
import { calcKeyResultProgress } from '../../utils/progress';
import { formatMetricValue } from '../../utils/format';

interface CheckinModalProps {
  objectiveId: string;
  keyResult: OkrKeyResult | null;
  onClose: () => void;
  onSaved?: () => void;
}

const perspectives: {
  value: OkrConfidence;
  label: string;
  description: string;
  active: string;
}[] = [
  {
    value: 'OnTrack',
    label: 'No caminho',
    description: 'Provavelmente vamos bater',
    active: 'border-success bg-success/10',
  },
  {
    value: 'AtRisk',
    label: 'Atenção',
    description: 'Risco moderado — atenção',
    active: 'border-warning bg-warning/10',
  },
  {
    value: 'Behind',
    label: 'Em risco',
    description: 'Há um risco grande de não bater',
    active: 'border-danger bg-danger/10',
  },
];

export const CheckinModal = ({
  objectiveId,
  keyResult,
  onClose,
  onSaved,
}: CheckinModalProps) => {
  const handleApiError = useApiErrorHandler();
  const { control, handleSubmit, watch, reset } = useForm<OkrCheckinFormData>({
    defaultValues: {
      value: keyResult?.currentValue ?? 0,
      confidence: keyResult?.confidence ?? 'OnTrack',
      comment: '',
    },
    values: keyResult
      ? {
          value: keyResult.currentValue,
          confidence: keyResult.confidence ?? 'OnTrack',
          comment: '',
        }
      : undefined,
  });

  const newValue = Number(watch('value')) || 0;

  const currentProgress = keyResult?.progress ?? 0;
  const projectedProgress = keyResult
    ? calcKeyResultProgress({ ...keyResult, currentValue: newValue })
    : 0;

  const onSubmit = async (data: OkrCheckinFormData) => {
    if (!keyResult) return;
    try {
      // F4 ainda sem endpoint — gravado na simulação local.
      await okrSimulationService.createCheckin(
        objectiveId,
        keyResult.id,
        { ...data, value: Number(data.value) || 0 },
        getCurrentOkrUser(),
      );
      toastMessages.success('Check-in registrado!');
      onSaved?.();
      reset();
      onClose();
    } catch (error) {
      handleApiError(error, 'Erro ao registrar check-in.');
    }
  };

  return (
    <GenericModal
      isOpen={!!keyResult}
      onClose={onClose}
      title={`Check-in · ${keyResult?.title ?? ''}`}
      className="max-w-xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <Controller
            control={control}
            name="value"
            rules={{ required: 'Informe o valor atual' }}
            render={({ field, fieldState: { error } }) => (
              <Input
                label={`Valor atual${keyResult?.unit ? ` (${keyResult.unit})` : ''} *`}
                type="number"
                value={field.value}
                onChange={(e) =>
                  field.onChange(
                    e.target.value === '' ? '' : Number(e.target.value),
                  )
                }
                error={error?.message}
              />
            )}
          />
          {keyResult && (
            <p className="mt-1 text-xs text-gray-500">
              Baseline: {formatMetricValue(keyResult.startValue, keyResult.metricType)}{' '}
              · Meta: {formatMetricValue(keyResult.targetValue, keyResult.metricType)}
            </p>
          )}
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-black">
            Perspectiva (sua confiança) *
          </span>
          <Controller
            control={control}
            name="confidence"
            render={({ field }) => (
              <div className="grid grid-cols-3 gap-3">
                {perspectives.map((p) => {
                  const selected = field.value === p.value;
                  return (
                    <button
                      type="button"
                      key={p.value}
                      onClick={() => field.onChange(p.value)}
                      className={`rounded-xl border px-3 py-3 text-center transition-all ${
                        selected
                          ? p.active
                          : 'border-stroke hover:border-gray-300'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-black">
                        {p.label}
                      </span>
                      <span className="mt-1 block text-xs text-gray-500">
                        {p.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          />
        </div>

        <Controller
          control={control}
          name="comment"
          render={({ field }) => (
            <Input
              label="Comentário"
              multiline
              rows={3}
              placeholder="O que mudou desde o último check-in?"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />

        <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
          <span className="text-sm text-gray-600">Impacto no progresso</span>
          <span className="text-sm font-semibold text-black">
            {currentProgress.toFixed(0)}% → {projectedProgress.toFixed(0)}%
          </span>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stroke px-5 py-2 text-sm font-medium text-black hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-full bg-primary px-6 py-2 text-sm font-medium text-white hover:brightness-95"
          >
            Salvar check-in
          </button>
        </div>
      </form>
    </GenericModal>
  );
};
