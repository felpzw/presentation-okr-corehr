import {
  OkrCheckin,
  OkrCheckinFormData,
  OkrConfidence,
  OkrKeyResult,
  OkrKeyResultFormData,
  OkrObjectiveDetail,
  OkrOwner,
  OkrTask,
  OkrTaskFormData,
  OkrTaskStatus,
} from '../models';
import {
  calcKeyResultProgress,
  calcWeightedObjectiveProgress,
  deriveConfidence,
} from '../utils/progress';

/**
 * SIMULAÇÃO LOCAL das fases F2–F7 do backend de OKR.
 *
 * A leitura de objetivos já vem da API (F1), mas os endpoints de escrita de
 * key result, check-in, metas parciais, participantes de KR (F3/F4) e tarefas
 * (F6) ainda não existem. Para a tela continuar funcional, essas escritas são
 * guardadas em `localStorage` como uma CAMADA sobre os objetivos reais,
 * indexada pelo id do objetivo/key result da API, e aplicada em `apply()`
 * logo depois de cada leitura.
 *
 * Quando um objetivo é tocado pela simulação, progresso e confiança dele e
 * dos seus key results passam a ser recalculados aqui (`utils/progress`) —
 * hoje a API não escreve essas colunas (o motor de cálculo é a F4).
 *
 * Para plugar a API real: trocar o corpo do método correspondente por uma
 * chamada `okrService.*` e remover a entrada dele daqui. Quando todos
 * existirem, este arquivo e a chamada a `apply()` são apagados.
 *
 * Endpoints futuros (rota -> método):
 *   POST   /api/v1/okr/{objId}/key-results                         -> addKeyResult            (F3)
 *   POST   /api/v1/okr/{objId}/key-results/{krId}/participants     -> addKeyResultParticipant (F3)
 *   DELETE /api/v1/okr/{objId}/key-results/{krId}/participants/{idEmployee}
 *                                                                  -> removeKeyResultParticipant (F3)
 *   PUT    /api/v1/okr/{objId}/key-results/{krId}/partial-targets  -> savePartialTargets      (F3)
 *   POST   /api/v1/okr/{objId}/key-results/{krId}/checkins         -> createCheckin           (F4)
 *   POST   /api/v1/okr/{objId}/key-results/{krId}/tasks            -> createTask              (F6)
 *   PATCH  /api/v1/okr/{objId}/key-results/{krId}/tasks/{taskId}   -> updateTaskStatus        (F6)
 *   POST   /api/v1/okr/reminders/checkin                           -> remindCheckin           (F7)
 */

const STORAGE_KEY = 'okr-simulation-v1';

interface KeyResultSimulation {
  currentValue?: number;
  /** Perspectiva declarada no último check-in — vence a derivada do progresso. */
  confidence?: OkrConfidence;
  updatedAt?: string;
  checkins: OkrCheckin[];
  tasks: OkrTask[];
  partialTargets?: number[];
  addedParticipants: OkrOwner[];
  removedParticipantIds: string[];
}

interface ObjectiveSimulation {
  addedKeyResults: OkrKeyResult[];
  keyResults: Record<string, KeyResultSimulation>;
}

type SimulationStore = Record<string, ObjectiveSimulation>;

const load = (): SimulationStore => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object'
      ? (parsed as SimulationStore)
      : {};
  } catch {
    return {};
  }
};

let store: SimulationStore = load();

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage indisponível — mantém apenas em memória */
  }
};

const uuid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `okr-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

const now = () => new Date().toISOString();

const objectiveState = (objectiveId: string): ObjectiveSimulation => {
  store[objectiveId] ??= { addedKeyResults: [], keyResults: {} };
  return store[objectiveId];
};

const keyResultState = (
  objectiveId: string,
  keyResultId: string,
): KeyResultSimulation => {
  const objective = objectiveState(objectiveId);
  objective.keyResults[keyResultId] ??= {
    checkins: [],
    tasks: [],
    addedParticipants: [],
    removedParticipantIds: [],
  };
  return objective.keyResults[keyResultId];
};

const mergeKeyResult = (
  keyResult: OkrKeyResult,
  simulation?: KeyResultSimulation,
): OkrKeyResult => {
  if (!simulation) return keyResult;

  const currentValue = simulation.currentValue ?? keyResult.currentValue;
  const progress = calcKeyResultProgress({ ...keyResult, currentValue });

  const removed = new Set(simulation.removedParticipantIds);
  const base = (keyResult.participants ?? []).filter(
    (p) => !removed.has(p.idEmployee),
  );
  const added = simulation.addedParticipants.filter(
    (p) => !base.some((b) => b.idEmployee === p.idEmployee),
  );

  return {
    ...keyResult,
    currentValue,
    progress,
    confidence:
      simulation.confidence ??
      keyResult.confidence ??
      deriveConfidence(progress),
    updatedAt: simulation.updatedAt ?? keyResult.updatedAt,
    checkins: [...(keyResult.checkins ?? []), ...simulation.checkins],
    tasks: [...(keyResult.tasks ?? []), ...simulation.tasks],
    partialTargets: simulation.partialTargets ?? keyResult.partialTargets,
    participants: [...base, ...added],
  };
};

export const okrSimulationService = {
  /** Aplica a camada simulada sobre um objetivo lido da API. */
  apply: (objective: OkrObjectiveDetail): OkrObjectiveDetail => {
    const simulation = store[objective.id];
    if (!simulation) return objective;

    const keyResults = [
      ...objective.keyResults,
      ...simulation.addedKeyResults,
    ].map((kr) => mergeKeyResult(kr, simulation.keyResults[kr.id]));

    const progress = calcWeightedObjectiveProgress(keyResults);

    return {
      ...objective,
      keyResults,
      progress,
      confidence:
        objective.status === 'Draft' ? undefined : deriveConfidence(progress),
    };
  },

  /** F3: adiciona um key result a um objetivo existente. */
  addKeyResult: async (
    objectiveId: string,
    data: OkrKeyResultFormData,
    owner: OkrOwner,
  ): Promise<OkrKeyResult> => {
    const values = {
      metricType: data.metricType,
      startValue: Number(data.startValue) || 0,
      targetValue: Number(data.targetValue) || 0,
      currentValue: Number(data.currentValue) || 0,
    };
    const progress = calcKeyResultProgress(values);

    const keyResult: OkrKeyResult = {
      id: uuid(),
      title: data.title,
      ...values,
      unit: data.unit || undefined,
      weight: Number(data.weight) || 0,
      progress,
      status: 'Active',
      confidence: deriveConfidence(progress),
      owner,
      participants: [],
      updatedAt: now(),
    };

    objectiveState(objectiveId).addedKeyResults.push(keyResult);
    persist();
    return keyResult;
  },

  /**
   * F3: adiciona um participante ao key result. REGRA: o participante precisa
   * ser participante do OBJETIVO — quem chama já filtra os candidatos.
   */
  addKeyResultParticipant: async (
    objectiveId: string,
    keyResultId: string,
    participant: OkrOwner,
  ): Promise<void> => {
    const state = keyResultState(objectiveId, keyResultId);
    state.removedParticipantIds = state.removedParticipantIds.filter(
      (id) => id !== participant.idEmployee,
    );
    if (
      !state.addedParticipants.some(
        (p) => p.idEmployee === participant.idEmployee,
      )
    ) {
      state.addedParticipants.push(participant);
    }
    persist();
  },

  /** F3: remove um participante do key result. */
  removeKeyResultParticipant: async (
    objectiveId: string,
    keyResultId: string,
    idEmployee: string,
  ): Promise<void> => {
    const state = keyResultState(objectiveId, keyResultId);
    state.addedParticipants = state.addedParticipants.filter(
      (p) => p.idEmployee !== idEmployee,
    );
    if (!state.removedParticipantIds.includes(idEmployee)) {
      state.removedParticipantIds.push(idEmployee);
    }
    persist();
  },

  /** F3: 12 metas mensais acumuladas — alimentam a linha "Planejado". */
  savePartialTargets: async (
    objectiveId: string,
    keyResultId: string,
    partialTargets: number[],
  ): Promise<void> => {
    keyResultState(objectiveId, keyResultId).partialTargets = partialTargets;
    persist();
  },

  /**
   * F4: registra o check-in, atualiza o valor atual e faz a perspectiva
   * declarada vencer a derivada do progresso.
   */
  createCheckin: async (
    objectiveId: string,
    keyResultId: string,
    data: OkrCheckinFormData,
    author: OkrOwner,
  ): Promise<OkrCheckin> => {
    const value = Number(data.value) || 0;
    const checkin: OkrCheckin = {
      id: uuid(),
      idKeyResult: keyResultId,
      value,
      confidence: data.confidence,
      comment: data.comment || undefined,
      author,
      createdAt: now(),
    };

    const state = keyResultState(objectiveId, keyResultId);
    state.checkins.push(checkin);
    state.currentValue = value;
    state.confidence = data.confidence;
    state.updatedAt = checkin.createdAt;
    persist();
    return checkin;
  },

  /** F6: cria uma tarefa vinculada ao key result. */
  createTask: async (
    objectiveId: string,
    keyResultId: string,
    data: OkrTaskFormData,
    assignee: OkrOwner,
  ): Promise<OkrTask> => {
    const task: OkrTask = {
      id: uuid(),
      idKeyResult: keyResultId,
      title: data.title,
      status: data.status,
      assignee,
      dueDate: data.dueDate,
    };

    keyResultState(objectiveId, keyResultId).tasks.push(task);
    persist();
    return task;
  },

  /** F6: move a tarefa no kanban. */
  updateTaskStatus: async (
    objectiveId: string,
    keyResultId: string,
    taskId: string,
    status: OkrTaskStatus,
  ): Promise<void> => {
    const state = keyResultState(objectiveId, keyResultId);
    state.tasks = state.tasks.map((task) =>
      task.id === taskId ? { ...task, status } : task,
    );
    persist();
  },

  /** F7: "cobrar" check-in de um liderado. Na simulação apenas confirma o envio. */
  remindCheckin: async (_idEmployee: string): Promise<void> => {},
};
