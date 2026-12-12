import { ChevronDown, Plus } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { OkrCycle } from '../../models';
import { formatPeriod } from '../../utils/format';

interface CycleSelectorProps {
  /** Nome do ciclo selecionado — é ele que filtra os objetivos na API. */
  cycle: string;
  cycles: OkrCycle[];
  onChange: (cycle: string) => void;
  /** Abre a criação de um novo ciclo (omitido para quem não tem permissão). */
  onCreate?: () => void;
}

export const CycleSelector = ({
  cycle,
  cycles,
  onChange,
  onCreate,
}: CycleSelectorProps) => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <button
        type="button"
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-gray-50"
      >
        Ciclo de Metas | {cycle || '—'}
        <ChevronDown size={16} />
      </button>
    </DropdownMenu.Trigger>

    <DropdownMenu.Content
      align="end"
      sideOffset={4}
      className="z-[2000] min-w-[240px] rounded-lg border border-stroke bg-white py-1 shadow-lg"
    >
      {cycles.length === 0 && (
        <p className="px-4 py-2 text-sm text-gray-400">
          Nenhum ciclo cadastrado.
        </p>
      )}

      {cycles.map((option) => (
        <DropdownMenu.Item
          key={option.id}
          onClick={() => onChange(option.name)}
          className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm outline-none hover:bg-gray-100 ${
            option.name === cycle
              ? 'font-semibold text-primary'
              : 'text-gray-700'
          }`}
        >
          <span className="flex flex-col">
            <span>Ciclo de Metas | {option.name}</span>
            <span className="text-xs font-normal text-gray-400">
              {formatPeriod(option.startDate, option.endDate)}
            </span>
          </span>
          {option.status === 'Closed' && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
              Encerrado
            </span>
          )}
        </DropdownMenu.Item>
      ))}

      {onCreate && (
        <>
          <DropdownMenu.Separator className="my-1 h-px bg-stroke" />
          <DropdownMenu.Item
            onClick={onCreate}
            className="flex cursor-pointer items-center gap-2 px-4 py-2 text-sm font-medium text-primary outline-none hover:bg-gray-100"
          >
            <Plus size={16} /> Novo ciclo de metas
          </DropdownMenu.Item>
        </>
      )}
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);
