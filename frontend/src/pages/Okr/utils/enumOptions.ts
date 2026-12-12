import { OptionBase } from '@/models/selectBase';
import { internalTypeOptions } from '@/pages/CompanyType/utils/internalTypeOptions';

/**
 * Opções de enums do OKR. O `value` é o valor enviado/recebido da API (string),
 * e o `label` é o texto exibido em pt-BR.
 */
export const statusOptions: OptionBase[] = [
  { value: 'Draft', label: 'Rascunho' },
  { value: 'Active', label: 'Ativo' },
  { value: 'Completed', label: 'Concluído' },
  { value: 'Cancelled', label: 'Cancelado' },
];

export const periodTypeOptions: OptionBase[] = [
  { value: 'Quarter', label: 'Trimestre' },
  { value: 'Semester', label: 'Semestre' },
  { value: 'Year', label: 'Ano' },
  { value: 'Custom', label: 'Personalizado' },
];

export const metricTypeOptions: OptionBase[] = [
  { value: 'Number', label: 'Número' },
  { value: 'Percentage', label: 'Percentual' },
  { value: 'Currency', label: 'Moeda' },
  { value: 'Hours', label: 'Horas' },
  { value: 'Binary', label: 'Binário (sim/não)' },
];

export const confidenceOptions: OptionBase[] = [
  { value: 'OnTrack', label: 'No prazo' },
  { value: 'AtRisk', label: 'Em risco' },
  { value: 'Behind', label: 'Atrasado' },
];

export const typeOptions: OptionBase[] = [
  { value: 'Objective', label: 'Objetivo (resultado)' },
  { value: 'Project', label: 'Projeto (esforço)' },
];

export const levelOptions: OptionBase[] = [
  { value: 'Individual', label: 'Indivíduo' },
  { value: 'Team', label: 'Time' },
  { value: 'Company', label: 'Empresa' },
];

export const taskStatusOptions: OptionBase[] = [
  { value: 'Todo', label: 'A fazer' },
  { value: 'Doing', label: 'Em progresso' },
  { value: 'Done', label: 'Concluída' },
];

const getLabel = (options: OptionBase[], value?: string) =>
  options.find((option) => option.value === value)?.label ?? value ?? '';

export const getStatusLabel = (value?: string) => getLabel(statusOptions, value);
export const getPeriodTypeLabel = (value?: string) =>
  getLabel(periodTypeOptions, value);
export const getMetricTypeLabel = (value?: string) =>
  getLabel(metricTypeOptions, value);
export const getConfidenceLabel = (value?: string) =>
  getLabel(confidenceOptions, value);
export const getTypeLabel = (value?: string) => getLabel(typeOptions, value);
export const getLevelLabel = (value?: string) => getLabel(levelOptions, value);

/** Rótulo da categoria de empresa, reutilizando os tipos de estrutura do projeto. */
export const getCompanyCategoryLabel = (internalType?: string) =>
  internalTypeOptions.find((option) => option.displayName === internalType)
    ?.label ?? internalType ?? '';
