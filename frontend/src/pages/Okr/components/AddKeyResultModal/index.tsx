import { Controller, useForm } from 'react-hook-form';
import GenericModal from '@/components/Modal';
import { Input } from '@/components/Input';
import { Select } from '@/components/CustomSelect';
import toastMessages from '@/components/ToastMessages';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { OkrKeyResultFormData, OkrObjectiveDetail } from '../../models';
import { okrSimulationService } from '../../services';
import { getCurrentOkrUser } from '../../utils/currentUser';
import { metricTypeOptions } from '../../utils/enumOptions';

interface AddKeyResultModalProps {
  objective: OkrObjectiveDetail | null;
  onClose: () => void;
  onSaved?: () => void;
}

const defaultValues: OkrKeyResultFormData = {
  title: '',
  metricType: 'Number',
  startValue: 0,
  targetValue: 100,
  currentValue: 0,
  unit: '',
  weight: 0,
};

const numberChange =
  (onChange: (value: number | string) => void) =>
  (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange(e.target.value === '' ? '' : Number(e.target.value));

export const AddKeyResultModal = ({
  objective,
  onClose,
  onSaved,
}: AddKeyResultModalProps) => {
  const handleApiError = useApiErrorHandler();
  const { control, handleSubmit, reset } = useForm<OkrKeyResultFormData>({
    defaultValues,
  });

  const close = () => {
    reset(defaultValues);
    onClose();
  };

  const onSubmit = async (data: OkrKeyResultFormData) => {
    if (!objective) return;
    try {
      // F3 ainda sem endpoint — gravado na simulação local.
      await okrSimulationService.addKeyResult(
        objective.id,
        data,
        getCurrentOkrUser(),
      );
      toastMessages.success('Key result adicionado!');
      onSaved?.();
      close();
    } catch (error) {
      handleApiError(error, 'Erro ao adicionar key result.');
    }
  };

  return (
    <GenericModal
      isOpen={!!objective}
      onClose={close}
      title="Novo key result"
      className="max-w-md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Controller
          control={control}
          name="title"
          rules={{ required: 'Informe o título' }}
          render={({ field, fieldState: { error } }) => (
            <Input
              label="Título *"
              type="text"
              value={field.value}
              onChange={field.onChange}
              error={error?.message}
            />
          )}
        />

        <div className="grid grid-cols-2 gap-3">
          <Controller
            control={control}
            name="metricType"
            render={({ field }) => (
              <Select
                label="Métrica"
                value={field.value}
                onChange={field.onChange}
                options={metricTypeOptions}
              />
            )}
          />
          <Controller
            control={control}
            name="unit"
            render={({ field }) => (
              <Input
                label="Unidade"
                type="text"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <Controller
            control={control}
            name="startValue"
            render={({ field }) => (
              <Input
                label="Início"
                type="number"
                value={field.value}
                onChange={numberChange(field.onChange)}
              />
            )}
          />
          <Controller
            control={control}
            name="targetValue"
            render={({ field }) => (
              <Input
                label="Meta"
                type="number"
                value={field.value}
                onChange={numberChange(field.onChange)}
              />
            )}
          />
          <Controller
            control={control}
            name="currentValue"
            render={({ field }) => (
              <Input
                label="Atual"
                type="number"
                value={field.value}
                onChange={numberChange(field.onChange)}
              />
            )}
          />
          <Controller
            control={control}
            name="weight"
            render={({ field }) => (
              <Input
                label="Peso"
                type="number"
                value={field.value}
                onChange={numberChange(field.onChange)}
              />
            )}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={close}
            className="rounded-full border border-stroke px-5 py-2 text-sm font-medium text-black hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-full bg-primary px-6 py-2 text-sm font-medium text-white hover:brightness-95"
          >
            Adicionar
          </button>
        </div>
      </form>
    </GenericModal>
  );
};
