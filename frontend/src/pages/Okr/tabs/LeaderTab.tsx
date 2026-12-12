import { AlertTriangle, Sparkles, UserRound } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { CircularProgress } from '@/components/CircularProgress';
import toastMessages from '@/components/ToastMessages';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { OkrLeaderMember } from '../models';
import { okrSimulationService } from '../services';
import { useOkrLeaderDashboard } from '../hooks/useOkrLeaderDashboard';
import { relativeFromNow } from '../utils/format';
import { progressColorClass } from '../utils/progress';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { ProgressBar } from '../components/ProgressBar';

interface LeaderTabProps {
  cycle: string;
  refreshKey: number;
  /** Abre os OKRs do liderado (aba Colaboradores com o membro selecionado). */
  onViewMember: (memberId: string) => void;
}

const SummaryCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-xl border border-stroke bg-white p-5 shadow-default">
    <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
      {title}
    </span>
    <div className="mt-3">{children}</div>
  </div>
);

const MemberRow = ({
  member,
  onView,
  onRemind,
}: {
  member: OkrLeaderMember;
  onView: (id: string) => void;
  onRemind: (member: OkrLeaderMember) => void;
}) => (
  <div className="flex flex-wrap items-center gap-4 border-t border-stroke py-4 first:border-t-0">
    <div className="flex min-w-0 flex-1 basis-52 items-center gap-3">
      <Avatar
        name={member.name}
        src={member.avatarUrl}
        sizeClass="w-9 h-9"
        className="shrink-0 text-xs"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-black">
          {member.name}
        </p>
        <p className="truncate text-xs text-gray-400">
          {member.role ? `${member.role} · ` : ''}
          {member.objectivesCount} objetivo(s)
        </p>
      </div>
    </div>

    <div className="flex w-44 shrink-0 items-center gap-2">
      <ProgressBar value={member.progress} hideLabel />
      <span
        className={`w-12 shrink-0 text-right text-sm font-semibold ${progressColorClass(
          member.progress,
        )}`}
      >
        {member.progress.toFixed(0)}%
      </span>
    </div>

    <div className="w-28 shrink-0">
      {member.confidence ? (
        <ConfidenceBadge confidence={member.confidence} />
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">
          <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
          Não iniciado
        </span>
      )}
    </div>

    <div className="w-24 shrink-0 text-xs">
      {member.checkinUpToDate && member.lastCheckinAt ? (
        <span className="font-medium text-success">
          {relativeFromNow(member.lastCheckinAt)}
        </span>
      ) : (
        <span className="font-medium text-warning">Pendente</span>
      )}
    </div>

    {member.checkinUpToDate ? (
      <button
        type="button"
        onClick={() => onView(member.id)}
        className="rounded-full border border-stroke px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
      >
        Ver
      </button>
    ) : (
      <button
        type="button"
        onClick={() => onRemind(member)}
        className="rounded-full border border-primary px-4 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary-100"
      >
        Cobrar
      </button>
    )}
  </div>
);

export const LeaderTab = ({ cycle, refreshKey, onViewMember }: LeaderTabProps) => {
  const { dashboard, loading } = useOkrLeaderDashboard(cycle, refreshKey);
  const handleApiError = useApiErrorHandler();

  if (loading) {
    return (
      <p className="py-16 text-center text-sm text-gray-400">
        Carregando painel do líder...
      </p>
    );
  }

  if (!dashboard) {
    return (
      <p className="py-16 text-center text-sm text-gray-400">
        Não foi possível carregar o painel do líder.
      </p>
    );
  }

  const { confidenceSummary } = dashboard;
  const checkinsPercent = dashboard.checkinsTotal
    ? Math.round((dashboard.checkinsUpToDate / dashboard.checkinsTotal) * 100)
    : 0;

  const handleRemind = async (member: OkrLeaderMember) => {
    try {
      await okrSimulationService.remindCheckin(member.id);
      toastMessages.success(
        `Lembrete de check-in enviado para ${member.name}!`,
      );
    } catch (error) {
      handleApiError(error, 'Erro ao enviar o lembrete de check-in.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary">
          <Sparkles size={20} />
        </span>
        <div>
          <h2 className="font-Poppins text-xl font-semibold text-black">
            Painel do Líder
          </h2>
          <p className="text-sm text-gray-500">
            Acompanhe seu time em um só lugar
          </p>
        </div>
      </div>

      {/* Cards resumo */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard title="Progresso do time">
          <div className="flex items-center gap-3">
            <CircularProgress
              value={dashboard.teamProgress}
              size={56}
              strokeWidth={6}
              barColor={progressColorClass(dashboard.teamProgress)}
            />
            <span className="text-sm text-gray-500">
              {dashboard.teamObjectivesCount} objetivo(s) de time
            </span>
          </div>
        </SummaryCard>

        <SummaryCard title="Perspectiva">
          <div className="flex flex-col gap-2">
            <ConfidenceBadge confidence={dashboard.overallConfidence} />
            <span className="text-xs text-gray-500">
              {confidenceSummary.onTrack} no prazo ·{' '}
              {confidenceSummary.atRisk} em risco ·{' '}
              {confidenceSummary.behind} atrasado(s)
            </span>
          </div>
        </SummaryCard>

        <SummaryCard title="Check-ins do período">
          <div className="flex items-end gap-2">
            <span
              className={`font-Poppins text-3xl font-semibold ${progressColorClass(
                checkinsPercent,
              )}`}
            >
              {checkinsPercent}%
            </span>
            <span className="pb-1 text-sm text-gray-500">
              {dashboard.checkinsUpToDate}/{dashboard.checkinsTotal} em dia
            </span>
          </div>
        </SummaryCard>
      </div>

      {/* Pontos de atenção */}
      <div className="rounded-xl border border-stroke bg-white p-6 shadow-default">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning/10 text-warning">
            <AlertTriangle size={18} />
          </span>
          <h3 className="font-Poppins text-lg font-semibold text-black">
            Pontos de atenção
          </h3>
        </div>

        <div className="mt-4">
          {dashboard.attentionPoints.length === 0 ? (
            <p className="py-4 text-sm text-gray-400">
              Nenhum ponto de atenção neste ciclo. Bom trabalho!
            </p>
          ) : (
            dashboard.attentionPoints.map((point) => (
              <div
                key={point.objectiveId}
                className="flex flex-wrap items-center gap-3 border-t border-stroke py-3 first:border-t-0"
              >
                <ConfidenceBadge confidence={point.confidence} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-black">
                    {point.title}
                  </p>
                  {point.subtitle && (
                    <p className="truncate text-xs text-gray-400">
                      {point.subtitle}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Membros do time */}
      <div className="rounded-xl border border-stroke bg-white p-6 shadow-default">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-primary">
            <UserRound size={18} />
          </span>
          <div>
            <h3 className="font-Poppins text-lg font-semibold text-black">
              Membros do time
            </h3>
            <p className="text-xs text-gray-400">
              progresso, perspectiva e status de check-in
            </p>
          </div>
        </div>

        <div className="mt-4">
          {dashboard.members.length === 0 ? (
            <p className="py-4 text-sm text-gray-400">
              Nenhum liderado com OKRs neste ciclo.
            </p>
          ) : (
            dashboard.members.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                onView={onViewMember}
                onRemind={handleRemind}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
