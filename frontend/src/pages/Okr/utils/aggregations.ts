import {
  OkrBoardGroupBy,
  OkrConfidence,
  OkrEntitySummary,
  OkrLeaderDashboard,
  OkrLeaderMember,
  OkrObjectiveDetail,
} from '../models';
import { getCompanyCategoryLabel } from './enumOptions';
import { deriveConfidence } from './progress';

/**
 * Agregações derivadas NO CLIENTE a partir da listagem real de objetivos.
 *
 * Enquanto a F5 (`GET /api/v1/okr/summary` e `GET /api/v1/okr/leader-dashboard`)
 * não existe, os painéis laterais e o Painel do Líder são calculados aqui —
 * assim os ids usados nos filtros são os mesmos que a API entende.
 */

const average = (values: number[]): number =>
  values.length
    ? Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 100) /
      100
    : 0;

type EntityRef = Omit<OkrEntitySummary, 'progress' | 'objectivesCount'>;

const entityOf = (
  objective: OkrObjectiveDetail,
  groupBy: OkrBoardGroupBy,
): EntityRef | undefined => {
  switch (groupBy) {
    case 'owner':
      return objective.owner
        ? {
            id: objective.owner.idEmployee,
            name: objective.owner.name,
            avatarUrl: objective.owner.avatarUrl,
            subtitle: objective.owner.role,
          }
        : undefined;
    case 'team':
      return objective.team
        ? { id: objective.team.id, name: objective.team.name }
        : undefined;
    case 'company':
      return objective.company
        ? {
            id: objective.company.id,
            name: objective.company.name,
            subtitle: getCompanyCategoryLabel(objective.company.internalType),
          }
        : undefined;
  }
};

/** Progresso agregado por dono / time / empresa (painel lateral das abas). */
export const summarizeObjectives = (
  objectives: OkrObjectiveDetail[],
  groupBy: OkrBoardGroupBy,
): OkrEntitySummary[] => {
  const groups = new Map<string, { entity: EntityRef; progresses: number[] }>();

  objectives.forEach((objective) => {
    const entity = entityOf(objective, groupBy);
    if (!entity) return;

    const group = groups.get(entity.id) ?? { entity, progresses: [] };
    group.progresses.push(objective.progress);
    groups.set(entity.id, group);
  });

  return Array.from(groups.values())
    .map(({ entity, progresses }) => ({
      ...entity,
      progress: average(progresses),
      objectivesCount: progresses.length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
};

const UP_TO_DATE_DAYS = 7;

/**
 * Painel do Líder: progresso dos objetivos de Time, resumo de perspectiva,
 * check-ins em dia no período, pontos de atenção e a lista de liderados.
 *
 * Duas limitações até a F5/F4: os membros são os donos de OKR do ciclo (e não
 * a hierarquia real do líder), e os check-ins ainda não vêm da API — logo
 * "check-ins do período" só reflete os check-ins simulados localmente.
 */
export const buildLeaderDashboard = (
  objectives: OkrObjectiveDetail[],
  currentEmployeeId: string,
): OkrLeaderDashboard => {
  const teamObjectives = objectives.filter((o) => o.level === 'Team');

  const confidenceSummary = { onTrack: 0, atRisk: 0, behind: 0 };
  objectives.forEach((o) => {
    if (o.confidence === 'OnTrack') confidenceSummary.onTrack += 1;
    if (o.confidence === 'AtRisk') confidenceSummary.atRisk += 1;
    if (o.confidence === 'Behind') confidenceSummary.behind += 1;
  });

  const overallConfidence: OkrConfidence | undefined = confidenceSummary.behind
    ? 'Behind'
    : confidenceSummary.atRisk
      ? 'AtRisk'
      : confidenceSummary.onTrack
        ? 'OnTrack'
        : undefined;

  const attentionPoints = objectives
    .filter((o) => o.confidence === 'AtRisk' || o.confidence === 'Behind')
    // "Atrasado" (Behind) primeiro, depois "Em risco".
    .sort(
      (a, b) =>
        Number(b.confidence === 'Behind') - Number(a.confidence === 'Behind'),
    )
    .map((o) => ({
      objectiveId: o.id,
      title: o.title,
      subtitle: o.description,
      confidence: o.confidence!,
    }));

  const byMember = new Map<string, OkrObjectiveDetail[]>();
  objectives
    .filter((o) => o.owner && o.owner.idEmployee !== currentEmployeeId)
    .forEach((o) => {
      const key = o.owner!.idEmployee;
      byMember.set(key, [...(byMember.get(key) ?? []), o]);
    });

  const members: OkrLeaderMember[] = Array.from(byMember.entries())
    .map(([id, memberObjectives]) => {
      const owner = memberObjectives[0].owner!;
      const progress = average(memberObjectives.map((o) => o.progress));

      const lastCheckinAt = memberObjectives
        .flatMap((o) => o.keyResults.flatMap((kr) => kr.checkins ?? []))
        .map((c) => c.createdAt)
        .sort()
        .pop();

      const checkinUpToDate =
        !!lastCheckinAt &&
        Date.now() - new Date(lastCheckinAt).getTime() <=
          UP_TO_DATE_DAYS * 24 * 60 * 60 * 1000;

      return {
        id,
        name: owner.name,
        avatarUrl: owner.avatarUrl,
        role: owner.role,
        objectivesCount: memberObjectives.length,
        progress,
        confidence: progress > 0 ? deriveConfidence(progress) : undefined,
        lastCheckinAt,
        checkinUpToDate,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  return {
    teamProgress: average(teamObjectives.map((o) => o.progress)),
    teamObjectivesCount: teamObjectives.length,
    confidenceSummary,
    overallConfidence,
    checkinsUpToDate: members.filter((m) => m.checkinUpToDate).length,
    checkinsTotal: members.length,
    attentionPoints,
    members,
  };
};
