import * as yup from 'yup';

/**
 * Espelha as regras do POST /Okr/cycles: nome obrigatório e único por
 * contratante (colisão case-insensitive no SQL Server) e período com
 * fim >= início. Datas no formato `yyyy-MM-dd`, comparáveis como texto.
 */
export const buildNewCycleSchema = (existingNames: string[]) => {
  const taken = new Set(existingNames.map((name) => name.trim().toLowerCase()));

  return yup.object().shape({
    name: yup
      .string()
      .trim()
      .required('Informe o nome do ciclo')
      .test(
        'unique',
        'Já existe um ciclo de metas com este nome',
        (value) => !value || !taken.has(value.toLowerCase()),
      ),
    startDate: yup.string().required('Informe a data inicial'),
    endDate: yup
      .string()
      .required('Informe a data final')
      .test(
        'period',
        'A data final deve ser maior ou igual à data inicial',
        function (value) {
          const { startDate } = this.parent as { startDate?: string };
          return !startDate || !value || value >= startDate;
        },
      ),
  });
};
