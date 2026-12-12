import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import GenericModal from '@/components/Modal';
import CustomButton from '@/components/CustomButton';
import { Input } from '@/components/Input';
import toastMessages from '@/components/ToastMessages';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { okrCycleService } from '../../services';
import { NewCycleFormData, NewCycleModalProps } from './models';
import { buildNewCycleSchema } from './schemas';

const defaultValues: NewCycleFormData = {
  name: '',
  startDate: '',
  endDate: '',
};

/**
 * Cria um novo ciclo de metas. Nome e período são obrigatórios na API. O
 * ciclo nasce `Open` e sem objetivos, então ao ser selecionado as telas
 * ficam limpas para o novo planejamento.
 */
export const NewCycleModal = ({
  isOpen,
  cycles,
  onClose,
  onCreated,
}: NewCycleModalProps) => {
  const handleApiError = useApiErrorHandler();

  const validationSchema = useMemo(
    () => buildNewCycleSchema(cycles.map((cycle) => cycle.name)),
    [cycles],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<NewCycleFormData>({
    defaultValues,
    resolver: yupResolver(validationSchema),
  });

  useEffect(() => {
    if (isOpen) reset(defaultValues);
  }, [isOpen, reset]);

  const handleClose = () => {
    reset(defaultValues);
    onClose();
  };

  const onSubmit = async (data: NewCycleFormData) => {
    try {
      const created = await okrCycleService.create(data);
      toastMessages.success(`Ciclo de metas "${created.name}" criado!`);
      onCreated(created);
      handleClose();
    } catch (error) {
      handleApiError(error, 'Erro ao criar o ciclo de metas.');
    }
  };

  return (
    <GenericModal
      isOpen={isOpen}
      onClose={handleClose}
      title="Novo ciclo de metas"
      className="max-w-md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <p className="text-sm text-gray-500">
          O novo ciclo começa sem objetivos — as telas ficam limpas para o
          próximo planejamento. Os ciclos anteriores continuam disponíveis no
          seletor.
        </p>

        <Controller
          name="name"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <Input
              label="Nome do ciclo *"
              type="text"
              placeholder="Por ex: 2027 ou 2026 Q3"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={error?.message}
            />
          )}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            name="startDate"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <Input
                label="Início *"
                type="date"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={error?.message}
              />
            )}
          />
          <Controller
            name="endDate"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <Input
                label="Término *"
                type="date"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={error?.message}
              />
            )}
          />
        </div>

        <div className="mt-2 flex w-full flex-row justify-end gap-4">
          <CustomButton
            variant="secondary"
            label="Cancelar"
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
          />
          <CustomButton
            variant="primary"
            label={isSubmitting ? 'Criando...' : 'Criar ciclo'}
            type="submit"
            disabled={isSubmitting}
          />
        </div>
      </form>
    </GenericModal>
  );
};
