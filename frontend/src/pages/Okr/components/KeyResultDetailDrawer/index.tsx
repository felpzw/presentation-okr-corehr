import { Fragment, useState } from 'react';
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from '@headlessui/react';
import { Info as InfoIcon, X } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { SearchableSelect } from '@/components/SearchableSelect';
import { SearchableSelectOption } from '@/components/SearchableSelect/models';
import { OkrTaskStatus } from '../../models';
import { useOkrKeyResult } from '../../hooks/useOkrKeyResult';
import { SeriesMode } from '../../utils/series';
import {
  formatKeyResultFraction,
  formatMetricValue,
  relativeFromNow,
} from '../../utils/format';
import { getMetricTypeLabel } from '../../utils/enumOptions';
import { KeyResultChart } from '../KeyResultChart';
import { ConfidenceBadge } from '../ConfidenceBadge';
import { TaskBoard } from '../TaskBoard';
import { CheckinModal } from '../CheckinModal';
import { PartialTargetsModal } from '../PartialTargetsModal';
import { CreateTaskModal } from '../CreateTaskModal';

interface KeyResultDetailDrawerProps {
  objectiveId: string;
  keyResultId: string | null;
  onClose: () => void;
  onChanged?: () => void;
}

export const KeyResultDetailDrawer = ({
  objectiveId,
  keyResultId,
  onClose,
  onChanged,
}: KeyResultDetailDrawerProps) => {
  const [mode, setMode] = useState<SeriesMode>('accumulated');
  const [tab, setTab] = useState<'activities' | 'info'>('activities');

  const [checkinOpen, setCheckinOpen] = useState(false);
  const [targetsOpen, setTargetsOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);

  const isOpen = !!keyResultId;

  const {
    keyResult: kr,
    series,
    reload,
    searchParticipants,
    addParticipant,
    removeParticipant,
    moveTask,
  } = useOkrKeyResult(objectiveId, keyResultId);

  const handleChanged = () => {
    reload();
    onChanged?.();
  };

  const handleMoveTask = async (taskId: string, status: OkrTaskStatus) => {
    if (await moveTask(taskId, status)) onChanged?.();
  };

  const handleAddParticipant = async (
    option: SearchableSelectOption | null,
  ) => {
    if (await addParticipant(option)) onChanged?.();
  };

  const handleRemoveParticipant = async (idEmployee: string) => {
    if (await removeParticipant(idEmployee)) onChanged?.();
  };

  const formatValue = (value: number) =>
    kr ? formatMetricValue(value, kr.metricType) : String(value);

  const checkins = [...(kr?.checkins ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[1900]" onClose={onClose}>
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-40" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-y-0 right-0 flex max-w-full">
            <TransitionChild
              as={Fragment}
              enter="transform transition ease-in-out duration-300"
              enterFrom="translate-x-full"
              enterTo="translate-x-0"
              leave="transform transition ease-in-out duration-200"
              leaveFrom="translate-x-0"
              leaveTo="translate-x-full"
            >
              <DialogPanel className="flex w-screen max-w-4xl flex-col bg-gray-50 shadow-xl">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-stroke bg-white px-6 py-4">
                  <div className="min-w-0">
                    <h2 className="font-Poppins text-lg font-semibold text-black">
                      {kr?.title ?? 'Key result'}
                    </h2>
                    {kr && (
                      <p className="mt-0.5 text-sm text-gray-500">
                        {formatKeyResultFraction(kr)} ·{' '}
                        <span className="font-semibold text-primary">
                          {kr.progress.toFixed(0)}%
                        </span>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600"
                    aria-label="Fechar"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6">
                  <p className="mb-4 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-gray-600">
                    <InfoIcon size={14} className="mt-0.5 shrink-0 text-warning" />
                    Check-ins, metas parciais, participantes e tarefas ainda
                    não têm endpoint na API e ficam salvos apenas neste
                    navegador.
                  </p>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                    {/* Gráfico */}
                    <div className="rounded-xl border border-stroke bg-white p-5">
                      <div className="mb-4 flex items-center justify-end">
                        <div className="inline-flex rounded-full bg-gray-100 p-1">
                          {(
                            [
                              ['accumulated', 'Acumulado'],
                              ['partial', 'Parciais'],
                            ] as const
                          ).map(([key, label]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setMode(key)}
                              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                                mode === key
                                  ? 'bg-white text-primary shadow-sm'
                                  : 'text-gray-500'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <KeyResultChart
                        data={series}
                        variant={mode === 'partial' ? 'bar' : 'line'}
                        formatValue={formatValue}
                      />

                      <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <span className="inline-block h-0 w-4 border-t border-dashed border-gray-400" />
                          Planejado
                        </span>
                        <span className="flex items-center gap-1">
                          {mode === 'partial' ? (
                            <span className="inline-block h-3 w-3 rounded-sm bg-primary" />
                          ) : (
                            <span className="inline-block h-0.5 w-4 bg-secondary" />
                          )}
                          Realizado
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stroke pt-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          Perspectiva: <ConfidenceBadge confidence={kr?.confidence} />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setTargetsOpen(true)}
                            className="rounded-full border border-stroke px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                          >
                            Planejar metas parciais
                          </button>
                          <button
                            type="button"
                            onClick={() => setCheckinOpen(true)}
                            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:brightness-95"
                          >
                            Fazer check-in
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Atividades / Mais informações */}
                    <div className="rounded-xl border border-stroke bg-white p-5">
                      <div className="mb-4 flex items-center gap-4 border-b border-stroke">
                        {(
                          [
                            ['activities', 'Atividades'],
                            ['info', 'Mais informações'],
                          ] as const
                        ).map(([key, label]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setTab(key)}
                            className={`-mb-px border-b-2 pb-2 text-sm font-medium ${
                              tab === key
                                ? 'border-primary text-primary'
                                : 'border-transparent text-gray-500'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      {tab === 'activities' ? (
                        checkins.length === 0 ? (
                          <p className="py-6 text-center text-sm text-gray-400">
                            Nenhuma atividade ainda.
                          </p>
                        ) : (
                          <ul className="flex flex-col gap-4">
                            {checkins.map((c) => (
                              <li key={c.id} className="flex gap-3">
                                <Avatar
                                  name={c.author?.name}
                                  sizeClass="w-7 h-7"
                                  className="mt-0.5 shrink-0 text-[10px]"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-medium text-black">
                                      {formatValue(c.value)}
                                    </span>
                                    <ConfidenceBadge confidence={c.confidence} />
                                  </div>
                                  {c.comment && (
                                    <p className="mt-0.5 text-sm text-gray-600">
                                      {c.comment}
                                    </p>
                                  )}
                                  <span className="text-xs text-gray-400">
                                    {c.author?.name} · {relativeFromNow(c.createdAt)}
                                  </span>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )
                      ) : (
                        kr && (
                          <div>
                            <dl className="space-y-3 text-sm">
                              <Info label="Métrica" value={getMetricTypeLabel(kr.metricType)} />
                              <Info label="Unidade" value={kr.unit || '—'} />
                              <Info label="Peso" value={String(kr.weight)} />
                              <Info
                                label="Responsável"
                                value={kr.owner?.name || '—'}
                              />
                              <Info
                                label="Baseline"
                                value={formatValue(kr.startValue)}
                              />
                              <Info label="Meta" value={formatValue(kr.targetValue)} />
                            </dl>

                            <div className="mt-5 border-t border-stroke pt-4">
                              <h5 className="mb-2 text-sm font-semibold text-black">
                                Participantes
                              </h5>
                              <SearchableSelect
                                label=""
                                placeholder="Adicionar participante"
                                loadOptions={searchParticipants}
                                minSearchLength={0}
                                immediate
                                returnType="object"
                                size="small"
                                value={null}
                                noResultsText={(query) =>
                                  query
                                    ? `Nenhum participante do objetivo com "${query}"`
                                    : 'O objetivo ainda não tem participantes.'
                                }
                                onChange={(option) =>
                                  handleAddParticipant(
                                    option as SearchableSelectOption | null,
                                  )
                                }
                              />
                              <p className="mt-1 text-xs text-gray-400">
                                Somente participantes do objetivo podem ser
                                adicionados ao key result.
                              </p>
                              {(kr.participants ?? []).length === 0 ? (
                                <p className="mt-3 text-sm text-gray-400">
                                  Nenhum participante ainda.
                                </p>
                              ) : (
                                <ul className="mt-3 flex flex-col gap-2">
                                  {(kr.participants ?? []).map((p) => (
                                    <li
                                      key={p.idEmployee}
                                      className="flex items-center gap-2"
                                    >
                                      <Avatar
                                        name={p.name}
                                        src={p.avatarUrl}
                                        sizeClass="w-7 h-7"
                                        className="shrink-0 text-[10px]"
                                      />
                                      <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                                        {p.name}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleRemoveParticipant(p.idEmployee)
                                        }
                                        className="text-gray-400 hover:text-danger"
                                        aria-label={`Remover ${p.name}`}
                                      >
                                        <X size={14} />
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <div className="mt-6">
                    <TaskBoard
                      tasks={kr?.tasks ?? []}
                      onCreate={() => setTaskOpen(true)}
                      onMove={handleMoveTask}
                    />
                  </div>
                </div>

                {/* Modais aninhados */}
                <CheckinModal
                  objectiveId={objectiveId}
                  keyResult={checkinOpen ? kr : null}
                  onClose={() => setCheckinOpen(false)}
                  onSaved={handleChanged}
                />
                <PartialTargetsModal
                  isOpen={targetsOpen}
                  objectiveId={objectiveId}
                  keyResult={kr}
                  onClose={() => setTargetsOpen(false)}
                  onSaved={handleChanged}
                />
                {keyResultId && (
                  <CreateTaskModal
                    isOpen={taskOpen}
                    objectiveId={objectiveId}
                    keyResultId={keyResultId}
                    onClose={() => setTaskOpen(false)}
                    onSaved={handleChanged}
                  />
                )}
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

const Info = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3">
    <dt className="text-gray-400">{label}</dt>
    <dd className="font-medium text-black">{value}</dd>
  </div>
);
