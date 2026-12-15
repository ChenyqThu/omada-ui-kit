import React, { useMemo, useState } from 'react';
import '@chenyqthu/omada-ui-kit/style.css';
import {
  OmadaAgentProvider,
  OmadaProvider,
  SAppShell,
  SButton,
  SCloudOrgManagerBlock,
  SDescriptions,
  SDetailInspectorDrawer,
  SInput,
  SModal,
  SSelect,
  STag,
  useOmadaAgentAction,
  useOmadaFeedback,
  useOmadaTheme,
  type SCloudOrgItem,
  type SCloudOrgTier,
  type SCloudOrgViewMode,
  type SCloudServiceKey,
} from '@chenyqthu/omada-ui-kit';

const INITIAL_ORGS: SCloudOrgItem[] = [
  {
    id: 'org-office',
    name: 'Omada Controller_office',
    tier: 'Standard',
    region: 'Europe (Frankfurt)',
    sitesCount: 3,
    devicesCount: 6,
    alertDevicesCount: 6,
    alertsCount: 0,
    services: ['central', 'network', 'guard'],
    favorite: true,
    version: '6.3.0.200',
  },
  {
    id: 'org-msp',
    name: '26-PD-CBC-MSP',
    tier: 'Standard',
    isMsp: true,
    region: 'North America',
    customersCount: 1,
    devicesCount: null,
    alertsCount: null,
    services: ['network'],
    version: '6.3.0.200',
  },
  {
    id: 'org-f84012',
    name: 'Omada Controller_F84012',
    tier: 'Essentials',
    region: 'Asia Pacific',
    sitesCount: 1,
    devicesCount: 0,
    alertsCount: 0,
    services: ['network'],
    version: '6.2.0.18',
  },
  {
    id: 'org-f7e493',
    name: 'Omada Controller_F7E493',
    tier: 'Essentials',
    region: 'Asia Pacific',
    sitesCount: 0,
    devicesCount: 0,
    alertsCount: 0,
    services: ['guard'],
    version: '2.4.0',
  },
];

const CAC_ORGS: SCloudOrgItem[] = [
  {
    id: 'cac-hq',
    name: 'OC400-HQ-Cluster',
    tier: 'Pro',
    region: 'US-West',
    sitesCount: 12,
    devicesCount: 148,
    alertDevicesCount: 1,
    alertsCount: 3,
    services: ['network'],
    favorite: true,
    version: '6.4.0',
  },
  {
    id: 'cac-lab',
    name: 'OC300-Branch-West',
    tier: 'Standard',
    region: 'US-West',
    sitesCount: 4,
    devicesCount: 36,
    alertsCount: 0,
    services: ['network'],
    offline: true,
    version: '6.3.1',
  },
];

const AIO_ORGS: SCloudOrgItem[] = [
  {
    id: 'aio-er7212',
    name: 'ER7212PC-Retail-01',
    tier: 'Essentials',
    region: 'Tokyo',
    sitesCount: 1,
    devicesCount: 9,
    alertsCount: 0,
    services: ['network'],
    version: '2.2.0',
  },
];

const CloudPortalContent: React.FC = () => {
  const { toast } = useOmadaFeedback();
  const { setThemeMode } = useOmadaTheme();
  const [category, setCategory] = useState<string>('cbc');
  const [viewMode, setViewMode] = useState<SCloudOrgViewMode>('card');
  const [searchValue, setSearchValue] = useState('');
  const [orgsByCategory, setOrgsByCategory] = useState<Record<string, SCloudOrgItem[]>>({
    cbc: INITIAL_ORGS,
    cac: CAC_ORGS,
    aio: AIO_ORGS,
  });
  const [inspectedOrg, setInspectedOrg] = useState<SCloudOrgItem | null>(null);
  const [activeLaunchService, setActiveLaunchService] = useState<SCloudServiceKey>('central');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgTier, setNewOrgTier] = useState<SCloudOrgTier>('Standard');

  const activeOrgs = useMemo(
    () => orgsByCategory[category] ?? [],
    [orgsByCategory, category],
  );

  useOmadaAgentAction({
    id: 'portal.switchSystemCategory',
    label: 'Switch System Category',
    description: 'Switches between cbc (Cloud Based Systems), cac, and aio.',
    handler: (nextCategory) => {
      if (nextCategory !== 'cbc' && nextCategory !== 'cac' && nextCategory !== 'aio') {
        throw new Error(
          `Unknown system category "${String(nextCategory ?? '')}". Expected "cbc", "cac", or "aio".`,
        );
      }
      setCategory(nextCategory);
      return nextCategory;
    },
  });

  useOmadaAgentAction({
    id: 'portal.setViewMode',
    label: 'Set Organization View Mode',
    description: 'Switches between card and table organization layouts.',
    handler: (nextMode) => {
      if (nextMode !== 'card' && nextMode !== 'table') {
        throw new Error(`Unknown view mode "${String(nextMode ?? '')}". Expected "card" or "table".`);
      }
      setViewMode(nextMode);
      return nextMode;
    },
  });

  useOmadaAgentAction({
    id: 'portal.launchOrganization',
    label: 'Inspect or Launch Organization',
    description:
      'Opens the inspector drawer for a matching organization ID or name (optionally selecting service: central | network | guard).',
    handler: (payload) => {
      const rawQuery =
        typeof payload === 'object' && payload !== null && ('id' in payload || 'name' in payload)
          ? String(
              (payload as { id?: unknown; name?: unknown }).id ??
                (payload as { name?: unknown }).name ??
                '',
            )
          : typeof payload === 'string'
            ? payload
            : '';
      const requestedService =
        typeof payload === 'object' && payload !== null && 'service' in payload
          ? (payload as { service?: unknown }).service
          : undefined;
      const needle = rawQuery.trim().toLowerCase();
      if (!needle) {
        throw new Error('Expected non-empty organization id or name.');
      }
      const allOrgs = Object.values(orgsByCategory).flat();
      const match =
        activeOrgs.find(
          (o) => o.id.toLowerCase() === needle || o.name.toLowerCase() === needle,
        ) ??
        allOrgs.find(
          (o) => o.id.toLowerCase() === needle || o.name.toLowerCase() === needle,
        );
      if (!match) {
        throw new Error(`Unknown organization "${rawQuery}".`);
      }
      let targetService = match.services[0] ?? 'network';
      if (requestedService !== undefined) {
        const svcStr = String(requestedService);
        if (
          (svcStr === 'central' || svcStr === 'network' || svcStr === 'guard') &&
          match.services.includes(svcStr)
        ) {
          targetService = svcStr;
        } else {
          throw new Error(
            `Unsupported service "${svcStr}" for "${match.name}". Available: ${match.services.join(', ')}.`,
          );
        }
      }
      setInspectedOrg(match);
      setActiveLaunchService(targetService);
      return { found: true, id: match.id, name: match.name, service: targetService };
    },
  });

  useOmadaAgentAction({
    id: 'portal.createOrganization',
    label: 'Create Organization',
    description: 'Creates a new Cloud organization under the current or specified category.',
    handler: (payload) => {
      const rawName =
        typeof payload === 'object' && payload !== null && 'name' in payload
          ? String((payload as { name?: unknown }).name ?? '')
          : typeof payload === 'string'
            ? payload
            : '';
      const rawTier =
        typeof payload === 'object' && payload !== null && 'tier' in payload
          ? (payload as { tier?: unknown }).tier
          : 'Standard';
      const rawCat =
        typeof payload === 'object' && payload !== null && 'category' in payload
          ? (payload as { category?: unknown }).category
          : category;
      const trimmed = rawName.trim();
      if (!trimmed) {
        throw new Error('Organization name is required.');
      }
      if (rawTier !== 'Standard' && rawTier !== 'Essentials' && rawTier !== 'Pro') {
        throw new Error(`Invalid tier "${String(rawTier ?? '')}". Expected Standard, Essentials, or Pro.`);
      }
      if (rawCat !== 'cbc' && rawCat !== 'cac' && rawCat !== 'aio') {
        throw new Error(`Invalid category "${String(rawCat ?? '')}". Expected cbc, cac, or aio.`);
      }
      const created: SCloudOrgItem = {
        id: `org-${Date.now()}`,
        name: trimmed,
        tier: rawTier,
        region: 'Europe (Frankfurt)',
        sitesCount: 1,
        devicesCount: 0,
        alertsCount: 0,
        services: ['central', 'network', 'guard'],
        version: '6.4.0',
      };
      setCategory(rawCat);
      setOrgsByCategory((prev) => ({
        ...prev,
        [rawCat]: [created, ...(prev[rawCat] ?? [])],
      }));
      toast.success(`Provisioned ${created.name}`);
      return { id: created.id, name: created.name, tier: created.tier, category: rawCat };
    },
  });

  useOmadaAgentAction({
    id: 'portal.setThemeMode',
    label: 'Set Theme Mode',
    description: 'Switches portal color theme between light, dark, and system.',
    handler: (mode) => {
      if (mode !== 'light' && mode !== 'dark' && mode !== 'system') {
        throw new Error(`Unknown theme mode "${String(mode ?? '')}". Expected light, dark, or system.`);
      }
      setThemeMode(mode);
      return mode;
    },
  });

  const handleToggleFavorite = (orgId: string, nextFavorite: boolean) => {
    setOrgsByCategory((prev) => ({
      ...prev,
      [category]: (prev[category] ?? []).map((item) =>
        item.id === orgId ? { ...item, favorite: nextFavorite } : item,
      ),
    }));
  };

  const handleCreateOrg = () => {
    const trimmed = newOrgName.trim();
    if (!trimmed) {
      toast.warning('Please enter an organization name');
      return;
    }
    const created: SCloudOrgItem = {
      id: `org-${Date.now()}`,
      name: trimmed,
      tier: newOrgTier,
      region: 'Europe (Frankfurt)',
      sitesCount: 1,
      devicesCount: 0,
      alertsCount: 0,
      services: ['central', 'network', 'guard'],
      version: '6.4.0',
    };
    setOrgsByCategory((prev) => ({
      ...prev,
      [category]: [created, ...(prev[category] ?? [])],
    }));
    setNewOrgName('');
    setAddModalOpen(false);
    toast.success(`Provisioned ${created.name}`);
  };

  return (
    <SAppShell
      agentId="portal.shell"
      shellVariant="cloud-portal"
      navGroups={[]}
      activeKey="orgs"
      onSelect={() => {}}
      activeSystemCategory={category}
      onSystemCategoryChange={setCategory}
      onAddSystemClick={() => setAddModalOpen(true)}
      onDesignHubClick={() => toast.info('Omada Design Hub (BETA) opened')}
      onRefresh={() => toast.success('Refreshed Cloud Based Systems')}
      onMoreClick={() => toast.info('Portal preferences opened')}
      userName="Chen"
    >
      <div className="mx-auto max-w-[1400px] space-y-5">
        <SCloudOrgManagerBlock
          agentId="portal.orgs"
          organizations={activeOrgs}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onAddClick={() => setAddModalOpen(true)}
          onToggleFavorite={handleToggleFavorite}
          onLaunchOrg={(org, service) => {
            setInspectedOrg(org);
            setActiveLaunchService(service ?? org.services[0] ?? 'network');
          }}
          onOrgAction={(org, actionKey) => {
            if (actionKey === 'delete') {
              toast.warning(`Delete requires confirmation for ${org.name}`);
            } else {
              setInspectedOrg(org);
              setActiveLaunchService(org.services[0] ?? 'network');
            }
          }}
        />
      </div>

      <SDetailInspectorDrawer
        agentId="portal.inspector"
        open={Boolean(inspectedOrg)}
        onClose={() => setInspectedOrg(null)}
        title={inspectedOrg?.name ?? ''}
        subtitle={
          inspectedOrg
            ? `${inspectedOrg.tier} · ${inspectedOrg.region ?? 'Global Cloud'}`
            : undefined
        }
        status={inspectedOrg?.offline ? 'disconnected' : 'connected'}
        tabs={[
          {
            key: 'overview',
            label: 'Launch Summary',
            content: inspectedOrg && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {inspectedOrg.services.map((svc) => (
                    <SButton
                      key={svc}
                      size="small"
                      variant={activeLaunchService === svc ? 'primary' : 'secondary'}
                      onClick={() => setActiveLaunchService(svc)}
                    >
                      {svc.toUpperCase()}
                    </SButton>
                  ))}
                </div>
                <SDescriptions
                  column={1}
                  items={[
                    {
                      key: 'tier',
                      label: 'Edition',
                      children: (
                        <span className="inline-flex items-center gap-1.5">
                          <STag color="green">{inspectedOrg.tier}</STag>
                          {inspectedOrg.isMsp && <STag color="blue">MSP</STag>}
                        </span>
                      ),
                    },
                    {
                      key: 'service',
                      label: 'Active Target',
                      children: activeLaunchService.toUpperCase(),
                    },
                    {
                      key: 'devices',
                      label: 'Managed Devices',
                      children: inspectedOrg.devicesCount ?? '--',
                    },
                    {
                      key: 'version',
                      label: 'Platform Version',
                      children: inspectedOrg.version ?? '6.4.0',
                    },
                  ]}
                />
              </div>
            ),
          },
        ]}
      />

      <SModal
        agentId="portal.addOrgModal"
        open={addModalOpen}
        title="Add Cloud-Based Organization"
        onCancel={() => setAddModalOpen(false)}
        onOk={handleCreateOrg}
        okText="Create Organization"
        destroyOnHidden
      >
        <div className="space-y-3 py-2">
          <div>
            <div className="mb-1 text-xs font-medium text-[var(--omada-text-secondary)]">
              Organization Name
            </div>
            <SInput
              agentId="portal.newOrgName"
              aria-label="Organization Name"
              placeholder="e.g. Omada Central_Branch"
              value={newOrgName}
              onChange={(e) => setNewOrgName(e.target.value)}
            />
          </div>
          <div>
            <div className="mb-1 text-xs font-medium text-[var(--omada-text-secondary)]">
              License Tier
            </div>
            <SSelect
              agentId="portal.newOrgTier"
              aria-label="License Tier"
              value={newOrgTier}
              onChange={(val) => setNewOrgTier(val as SCloudOrgTier)}
              options={[
                { label: 'Standard', value: 'Standard' },
                { label: 'Essentials', value: 'Essentials' },
                { label: 'Pro', value: 'Pro' },
              ]}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </SModal>
    </SAppShell>
  );
};

export const CloudPortalTemplate: React.FC = () => (
  <OmadaProvider defaultThemeMode="light">
    <OmadaAgentProvider exposeWindowBridge>
      <CloudPortalContent />
    </OmadaAgentProvider>
  </OmadaProvider>
);
