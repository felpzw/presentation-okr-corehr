import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { OkrEntitySummary } from '../../models';
import { ProgressBar } from '../ProgressBar';

interface EntityListItemProps {
  item: OkrEntitySummary;
  selected: boolean;
  onSelect: (id: string) => void;
  featured?: boolean;
}

export const EntityListItem = ({
  item,
  selected,
  onSelect,
  featured = false,
}: EntityListItemProps) => (
  <button
    type="button"
    onClick={() => onSelect(item.id)}
    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all ${
      featured
        ? 'border-stroke bg-white shadow-default'
        : selected
          ? 'border-primary bg-primary-100'
          : 'border-transparent hover:bg-gray-50'
    }`}
  >
    <Avatar
      name={item.name}
      src={item.avatarUrl}
      sizeClass="w-10 h-10"
      className="shrink-0 text-sm"
    />
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-semibold text-black">{item.name}</p>
      {item.subtitle && (
        <p className="truncate text-xs text-gray-400">{item.subtitle}</p>
      )}
      <ProgressBar value={item.progress} className="mt-1" />
    </div>
  </button>
);

interface EntityListPanelProps {
  title?: string;
  items: OkrEntitySummary[];
  selectedId?: string;
  onSelect: (id: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
}

export const EntityListPanel = ({
  title,
  items,
  selectedId,
  onSelect,
  searchable = true,
  searchPlaceholder = 'Buscar',
  emptyMessage = 'Nenhum registro encontrado.',
}: EntityListPanelProps) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => item.name.toLowerCase().includes(term));
  }, [items, query]);

  return (
    <div className="flex flex-col gap-3">
      {searchable && (
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-stroke bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>
      )}

      {title && (
        <h3 className="px-1 pt-1 text-sm font-semibold text-black">{title}</h3>
      )}

      <div className="flex flex-col gap-1">
        {filtered.length === 0 ? (
          <p className="px-1 py-3 text-sm text-gray-400">{emptyMessage}</p>
        ) : (
          filtered.map((item) => (
            <EntityListItem
              key={item.id}
              item={item}
              selected={item.id === selectedId}
              onSelect={onSelect}
            />
          ))
        )}
      </div>
    </div>
  );
};
