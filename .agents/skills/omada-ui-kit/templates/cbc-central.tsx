import React, { useMemo, useState } from 'react';
import '@chenyqthu/omada-ui-kit/style.css';
import {
  CENTRAL_GUARD_NAV_GROUPS,
  CENTRAL_NAV_GROUPS,
  CENTRAL_NETWORK_GLOBAL_NAV_GROUPS,
  OmadaAgentProvider,
  OmadaProvider,
  SAppShell,
  SCentralSiteOverviewBlock,
  SDescriptions,
  SDetailInspectorDrawer,
  STag,
  SVigiConvergenceStrip,
  useOmadaAgentAction,
  useOmadaFeedback,
  useOmadaTheme,
  type SCentralSiteRow,
  type SHealthFilterTone,
  type SSiteOption,
} from '@chenyqthu/omada-ui-kit';

const CENTRAL_ORGS: SSiteOption[] = [
  {
    key: 'office',
    label: 'Omada Controller_office',
    subtitle: 'Central · 3 Sites · 6 Devices',
    serviceType: 'central',
    favorite: true,
  },
  {
    key: 'msp',
    label: '26-PD-CBC-MSP',
    subtitle: 'Network · MSP Mode · 1 Customer',
    tag: 'MSP',
    serviceType: 'network',
  },
];

const INITIAL_SITES: SCentralSiteRow[] = [
  {
    id: 'site-123',
    name: '123',
    health: 'no-data',
    region: 'United States',
    alerts: 0,
    hasGateway: false,
    switches: [0, 0, 0],
    aps: [0, 1, 0],
    cameras: [2, 0],
    clients: 0,
    coordinates: [22, 42],
  },
  {
    id: 'site-office',
    name: 'office',
    template: 'HQ-Baseline',
    health: 'good',
    region: 'Japan',
    alerts: 0,
    hasGateway: true,
    switches: [1, 0, 0],
    aps: [3, 0, 0],
    cameras: [6, 0],
    clients: 42,
    favorite: true,
    coordinates: [74, 45],
  },
  {
    id: 'site-test',
    name: 'test',
    health: 'fair',
    region: 'United States',
    alerts: 2,
    hasGateway: false,
    switches: [0, 1, 0],
    aps: [0, 0, 0],
    cameras: [1, 1],
    clients: 8,
    coordinates: [32, 62],
  },
];

const CbcCentralContent: React.FC = () => {
  const { toast } = useOmadaFeedback();
  const { setThemeMode } = useOmadaTheme();
  const [service, setService] = useState<'central' | 'network' | 'guard'>('network');
  const [activeOrg, setActiveOrg] = useState('office');
  const [activeNavKey, setActiveNavKey] = useState('dashboard');
  const [siteScope, setSiteScope] = useState('global');
  const [healthFilter, setHealthFilter] = useState<SHealthFilterTone>('all');
  const [sites, setSites] = useState<SCentralSiteRow[]>(INITIAL_SITES);
  const [selectedSite, setSelectedSite] = useState<SCentralSiteRow | null>(null);

  const siteScopes = useMemo<SSiteOption[]>(() => {
    return [
      { key: 'global', label: 'Global View', subtitle: `All ${sites.length} Sites` },
      ...sites.map((s) => {
        const devCount =
          (s.hasGateway ? 1 : 0) +
          (s.switches ? s.switches[0] + s.switches[1] + s.switches[2] : 0) +
          (s.aps ? s.aps[0] + s.aps[1] + s.aps[2] : 0);
        return {
          key: s.id,
          label: s.name,
          subtitle: `${s.region} · ${devCount} Devices`,
        };
      }),
    ];
  }, [sites]);

  const navGroups = useMemo(() => {
    if (service === 'guard') return CENTRAL_GUARD_NAV_GROUPS;
    if (service === 'network') return CENTRAL_NETWORK_GLOBAL_NAV_GROUPS;
    return CENTRAL_NAV_GROUPS;
  }, [service]);

  const scopedSites = useMemo(() => {
    if (service === 'network' && siteScope !== 'global') {
      const filtered = sites.filter((s) => s.id === siteScope || s.name === siteScope);
      return filtered.length > 0 ? filtered : sites;
    }
    return sites;
  }, [service, siteScope, sites]);

  const guardCameraSummary = useMemo(() => {
    const targetSites =
      siteScope !== 'global'
        ? sites.filter((s) => s.id === siteScope || s.name === siteScope)
        : sites;
    const rows = targetSites.length > 0 ? targetSites : sites;
    let online = 0;
    let offline = 0;
    for (const row of rows) {
      if (row.cameras) {
        online += row.cameras[0];
        offline += row.cameras[1];
      }
    }
    return { online, total: online + offline };
  }, [siteScope, sites]);

  useOmadaAgentAction({
    id: 'central.switchService',
    label: 'Switch Central Service Tab',
    description: 'Switches top-level Central service tab between central, network, and guard.',
    handler: (nextService) => {
      if (nextService !== 'central' && nextService !== 'network' && nextService !== 'guard') {
        throw new Error(
          `Unknown service tab "${String(nextService ?? '')}". Expected "central", "network", or "guard".`,
        );
      }
      setService(nextService);
      if (nextService === 'central') setSiteScope('global');
      setActiveNavKey('dashboard');
      return nextService;
    },
  });

  useOmadaAgentAction({
    id: 'central.filterSitesByHealth',
    label: 'Filter Sites by Health Status',
    description: 'Filters the site overview table by health tone (all, good, fair, poor, no-data).',
    handler: (tone) => {
      if (
        tone !== 'all' &&
        tone !== 'good' &&
        tone !== 'fair' &&
        tone !== 'poor' &&
        tone !== 'no-data'
      ) {
        throw new Error(
          `Unknown health tone "${String(tone ?? '')}". Expected all, good, fair, poor, or no-data.`,
        );
      }
      setHealthFilter(tone);
      return tone;
    },
  });

  useOmadaAgentAction({
    id: 'central.inspectSite',
    label: 'Inspect Site Details',
    description: 'Opens the 2-stage site inspector drawer by site ID or name.',
    handler: (siteIdOrName) => {
      const rawQuery =
        typeof siteIdOrName === 'object' &&
        siteIdOrName !== null &&
        ('id' in siteIdOrName || 'name' in siteIdOrName)
          ? String(
              (siteIdOrName as { id?: unknown; name?: unknown }).id ??
                (siteIdOrName as { name?: unknown }).name ??
                '',
            )
          : typeof siteIdOrName === 'string'
            ? siteIdOrName
            : '';
      const query = rawQuery.trim().toLowerCase();
      if (!query) {
        throw new Error('Expected non-empty site id or name.');
      }
      const match = sites.find(
        (s) => s.id.toLowerCase() === query || s.name.toLowerCase() === query,
      );
      if (!match) {
        throw new Error(`Unknown site "${rawQuery}".`);
      }
      setSelectedSite(match);
      return { found: true, id: match.id, name: match.name };
    },
  });

  useOmadaAgentAction({
    id: 'central.setThemeMode',
    label: 'Set Theme Mode',
    description: 'Switches workspace color theme between light, dark, and system.',
    handler: (mode) => {
      if (mode !== 'light' && mode !== 'dark' && mode !== 'system') {
        throw new Error(`Unknown theme mode "${String(mode ?? '')}". Expected light, dark, or system.`);
      }
      setThemeMode(mode);
      return mode;
    },
  });

  return (
    <SAppShell
      agentId="central.shell"
      shellVariant="central"
      activeServiceKey={service}
      onServiceChange={(nextKey) => {
        if (nextKey === 'central' || nextKey === 'network' || nextKey === 'guard') {
          setService(nextKey);
          if (nextKey === 'central') setSiteScope('global');
          setActiveNavKey('dashboard');
        }
      }}
      sites={CENTRAL_ORGS}
      activeSite={activeOrg}
      onSiteChange={setActiveOrg}
      navGroups={navGroups}
      activeKey={activeNavKey}
      onSelect={setActiveNavKey}
      sidebarScopes={service === 'network' ? siteScopes : undefined}
      activeSidebarScope={siteScope}
      onSidebarScopeChange={setSiteScope}
      onSearchClick={() => toast.info('Global feature search opened')}
      onGlobalAddClick={() => toast.info('Quick add wizard opened')}
      onRefresh={() => toast.success(`Refreshed ${service.toUpperCase()} view`)}
      onMoreClick={() => toast.info('Organization workspace options opened')}
      onDownloadAppClick={
        service === 'guard' ? () => toast.info('Downloading Guard Desktop Client') : undefined
      }
      onManageOrganizations={() => toast.info('Returning to Cloud Portal Organizations')}
      userName="Chen"
    >
      <div className="space-y-5">
        {service === 'guard' ? (
          <SVigiConvergenceStrip
            agentId="central.guardStrip"
            ipcOnline={guardCameraSummary.online}
            ipcTotal={guardCameraSummary.total}
            nvrOnline={2}
            nvrTotal={2}
            surveillanceVlan={40}
            onRescanIpcs={() => toast.info('Scanning VIGI IPC subnet...')}
            onLaunchVms={() => {
              setService('guard');
              setActiveNavKey('guard-video');
              toast.info('Launched Omada Guard VMS Live Matrix');
            }}
          />
        ) : (
          <SCentralSiteOverviewBlock
            agentId="central.siteOverview"
            mode={service === 'central' ? 'central' : 'network'}
            sites={scopedSites}
            healthFilter={healthFilter}
            onHealthFilterChange={setHealthFilter}
            onToggleFavorite={(siteId, nextFavorite) =>
              setSites((prev) =>
                prev.map((s) => (s.id === siteId ? { ...s, favorite: nextFavorite } : s)),
              )
            }
            onAddSite={() => toast.info('Add New Site wizard opened')}
            onSelectSite={setSelectedSite}
            onCloneSite={(site) => {
              const cloned: SCentralSiteRow = {
                ...site,
                id: `${site.id}-copy-${Date.now()}`,
                name: `${site.name}_clone`,
                favorite: false,
              };
              setSites((prev) => [...prev, cloned]);
              toast.success(`Cloned site "${site.name}" -> "${cloned.name}"`);
            }}
            onLaunchSiteService={(site, targetSvc) => {
              setService(targetSvc);
              setSiteScope(site.id);
              setActiveNavKey('dashboard');
              toast.info(`Switched to ${site.name} (${targetSvc.toUpperCase()})`);
            }}
          />
        )}
      </div>

      <SDetailInspectorDrawer
        agentId="central.siteDrawer"
        open={Boolean(selectedSite)}
        onClose={() => setSelectedSite(null)}
        title={selectedSite?.name ?? ''}
        subtitle={selectedSite ? `${selectedSite.region} · ${selectedSite.template ?? 'Default'}` : undefined}
        status={
          selectedSite?.health === 'good'
            ? 'connected'
            : selectedSite?.health === 'fair'
              ? 'heartbeat-missed'
              : 'disconnected'
        }
        tabs={[
          {
            key: 'summary',
            label: 'Site Summary',
            content: selectedSite && (
              <SDescriptions
                column={1}
                items={[
                  {
                    key: 'health',
                    label: 'Health State',
                    children: (
                      <STag
                        color={
                          selectedSite.health === 'good'
                            ? 'green'
                            : selectedSite.health === 'fair'
                              ? 'orange'
                              : selectedSite.health === 'poor'
                                ? 'red'
                                : 'grey'
                        }
                      >
                        {selectedSite.health.toUpperCase()}
                      </STag>
                    ),
                  },
                  { key: 'region', label: 'Country / Region', children: selectedSite.region },
                  { key: 'clients', label: 'Connected Clients', children: selectedSite.clients ?? 0 },
                  { key: 'alerts', label: 'Active Alerts', children: selectedSite.alerts },
                ]}
              />
            ),
          },
        ]}
      />
    </SAppShell>
  );
};

export const CbcCentralTemplate: React.FC = () => (
  <OmadaProvider defaultThemeMode="light">
    <OmadaAgentProvider exposeWindowBridge>
      <CbcCentralContent />
    </OmadaAgentProvider>
  </OmadaProvider>
);
