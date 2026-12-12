export type OkrTabKey =
  | 'home'
  | 'collaborators'
  | 'teams'
  | 'companies'
  | 'leader';

interface OkrTab {
  key: OkrTabKey;
  label: string;
}

export const OKR_TABS: OkrTab[] = [
  { key: 'home', label: 'Home' },
  { key: 'collaborators', label: 'Colaboradores' },
  { key: 'teams', label: 'Times' },
  { key: 'companies', label: 'Empresas' },
  { key: 'leader', label: 'Painel do Líder' },
];

interface OkrTabsNavProps {
  active: OkrTabKey;
  onChange: (tab: OkrTabKey) => void;
}

export const OkrTabsNav = ({ active, onChange }: OkrTabsNavProps) => (
  <nav className="flex items-center gap-6 border-b border-stroke">
    {OKR_TABS.map((tab) => {
      const isActive = tab.key === active;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`relative -mb-px border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
            isActive
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-black'
          }`}
        >
          {tab.label}
        </button>
      );
    })}
  </nav>
);
