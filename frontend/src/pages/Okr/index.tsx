import { useMemo, useState } from 'react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { routes } from '@/constants/routes';
import { checkPermission } from '@/utils/checkPermission';
import { getUserPermissions } from '@/utils/getUserPermissions';
import { OkrObjectiveDetail } from './models';
import { okrCycleWritePermission } from './constants/permissions';
import { useOkrCycles } from './hooks/useOkrCycles';
import { OkrTabKey, OkrTabsNav } from './components/OkrTabsNav';
import { CycleSelector } from './components/CycleSelector';
import { NewCycleModal } from './components/NewCycleModal';
import { AddKeyResultModal } from './components/AddKeyResultModal';
import { KeyResultDetailDrawer } from './components/KeyResultDetailDrawer';
import { HomeTab } from './tabs/HomeTab';
import { CollaboratorsTab } from './tabs/CollaboratorsTab';
import { TeamsTab } from './tabs/TeamsTab';
import { CompaniesTab } from './tabs/CompaniesTab';
import { LeaderTab } from './tabs/LeaderTab';

const OkrPage = () => {
  const [activeTab, setActiveTab] = useState<OkrTabKey>('home');
  const [refreshKey, setRefreshKey] = useState(0);
  const [isNewCycleOpen, setIsNewCycleOpen] = useState(false);
  const [focusMemberId, setFocusMemberId] = useState<string>();
  const [krTarget, setKrTarget] = useState<OkrObjectiveDetail | null>(null);
  const [krDetail, setKrDetail] = useState<{
    objectiveId: string;
    keyResultId: string;
  } | null>(null);

  const { cycles, selectedCycle, setSelectedCycle, loading, addCycle } =
    useOkrCycles();

  /** Criar ciclo é mais restrito que ler (403 para colaborador e líder). */
  const canCreateCycle = useMemo(
    () => checkPermission(getUserPermissions(), okrCycleWritePermission),
    [],
  );

  const refresh = () => setRefreshKey((key) => key + 1);

  const changeTab = (tab: OkrTabKey) => {
    setFocusMemberId(undefined);
    setActiveTab(tab);
  };

  /** "Ver" do Painel do Líder: abre Colaboradores já com o membro selecionado. */
  const viewMember = (memberId: string) => {
    setFocusMemberId(memberId);
    setActiveTab('collaborators');
  };

  const tabProps = {
    cycle: selectedCycle,
    refreshKey,
    onAddKeyResult: (objective: OkrObjectiveDetail) => setKrTarget(objective),
    onOpenKeyResult: (objective: OkrObjectiveDetail, keyResultId: string) =>
      setKrDetail({ objectiveId: objective.id, keyResultId }),
  };

  return (
    <div className="h-full w-full pb-10">
      <Breadcrumb items={[{ title: 'OKRs', path: routes.okr.list }]} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <OkrTabsNav active={activeTab} onChange={changeTab} />

        <CycleSelector
          cycle={selectedCycle}
          cycles={cycles}
          onChange={setSelectedCycle}
          onCreate={canCreateCycle ? () => setIsNewCycleOpen(true) : undefined}
        />
      </div>

      {!selectedCycle && !loading && (
        <p className="rounded-xl border border-stroke bg-white p-6 text-sm text-gray-500">
          Nenhum ciclo de metas cadastrado.
          {canCreateCycle
            ? ' Crie o primeiro ciclo pelo seletor acima para começar o planejamento.'
            : ' Peça ao RH para cadastrar o ciclo do período.'}
        </p>
      )}

      {selectedCycle && (
        <>
          {activeTab === 'home' && <HomeTab {...tabProps} />}
          {activeTab === 'collaborators' && (
            <CollaboratorsTab {...tabProps} initialSelectedId={focusMemberId} />
          )}
          {activeTab === 'teams' && <TeamsTab {...tabProps} />}
          {activeTab === 'companies' && <CompaniesTab {...tabProps} />}
          {activeTab === 'leader' && (
            <LeaderTab
              cycle={selectedCycle}
              refreshKey={refreshKey}
              onViewMember={viewMember}
            />
          )}
        </>
      )}

      <NewCycleModal
        isOpen={isNewCycleOpen}
        cycles={cycles}
        onClose={() => setIsNewCycleOpen(false)}
        onCreated={addCycle}
      />

      <AddKeyResultModal
        objective={krTarget}
        onClose={() => setKrTarget(null)}
        onSaved={refresh}
      />

      <KeyResultDetailDrawer
        objectiveId={krDetail?.objectiveId ?? ''}
        keyResultId={krDetail?.keyResultId ?? null}
        onClose={() => setKrDetail(null)}
        onChanged={refresh}
      />
    </div>
  );
};

export default OkrPage;
