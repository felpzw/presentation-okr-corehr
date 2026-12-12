import { Plus } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { OkrTask, OkrTaskStatus } from '../../models';

interface TaskBoardProps {
  tasks: OkrTask[];
  onCreate: () => void;
  onMove: (taskId: string, status: OkrTaskStatus) => void;
}

const columns: { status: OkrTaskStatus; label: string }[] = [
  { status: 'Todo', label: 'A fazer' },
  { status: 'Doing', label: 'Em progresso' },
  { status: 'Done', label: 'Concluída' },
];

const nextStatus: Record<OkrTaskStatus, OkrTaskStatus | null> = {
  Todo: 'Doing',
  Doing: 'Done',
  Done: null,
};

const prevStatus: Record<OkrTaskStatus, OkrTaskStatus | null> = {
  Todo: null,
  Doing: 'Todo',
  Done: 'Doing',
};

const formatDue = (iso?: string): string | null => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
};

export const TaskBoard = ({ tasks, onCreate, onMove }: TaskBoardProps) => (
  <div className="rounded-xl border border-stroke bg-white p-5">
    <div className="mb-4 flex items-center justify-between">
      <h3 className="font-Poppins text-lg font-semibold text-black">Tarefas</h3>
      <button
        type="button"
        onClick={onCreate}
        className="flex items-center gap-1 rounded-full border border-stroke px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
      >
        <Plus size={14} /> Criar tarefa
      </button>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {columns.map((column) => {
        const items = tasks.filter((t) => t.status === column.status);
        return (
          <div key={column.status} className="rounded-xl bg-gray-50 p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">
                {column.label}
              </span>
              <span className="rounded-full bg-white px-2 text-xs text-gray-500">
                {items.length}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {items.map((task) => {
                const prev = prevStatus[task.status];
                const next = nextStatus[task.status];
                const due = formatDue(task.dueDate);
                return (
                  <div
                    key={task.id}
                    className="rounded-lg border border-stroke bg-white p-3"
                  >
                    <p className="text-sm font-medium text-black">
                      {task.title}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar
                          name={task.assignee?.name}
                          sizeClass="w-6 h-6"
                          className="text-[10px]"
                        />
                        {due && (
                          <span className="text-xs font-medium text-warning">
                            prazo {due}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {prev && (
                          <button
                            type="button"
                            onClick={() => onMove(task.id, prev)}
                            className="rounded px-1 text-gray-400 hover:text-gray-700"
                            title="Mover para a esquerda"
                          >
                            ‹
                          </button>
                        )}
                        {next && (
                          <button
                            type="button"
                            onClick={() => onMove(task.id, next)}
                            className="rounded px-1 text-gray-400 hover:text-gray-700"
                            title="Mover para a direita"
                          >
                            ›
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {items.length === 0 && (
                <p className="px-1 py-2 text-xs text-gray-400">Vazio</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
