import { Controller, useForm } from 'react-hook-form';
import GenericModal from '@/components/Modal';
import { Input } from '@/components/Input';
import { Select } from '@/components/CustomSelect';
import toastMessages from '@/components/ToastMessages';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { OkrTaskFormData } from '../../models';
import { okrSimulationService } from '../../services';
import { getCurrentOkrUser } from '../../utils/currentUser';
import { taskStatusOptions } from '../../utils/enumOptions';
import { toApiDateTime } from '../../utils/format';

interface CreateTaskModalProps {
  isOpen: boolean;
  objectiveId: string;
  keyResultId: string;
  onClose: () => void;
  onSaved?: () => void;
}

const defaultValues: OkrTaskFormData = {
  title: '',
  status: 'Todo',
  dueDate: '',
};

export const CreateTaskModal = ({
  isOpen,
  objectiveId,
  keyResultId,
  onClose,
  onSaved,
}: CreateTaskModalProps) => {
  const handleApiError = useApiErrorHandler();
  const { control, handleSubmit, reset } = useForm<OkrTaskFormData>({
    defaultValues,
  });

  const close = () => {
    reset(defaultValues);
    onClose();
  };

  const onSubmit = async (data: OkrTaskFormData) => {
    try {
      // F6 ainda sem endpoint — gravado na simulação local.
      await okrSimulationService.createTask(
        objectiveId,
        keyResultId,
        {
          ...data,
          dueDate: data.dueDate ? toApiDateTime(data.dueDate) : undefined,
        },
        getCurrentOkrUser(),
      );
      toastMessages.success('Tarefa criada!');
      onSaved?.();
      close();
    } catch (error) {
      handleApiError(error, 'Erro ao criar tarefa.');
    }
  };

  return (
    <GenericModal
      isOpen={isOpen}
      onClose={close}
      title="Nova tarefa"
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
            name="status"
            render={({ field }) => (
              <Select
                label="Status"
                value={field.value}
                onChange={field.onChange}
                options={taskStatusOptions}
              />
            )}
          />
          <Controller
            control={control}
            name="dueDate"
            render={({ field }) => (
              <Input
                label="Prazo"
                type="date"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
        <div className="flex justify-end gap-3 pt-1">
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
            Criar
          </button>
        </div>
      </form>
    </GenericModal>
  );
};
