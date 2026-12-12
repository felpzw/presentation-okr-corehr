/**
 * Modelos do módulo de OKR (visão da tela).
 * Enums trafegam como STRING (contrato do backend — JsonStringEnumConverter global).
 * A conversão a partir dos DTOs da API fica em `./mappers.ts`.
 */
export type OkrStatus = 'Draft' | 'Active' | 'Completed' | 'Cancelled';
export type OkrConfidence = 'OnTrack' | 'AtRisk' | 'Behind';
export type OkrPeriodType = 'Quarter' | 'Semester' | 'Year' | 'Custom';
export type OkrMetricType =
  | 'Number'
  | 'Percentage'
  | 'Currency'
  | 'Hours'
  | 'Binary';

/** Tipo do card: Objetivo (resultado) ou Projeto (esforço). */
export type OkrType = 'Objective' | 'Project';

/** Nível do objetivo: Indivíduo, Time ou Empresa. */
export type OkrLevel = 'Individual' | 'Team' | 'Company';

export interface OkrOwner {
  idEmployee: string;
  name: string;
  avatarUrl?: string;
  /** Cargo/função (exibido no Painel do Líder). */
  role?: string;
}

/** Status do ciclo de metas. Hoje todo ciclo nasce `Open`. */
export type OkrCycleStatus = 'Open' | 'Closed';

/**
 * Ciclo de metas (entidade no backend). O rótulo usado em toda a tela — e no
 * filtro `cycle` da listagem de objetivos — é o campo `name`.
 */
export interface OkrCycle {
  id: string;
  code: number;
  name: string;
  startDate: string;
  endDate: string;
  status: OkrCycleStatus;
}

/** Formulário de novo ciclo — datas no formato `yyyy-MM-dd` do input. */
export interface OkrCycleFormData {
  name: string;
  startDate: string;
  endDate: string;
}

export interface OkrTeam {
  id: string;
  name: string;
}

export interface OkrCompany {
  id: string;
  name: string;
  internalType: string;
}

export type OkrTaskStatus = 'Todo' | 'Doing' | 'Done';

export interface OkrTask {
  id: string;
  idKeyResult: string;
  title: string;
  status: OkrTaskStatus;
  assignee?: OkrOwner;
  dueDate?: string;
}

export interface OkrCheckin {
  id: string;
  idKeyResult: string;
  value: number;
  confidence: OkrConfidence;
  comment?: string;
  author?: OkrOwner;
  createdAt: string;
}

export interface OkrKeyResult {
  id: string;
  /** Int sequencial vindo da API — critério de ordenação dos key results. */
  code?: number;
  title: string;
  metricType: OkrMetricType;
  startValue: number;
  targetValue: number;
  currentValue: number;
  unit?: string;
  weight: number;
  progress: number;
  status: OkrStatus;
  confidence?: OkrConfidence;
  perspective?: string;
  owner?: OkrOwner;
  /** Participantes (colaboradores envolvidos além do responsável). */
  participants?: OkrOwner[];
  updatedAt: string;
  partialTargets?: number[];
  checkins?: OkrCheckin[];
  tasks?: OkrTask[];
}

export interface OkrCheckinFormData {
  value: number;
  confidence: OkrConfidence;
  comment: string;
}

export interface OkrTaskFormData {
  title: string;
  status: OkrTaskStatus;
  dueDate?: string;
}

export interface OkrSeriesPoint {
  month: string;
  planned: number | null;
  realized: number | null;
}

/**
 * Referência ao OKR superior vinculado (alinhamento).
 * Indivíduo pode se vincular a Time/Empresa; Time pode se vincular a Empresa.
 */
export interface OkrParentRef {
  id: string;
  title: string;
  level: OkrLevel;
}

interface OkrObjectiveBase {
  id: string;
  code: number;
  title: string;
  description?: string;
  type: OkrType;
  level: OkrLevel;
  status: OkrStatus;
  progress: number;
  weight: number;
  confidence?: OkrConfidence;
  periodType: OkrPeriodType;
  startDate: string;
  endDate: string;
  owner?: OkrOwner;
  team?: OkrTeam;
  company?: OkrCompany;
  parent?: OkrParentRef;
  /**
   * Participantes do objetivo. Também são o universo de quem pode ser
   * participante dos key results deste objetivo.
   */
  participants?: OkrOwner[];
  cycle: string;
  inactive: boolean;
}

/** Objetivo completo com key results. */
export interface OkrObjectiveDetail extends OkrObjectiveBase {
  keyResults: OkrKeyResult[];
}

/** Entidade dos painéis laterais (colaborador / time / liderado). */
export interface OkrEntitySummary {
  id: string;
  name: string;
  avatarUrl?: string;
  subtitle?: string;
  progress: number;
  objectivesCount: number;
}

/** Agrupamento do painel lateral das abas de board. */
export type OkrBoardGroupBy = 'owner' | 'team' | 'company';

/**
 * Filtros da board — os nomes seguem a query string da API
 * (`idEmployeeOwner` / `idCompanyArea` / `idCompany`).
 */
export interface OkrBoardFilter {
  /** Nome do ciclo. Obrigatório na API — sem ele a listagem responde 400. */
  cycle: string;
  level?: OkrLevel;
  idEmployeeOwner?: string;
  /** O "time" do front é uma CompanyArea no backend. */
  idCompanyArea?: string;
  idCompany?: string;
}

/* ───────────────────────── Formulários (key result) ───────────────────────── */

export interface OkrKeyResultFormData {
  id?: string;
  title: string;
  metricType: OkrMetricType;
  startValue: number;
  targetValue: number;
  currentValue: number;
  unit: string;
  weight: number;
}

/* ───────────────────────── Painel do Líder ───────────────────────── */

/** Linha de "Membros do time" no Painel do Líder. */
export interface OkrLeaderMember {
  id: string;
  name: string;
  avatarUrl?: string;
  role?: string;
  objectivesCount: number;
  progress: number;
  confidence?: OkrConfidence;
  /** Data do último check-in do membro no ciclo (se houver). */
  lastCheckinAt?: string;
  /** Check-in em dia no período (para o card "Check-ins do período"). */
  checkinUpToDate: boolean;
}

/** Item de "Pontos de atenção" (objetivos fora do caminho). */
export interface OkrLeaderAttentionPoint {
  objectiveId: string;
  title: string;
  subtitle?: string;
  confidence: OkrConfidence;
}

/** Agregado do Painel do Líder (visão do time do usuário logado). */
export interface OkrLeaderDashboard {
  teamProgress: number;
  teamObjectivesCount: number;
  confidenceSummary: { onTrack: number; atRisk: number; behind: number };
  /** Pior perspectiva presente entre os objetivos do ciclo. */
  overallConfidence?: OkrConfidence;
  checkinsUpToDate: number;
  checkinsTotal: number;
  attentionPoints: OkrLeaderAttentionPoint[];
  members: OkrLeaderMember[];
}
