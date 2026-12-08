import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EMULATOR_NAV_GROUPS,
  OmadaAgentProvider,
  SEmulatorShell,
  SIcon,
  SInput,
  SModal,
  SProductImage,
  omadaLayout,
  useOmadaAgentAction,
  useOmadaAgentControl,
  useOmadaNotification,
} from '@/omada';
import { SiteDashboardPage } from './dashboard/SiteDashboardPage';
import { DeviceListPage } from './devices/DeviceListPage';
import { EMULATOR_DEVICES, type EmulatorDeviceRecord } from './devices/devicesData';
import {
  DevicePropertiesDrawer,
  type DrawerDeviceRecord,
  type DrawerMode,
  type ExpandedDrawerTab,
} from './drawer/DevicePropertiesDrawer';
import { ClientListPage } from './clients/ClientListPage';
import { ClientPropertiesDrawer } from './clients/ClientPropertiesDrawer';
import { EMULATOR_CLIENTS, type EmulatorClientRecord } from './clients/clientsData';
import { MapPage } from './map/MapPage';
import { ApplicationAnalyticsPage } from './insights/ApplicationAnalyticsPage';
import { ReportsPage } from './insights/ReportsPage';
import { LogsPage } from './logs/LogsPage';
import { IncidentsPage } from './incidents/IncidentsPage';
import {
  EMULATOR_INCIDENTS,
  type EmulatorIncidentRecord,
} from './incidents/incidentsData';
import { IntelliRecoverPage } from './intellirecover/IntelliRecoverPage';
import { SiteSettingsPage } from './config/SiteSettingsPage';
import { InternetPage } from './config/InternetPage';
import { LanPage } from './config/LanPage';
import { WlanPage } from './config/WlanPage';
import { AclPage } from './config/AclPage';
import { SwitchPortsConfigPage } from './config/SwitchPortsConfigPage';
import { DnsConfigPage } from './config/DnsConfigPage';
import { ConfigSubmodulePage } from './config/ConfigSubmodulePage';
import { NetworkToolsPage } from './maintenance/NetworkToolsPage';
import { MaintenancePage } from './maintenance/MaintenancePage';
import { HotspotPortalApp } from './hotspot/HotspotPortalApp';
import { AiByosHubPage } from './agent/AiByosHubPage';
import { ByosDemoProvider, useByosDemo, type ByosHostBridge } from './agent/byosStore';
import { OmadaCopilotWidget } from './agent/OmadaCopilotWidget';

const NAV_ITEM_META = new Map<string, { label: string; groupLabel: string }>();
for (const group of EMULATOR_NAV_GROUPS) {
  for (const item of group.items) {
    NAV_ITEM_META.set(item.key, {
      label: item.label,
      groupLabel: group.label ?? 'Emulator',
    });
    if (item.submenuGroups) {
      for (const subGroup of item.submenuGroups) {
        for (const subItem of subGroup.items) {
          NAV_ITEM_META.set(subItem.key, {
            label: subItem.label,
            groupLabel: subGroup.title ? `${item.label} · ${subGroup.title}` : item.label,
          });
        }
      }
    }
  }
}

NAV_ITEM_META.set('ai-agent', {
  label: 'AI BYOS Hub',
  groupLabel: 'Intelligent O&M',
});

const ROUTE_ALIASES: Record<string, string> = {
  ai: 'ai-agent',
  byos: 'ai-agent',
  copilot: 'ai-agent',
  insights: 'statistics',
  reports: 'report',
  log: 'logs',
  abnormal: 'incidents',
  intellirecover: 'intelli-recover',
  'network-config': 'site-settings',
  'setting/site': 'site-settings',
  'setting/internet': 'internet',
  'setting/network-settings/lan': 'lan',
  'setting/lan': 'lan',
  'setting/wireless': 'wlan',
  'setting/wlan': 'wlan',
  'setting/acl': 'acl',
  'device-config': 'switch-ports',
  'setting/deviceconfigswitchport': 'switch-ports',
  'setting/dns': 'dns',
  networkanalyze: 'network-tools',
  'setting/maintenance': 'maintenance',
};

const DEDICATED_ROUTES = new Set([
  'dashboard',
  'devices',
  'clients',
  'map',
  'statistics',
  'report',
  'logs',
  'incidents',
  'intelli-recover',
  'ai-agent',
  'site-settings',
  'internet',
  'lan',
  'wlan',
  'acl',
  'switch-ports',
  'dns',
  'network-tools',
  'maintenance',
  'hotspot',
]);

function parseEmulatorRoute(hashOrRoute: string): string {
  const cleaned = hashOrRoute.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (!cleaned || cleaned === 'dashboard') {
    return 'dashboard';
  }
  if (cleaned === 'hotspot' || cleaned.startsWith('hotspot/')) {
    return 'hotspot';
  }
  const aliased = ROUTE_ALIASES[cleaned] ?? cleaned;
  if (NAV_ITEM_META.has(aliased)) {
    return aliased;
  }
  if (cleaned.startsWith('setting/')) {
    const stripped = cleaned.slice('setting/'.length);
    const settingAlias = ROUTE_ALIASES[stripped] ?? stripped;
    if (NAV_ITEM_META.has(settingAlias)) {
      return settingAlias;
    }
  }
  return 'dashboard';
}

export interface EmulatorAppProps {
  /** Optional initial route override for isolated testing. */
  initialRoute?: string;
}

/**
 * Integrated Omada Controller v6.3.0.34 Emulator application covering 100% of sidebar &
 * submenu routes (`#/dashboard`, `#/devices`, `#/clients`, `#/map`, `#/statistics`,
 * `#/report`, `#/logs`, `#/incidents`, `#/intelli-recover`, `#/site-settings`, `#/internet`,
 * `#/lan`, `#/wlan`, `#/acl`, `#/switch-ports`, `#/dns`, 41 `ConfigSubmodulePage` routes,
 * `#/network-tools`, `#/maintenance`, `#/hotspot/*`, and `#/showcase`).
 */
const EmulatorClientDrawerBridge: React.FC<{
  open: boolean;
  client: EmulatorClientRecord | null;
  onClose: () => void;
  onOpenDeviceByName: (deviceName: string) => void;
  onRenameClient: (target: EmulatorClientRecord, nextName: string) => void;
  onClientAction: (target: EmulatorClientRecord, action: string) => void;
}> = (props) => {
  const { openCopilot } = useByosDemo();
  return (
    <ClientPropertiesDrawer
      {...props}
      onAskAiForClient={(target) => {
        openCopilot({
          forceClientContext: target,
          prefillPrompt: `请结合当前页面上下文，排查 @${target.name} 异常吞吐与低体验评分的根因，并给出可执行的 Dry-Run 修复方案。`,
          autoSubmit: true,
        });
      }}
    />
  );
};

const EmulatorWorkspace: React.FC<EmulatorAppProps> = ({ initialRoute }) => {
  const notification = useOmadaNotification();

  const [activeRoute, setActiveRoute] = useState<string>(() => {
    if (initialRoute) return parseEmulatorRoute(initialRoute);
    if (typeof window !== 'undefined') {
      return parseEmulatorRoute(window.location.hash);
    }
    return 'dashboard';
  });

  const [activeSite, setActiveSite] = useState<string>('main-office-floor');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [devices, setDevices] = useState<EmulatorDeviceRecord[]>(EMULATOR_DEVICES);
  const [clients, setClients] = useState<EmulatorClientRecord[]>(EMULATOR_CLIENTS);
  const [incidents, setIncidents] = useState<EmulatorIncidentRecord[]>(EMULATOR_INCIDENTS);

  const [activeDeviceKey, setActiveDeviceKey] = useState<string>('salesdepartment-switch-3');
  const [hasExplicitDeviceSelection, setHasExplicitDeviceSelection] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('quick');
  const [drawerTab, setDrawerTab] = useState<ExpandedDrawerTab>('ports');

  const [activeClientKey, setActiveClientKey] = useState<string>('test-pc');
  const [clientDrawerOpen, setClientDrawerOpen] = useState<boolean>(false);

  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [aboutModalOpen, setAboutModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || initialRoute) return;
    const handleHashChange = () => {
      const next = parseEmulatorRoute(window.location.hash);
      setActiveRoute(next);
      setDrawerOpen(false);
      setClientDrawerOpen(false);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [initialRoute]);

  const navigateTo = useCallback(
    (routeKey: string) => {
      if (routeKey === 'showcase') {
        setDrawerOpen(false);
        setClientDrawerOpen(false);
        if (typeof window !== 'undefined') {
          window.location.hash = '#/showcase';
        }
        return;
      }
      if (routeKey === 'hotspot' || routeKey.startsWith('hotspot/')) {
        setDrawerOpen(false);
        setClientDrawerOpen(false);
        const targetHash =
          routeKey === 'hotspot' ? '#/hotspot/dashboard' : `#/${routeKey.replace(/^#\/?/, '')}`;
        if (typeof window !== 'undefined') {
          window.location.hash = targetHash;
        }
        if (initialRoute) {
          setActiveRoute('hotspot');
        }
        return;
      }
      const normalized = parseEmulatorRoute(routeKey);
      setActiveRoute(normalized);
      setDrawerOpen(false);
      setClientDrawerOpen(false);
      if (typeof window !== 'undefined') {
        window.location.hash = `#/${normalized}`;
      }
    },
    [initialRoute],
  );

  const openQuickDrawerForDevice = useCallback((device: EmulatorDeviceRecord) => {
    setClientDrawerOpen(false);
    setActiveDeviceKey(device.key);
    setHasExplicitDeviceSelection(true);
    setDrawerMode('quick');
    setDrawerTab('ports');
    setDrawerOpen(true);
  }, []);

  const openDeviceByName = useCallback(
    (deviceName: string, expandPorts = false) => {
      const lower = deviceName.trim().toLowerCase();
      const matched =
        devices.find((d) => d.name.toLowerCase() === lower || d.key.toLowerCase() === lower) ??
        devices.find((d) => d.name === 'MainOffice_Gateway_2') ??
        devices[0];
      if (matched) {
        setClientDrawerOpen(false);
        setActiveDeviceKey(matched.key);
        setHasExplicitDeviceSelection(true);
        setDrawerMode(expandPorts ? 'expanded' : 'quick');
        setDrawerTab('ports');
        setDrawerOpen(true);
      }
    },
    [devices],
  );

  const openQuickDrawerForClient = useCallback((client: EmulatorClientRecord) => {
    setDrawerOpen(false);
    setActiveClientKey(client.key);
    setClientDrawerOpen(true);
  }, []);

  const openClientByName = useCallback(
    (clientName: string) => {
      const lower = clientName.trim().toLowerCase();
      const matched =
        clients.find((c) => c.name.toLowerCase() === lower) ??
        clients.find((c) => c.mac.toLowerCase() === lower) ??
        clients[0];
      if (matched) {
        openQuickDrawerForClient(matched);
      }
    },
    [clients, openQuickDrawerForClient],
  );

  const activeDevice = useMemo(() => {
    const preferredKey = hasExplicitDeviceSelection
      ? activeDeviceKey
      : activeRoute === 'dashboard'
        ? 'mainoffice-gateway-2'
        : 'salesdepartment-switch-3';
    return devices.find((d) => d.key === preferredKey) ?? devices[0] ?? null;
  }, [devices, hasExplicitDeviceSelection, activeDeviceKey, activeRoute]);

  const activeClient = useMemo(
    () => clients.find((c) => c.key === activeClientKey) ?? clients[0] ?? null,
    [clients, activeClientKey],
  );

  const handleToggleQuickDrawer = useCallback(() => {
    if (drawerOpen) {
      setDrawerOpen(false);
      return;
    }
    setClientDrawerOpen(false);
    setDrawerMode('quick');
    setDrawerOpen(true);
  }, [drawerOpen]);

  const handleRenameDevice = useCallback((target: DrawerDeviceRecord, nextName: string) => {
    setDevices((prev) =>
      prev.map((item) => (item.key === target.key ? { ...item, name: nextName } : item)),
    );
  }, []);

  const handleRenameClient = useCallback((target: EmulatorClientRecord, nextName: string) => {
    setClients((prev) =>
      prev.map((item) => (item.key === target.key ? { ...item, name: nextName } : item)),
    );
  }, []);

  const handleClientAction = useCallback((target: EmulatorClientRecord, action: string) => {
    if (action === 'authorize') {
      setClients((prev) =>
        prev.map((item) =>
          item.key === target.key
            ? { ...item, status: item.status === 'authorized' ? 'pending' : 'authorized' }
            : item,
        ),
      );
    } else if (action === 'block') {
      setClients((prev) =>
        prev.map((item) =>
          item.key === target.key
            ? { ...item, status: 'blocked', onlineState: 'blocked' }
            : item,
        ),
      );
    } else if (action === 'forget') {
      setClients((prev) => prev.filter((item) => item.key !== target.key));
      setClientDrawerOpen(false);
    }
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.model.toLowerCase().includes(q) ||
        d.mac.toLowerCase().includes(q) ||
        d.ipv4.toLowerCase().includes(q),
    );
  }, [devices, searchQuery]);

  const sidebarWidth = sidebarCollapsed
    ? omadaLayout.sidebarCollapsedWidth
    : omadaLayout.sidebarWidth;

  const applyClientFix = useCallback((clientKey: string) => {
    setClients((prev) =>
      prev.map((item) =>
        item.key === clientKey
          ? {
              ...item,
              experienceBucket: 'good',
              experienceScore: 10,
              experienceLabel: 'Good - 10',
              downloadThroughput: '184.50 Mbps',
              healthTicks: item.healthTicks.map((tick, idx) => (idx >= 36 ? 'good' : tick)),
            }
          : item,
      ),
    );
  }, []);

  const revertClientFix = useCallback((clientKey: string) => {
    const baseline = EMULATOR_CLIENTS.find((c) => c.key === clientKey);
    if (!baseline) return;
    setClients((prev) => prev.map((item) => (item.key === clientKey ? baseline : item)));
  }, []);

  const resolveApInterference = useCallback((incidentKey: string) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.key === incidentKey ? { ...inc, status: 'Resolved' } : inc,
      ),
    );
  }, []);

  const revertApInterference = useCallback((incidentKey: string) => {
    const baseline = EMULATOR_INCIDENTS.find((inc) => inc.key === incidentKey);
    if (!baseline) return;
    setIncidents((prev) => prev.map((inc) => (inc.key === incidentKey ? baseline : inc)));
  }, []);

  const routeMeta = NAV_ITEM_META.get(activeRoute);

  const byosHostBridge = useMemo<ByosHostBridge>(() => {
    const siteLabel =
      activeSite === 'main-office-floor' ? 'Main Office Floor' : activeSite;
    const routeLabel = routeMeta?.label ?? activeRoute;
    const activeContext =
      clientDrawerOpen && activeClient
        ? {
            siteKey: activeSite,
            siteLabel,
            routeKey: activeRoute,
            routeLabel,
            entityType: 'client' as const,
            entityKey: activeClient.key,
            entityName: activeClient.name,
            entityMeta: `${activeClient.ipAddress} · ${activeClient.experienceLabel}`,
          }
        : drawerOpen && activeDevice
          ? {
              siteKey: activeSite,
              siteLabel,
              routeKey: activeRoute,
              routeLabel,
              entityType: 'device' as const,
              entityKey: activeDevice.key,
              entityName: activeDevice.name,
              entityMeta: `${activeDevice.model} · ${activeDevice.ipv4}`,
            }
          : {
              siteKey: activeSite,
              siteLabel,
              routeKey: activeRoute,
              routeLabel,
            };

    return {
      activeContext,
      devices,
      clients,
      navigateToRoute: navigateTo,
      inspectDevice: openDeviceByName,
      inspectClient: openClientByName,
      applyClientFix,
      revertClientFix,
      resolveApInterference,
      revertApInterference,
    };
  }, [
    activeSite,
    activeRoute,
    routeMeta?.label,
    clientDrawerOpen,
    activeClient,
    drawerOpen,
    activeDevice,
    devices,
    clients,
    navigateTo,
    openDeviceByName,
    openClientByName,
    applyClientFix,
    revertClientFix,
    resolveApInterference,
    revertApInterference,
  ]);

  useOmadaAgentControl({
    id: 'emulator.route',
    kind: 'tabs',
    label: 'Controller Route',
    value: activeRoute,
    options: Array.from(DEDICATED_ROUTES).map((r) => ({
      value: r,
      label: NAV_ITEM_META.get(r)?.label ?? r,
    })),
    actions: {
      navigate: (nextRoute: unknown) => {
        const key = String(nextRoute ?? 'dashboard');
        navigateTo(key);
        return parseEmulatorRoute(key);
      },
      selectTab: (nextRoute: unknown) => {
        const key = String(nextRoute ?? 'dashboard');
        navigateTo(key);
        return parseEmulatorRoute(key);
      },
      setValue: (nextRoute: unknown) => {
        const key = String(nextRoute ?? 'dashboard');
        navigateTo(key);
        return parseEmulatorRoute(key);
      },
    },
  });

  useOmadaAgentAction({
    id: 'emulator.navigate',
    label: 'Navigate Controller Route',
    description: 'Navigates to an Omada Controller route key (e.g. "dashboard", "devices", "clients", "wlan", "dns", "acl", "site-settings").',
    handler: (routeArg) => {
      const target = String(routeArg ?? 'dashboard');
      navigateTo(target);
      return parseEmulatorRoute(target);
    },
  });

  useOmadaAgentAction({
    id: 'emulator.switchSite',
    label: 'Switch Active Site',
    description: 'Switches the active site context in the Controller shell.',
    handler: (siteArg) => {
      const nextSite = String(siteArg || 'main-office-floor');
      setActiveSite(nextSite);
      return nextSite;
    },
  });

  useOmadaAgentAction({
    id: 'emulator.inspectDevice',
    label: 'Inspect Device Properties Drawer',
    description: 'Opens the right-hand Device Properties Drawer by device name or key.',
    handler: (nameArg) => {
      const q = String(nameArg ?? '').trim();
      openDeviceByName(q);
      return q;
    },
  });

  useOmadaAgentAction({
    id: 'emulator.inspectClient',
    label: 'Inspect Client Properties Drawer',
    description: 'Opens the right-hand Client Properties Drawer by client name or MAC.',
    handler: (nameArg) => {
      const q = String(nameArg ?? '').trim();
      openClientByName(q);
      return q;
    },
  });

  useOmadaAgentAction({
    id: 'emulator.closeDrawers',
    label: 'Close Open Inspector Drawers',
    description: 'Closes any open Device or Client properties drawer.',
    handler: () => {
      setDrawerOpen(false);
      setClientDrawerOpen(false);
      return false;
    },
  });

  if (activeRoute === 'hotspot') {
    return (
      <HotspotPortalApp
        initialRoute="dashboard"
        onBackToController={() => navigateTo('dashboard')}
      />
    );
  }

  return (
    <ByosDemoProvider host={byosHostBridge}>
      <SEmulatorShell
        activeKey={activeRoute}
        onSelect={navigateTo}
        activeSite={activeSite}
        extraNavItems={[
          {
            groupKey: 'intelligent-om',
            item: {
              key: 'ai-agent',
              label: 'AI BYOS Hub',
              iconName: 'sidebar-icon-icon-ai-monitor-off',
              activeIconName: 'sidebar-icon-icon-ai-monitor-on',
            },
          },
        ]}
      onSiteChange={(siteKey) => {
        setActiveSite(siteKey);
        notification.info({
          title: 'Site Switched',
          description: `Active site context updated to "${siteKey}".`,
        });
      }}
      collapsed={sidebarCollapsed}
      onCollapsedChange={setSidebarCollapsed}
      onSearchClick={() => {
        setSearchQuery('');
        setSearchModalOpen(true);
      }}
      onRefresh={() =>
        notification.success({
          title: 'Telemetry Refreshed',
          description: 'Headquarters Building · Main Office Floor status synchronized.',
        })
      }
      onOpenShowcase={() => navigateTo('showcase')}
      onMoreSelect={(key) => {
        if (key === 'about') {
          setAboutModalOpen(true);
        } else if (key === 'feedback') {
          notification.info({
            title: 'Feedback',
            description: 'Omada Controller v6.3.0.34 feedback portal ready.',
          });
        } else if (key === 'tutorial') {
          notification.info({
            title: 'Controller Tutorial',
            description: 'Click any device row or MainOffice_Gateway_2 to inspect ports.',
          });
        }
      }}
      onToggleQuickDrawer={handleToggleQuickDrawer}
      showQuickDrawerHandle
    >
      {activeRoute === 'dashboard' && (
        <SiteDashboardPage
          onOpenDeviceByName={openDeviceByName}
          onNavigate={navigateTo}
        />
      )}

      {activeRoute === 'devices' && (
        <DeviceListPage
          devices={devices}
          selectedDeviceKey={drawerOpen ? activeDevice?.key ?? null : null}
          onSelectDevice={openQuickDrawerForDevice}
        />
      )}

      {activeRoute === 'clients' && (
        <ClientListPage
          clients={clients}
          selectedClientKey={clientDrawerOpen ? activeClient?.key ?? null : null}
          onSelectClient={openQuickDrawerForClient}
          onOpenDeviceByName={openDeviceByName}
        />
      )}

      {activeRoute === 'map' && <MapPage onOpenDeviceByName={openDeviceByName} />}

      {activeRoute === 'statistics' && (
        <ApplicationAnalyticsPage onOpenClientByName={openClientByName} />
      )}

      {activeRoute === 'report' && (
        <ReportsPage
          onOpenDeviceByName={openDeviceByName}
          onOpenClientByName={openClientByName}
        />
      )}

      {activeRoute === 'logs' && (
        <LogsPage
          onOpenClientByName={openClientByName}
          onOpenDeviceByName={openDeviceByName}
        />
      )}

      {activeRoute === 'incidents' && (
        <IncidentsPage
          incidents={incidents}
          onOpenDeviceByName={openDeviceByName}
        />
      )}

      {activeRoute === 'intelli-recover' && (
        <IntelliRecoverPage onOpenDeviceByName={openDeviceByName} />
      )}

      {activeRoute === 'ai-agent' && <AiByosHubPage />}

      {activeRoute === 'site-settings' && <SiteSettingsPage />}

      {activeRoute === 'internet' && <InternetPage />}

      {activeRoute === 'lan' && (
        <LanPage onOpenDeviceByName={openDeviceByName} onNavigate={navigateTo} />
      )}

      {activeRoute === 'wlan' && <WlanPage />}

      {activeRoute === 'acl' && <AclPage />}

      {activeRoute === 'switch-ports' && (
        <SwitchPortsConfigPage onOpenDeviceByName={openDeviceByName} />
      )}

      {activeRoute === 'dns' && <DnsConfigPage />}

      {activeRoute === 'network-tools' && <NetworkToolsPage />}

      {activeRoute === 'maintenance' && <MaintenancePage />}

      {!DEDICATED_ROUTES.has(activeRoute) && (
        <ConfigSubmodulePage
          routeKey={activeRoute}
          routeLabel={routeMeta?.label}
          onNavigate={navigateTo}
        />
      )}

      <EmulatorClientDrawerBridge
        open={clientDrawerOpen}
        client={activeClient}
        onClose={() => setClientDrawerOpen(false)}
        onOpenDeviceByName={openDeviceByName}
        onRenameClient={handleRenameClient}
        onClientAction={handleClientAction}
      />

      <DevicePropertiesDrawer
        open={drawerOpen}
        device={activeDevice}
        mode={drawerMode}
        onModeChange={setDrawerMode}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        availableDevices={devices}
        onSelectDevice={(target) => {
          setActiveDeviceKey(target.key);
          setHasExplicitDeviceSelection(true);
        }}
        onRenameDevice={handleRenameDevice}
        onClose={() => setDrawerOpen(false)}
        sidebarWidth={sidebarWidth}
      />

      <SModal
        agentId="emulator.searchModal"
        size="sm"
        title="Quick Search Devices"
        open={searchModalOpen}
        onCancel={() => setSearchModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <div className="space-y-3">
          <SInput
            agentId="emulator.quickSearch"
            aria-label="Quick search devices"
            variant="filled"
            allowClear
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by device name, model, MAC, or IPv4..."
            prefix={<SIcon name="input-search" size={14} />}
          />
          <div className="max-h-[300px] space-y-1 overflow-y-auto">
            {searchMatches.map((dev) => (
              <button
                key={dev.key}
                type="button"
                onClick={() => {
                  setSearchModalOpen(false);
                  openQuickDrawerForDevice(dev);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-[6px] border border-transparent bg-transparent px-2.5 py-2 text-left transition-colors hover:border-[var(--omada-border-divider)] hover:bg-[var(--omada-bg-field)]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <SProductImage name={dev.productSlug} size={28} />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-[var(--omada-text-primary)]">
                      {dev.name}
                    </div>
                    <div className="truncate text-[12px] text-[var(--omada-text-tertiary)]">
                      {dev.model} · {dev.ipv4}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 text-[12px] font-medium text-[var(--omada-brand-text)]">
                  Inspect
                </span>
              </button>
            ))}
            {searchMatches.length === 0 && (
              <div className="py-6 text-center text-[13px] text-[var(--omada-text-tertiary)]">
                No matching devices found.
              </div>
            )}
          </div>
        </div>
      </SModal>

      <SModal
        agentId="emulator.aboutModal"
        size="sm"
        title="About Omada Controller"
        open={aboutModalOpen}
        onCancel={() => setAboutModalOpen(false)}
        onOk={() => setAboutModalOpen(false)}
        cancelButtonProps={{ style: { display: 'none' } }}
        okText="Close"
        destroyOnHidden
      >
        <div className="space-y-2 text-[13px] text-[var(--omada-text-secondary)]">
          <div>
            <strong className="text-[var(--omada-text-primary)]">Controller:</strong>{' '}
            Headquarters Building (Omada Controller v6.3.0.34)
          </div>
          <div>
            <strong className="text-[var(--omada-text-primary)]">Active Site:</strong>{' '}
            Main Office Floor (9 Devices · 4 Clients)
          </div>
          <div>
            <strong className="text-[var(--omada-text-primary)]">UI Kit:</strong>{' '}
            Ant Design 6 + React 19 + ECharts 5 + Tailwind v4
          </div>
        </div>
      </SModal>
      <OmadaCopilotWidget />
      </SEmulatorShell>
    </ByosDemoProvider>
  );
};

export const EmulatorApp: React.FC<EmulatorAppProps> = (props) => (
  <OmadaAgentProvider exposeWindowBridge>
    <EmulatorWorkspace {...props} />
  </OmadaAgentProvider>
);
