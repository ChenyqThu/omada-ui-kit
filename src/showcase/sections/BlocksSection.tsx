import React, { useState } from 'react';
import { Checkbox, Radio } from 'antd';
import { Check, Copy, Plus, Wand2 } from 'lucide-react';
import {
  EMULATOR_GLOBAL_NAV_GROUPS,
  EMULATOR_NAV_GROUPS,
  ENTERPRISE_HA_TOPOLOGY_SEED,
  SAclRuleBuilder,
  SButton,
  SCard,
  SCentralSiteOverviewBlock,
  SCloudOrgManagerBlock,
  SDescriptions,
  SDetailInspectorDrawer,
  SDeviceStatus,
  SEmulatorShell,
  SFilterTableBlock,
  SInlineFormRow,
  SInlineRuleEditorLayout,
  SInput,
  SMasterDetailSplitBlock,
  SPageHeader,
  SPortPanel,
  SSwitch,
  SSwitchPortPicker,
  STag,
  STopologyCanvas,
  SWizardModal,
  useOmadaFeedback,
  type DeviceStatusType,
  type SAclEndpointValue,
  type SAclPolicy,
  type SCentralSiteRow,
  type SCloudOrgItem,
  type SHealthFilterTone,
  type SPortItem,
  type SSwitchPortDevice,
  type TopologyIconMode,
  type TopologyLayoutMode,
  type TopologyTrafficPalette,
} from '@/omada';

interface BlockSnippetProps {
  title: string;
  code: string;
}

const CopyCodeButton: React.FC<BlockSnippetProps> = ({ title, code }) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useOmadaFeedback();

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      toast.success(`Copied ${title} JSX snippet`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info(`Selected ${title} snippet`);
    }
  };

  return (
    <SButton
      size="small"
      variant="secondary"
      icon={copied ? <Check size={13} /> : <Copy size={13} />}
      onClick={handleCopy}
    >
      {copied ? 'Copied' : 'Copy TSX'}
    </SButton>
  );
};

interface SampleApRow {
  key: string;
  name: string;
  model: string;
  status: DeviceStatusType;
  ip: string;
  clients: number;
}

const SAMPLE_APS: SampleApRow[] = [
  { key: 'ap-1', name: 'EAP650-Lobby-01', model: 'EAP650', status: 'connected', ip: '192.168.10.21', clients: 38 },
  { key: 'ap-2', name: 'EAP650-Conf-02', model: 'EAP650', status: 'connected', ip: '192.168.10.22', clients: 24 },
  { key: 'ap-3', name: 'EAP610-Yard-03', model: 'EAP610-Outdoor', status: 'heartbeat-missed', ip: '192.168.10.35', clients: 4 },
];

const SAMPLE_PORTS_1: SPortItem[] = Array.from({ length: 10 }, (_, idx) => ({
  id: idx + 1,
  type: idx >= 8 ? 'sfp' : 'rj45',
  status: idx >= 8 ? '10g' : idx < 5 ? '2.5g' : 'disconnected',
  badges: idx < 3 ? ['poe'] : idx === 8 ? ['uplink'] : undefined,
}));

const SAMPLE_PORTS_2: SPortItem[] = Array.from({ length: 8 }, (_, idx) => ({
  id: idx + 1,
  type: 'rj45',
  status: idx < 4 ? '1g' : 'disconnected',
}));

const SAMPLE_SWITCHES: SSwitchPortDevice[] = [
  { id: 'sw-1', name: 'CTOOffice_Switch_1', model: 'SG3210XHP-M2', ports: SAMPLE_PORTS_1 },
  { id: 'sw-2', name: 'SalesDept_Switch_3', model: 'SG2008P', ports: SAMPLE_PORTS_2 },
];

const MASTER_ITEMS = [
  { key: 'vlan-1', title: 'Default (VLAN 1)', subtitle: '192.168.0.1/24', badge: <STag color="green">Active</STag> },
  { key: 'vlan-100', title: 'interface-vlan100', subtitle: '192.168.100.1/24', badge: <STag color="blue">Staff</STag> },
  { key: 'vlan-200', title: 'Guest_VLAN_200', subtitle: '192.168.200.1/24', badge: <STag color="orange">Isolated</STag> },
];

const SAMPLE_CLOUD_ORGS: SCloudOrgItem[] = [
  {
    id: 'org-office',
    name: 'Omada Controller_office',
    tier: 'Standard',
    sitesCount: 3,
    devicesCount: 6,
    alertDevicesCount: 6,
    alertsCount: 0,
    services: ['central', 'network', 'guard'],
    favorite: true,
  },
  {
    id: 'org-msp',
    name: '26-PD-CBC-MSP',
    tier: 'Standard',
    isMsp: true,
    customersCount: 1,
    devicesCount: null,
    alertsCount: null,
    services: ['network'],
  },
  {
    id: 'org-f84012',
    name: 'Omada Controller_F84012',
    tier: 'Essentials',
    sitesCount: 1,
    devicesCount: 0,
    alertsCount: 0,
    services: ['network'],
  },
  {
    id: 'org-f7e493',
    name: 'Omada Controller_F7E493',
    tier: 'Essentials',
    sitesCount: 0,
    devicesCount: 0,
    alertsCount: 0,
    services: ['guard'],
  },
];

const SAMPLE_CENTRAL_SITES: SCentralSiteRow[] = [
  {
    id: 'site-123',
    name: '123',
    health: 'no-data',
    region: 'United States',
    alerts: 0,
    switches: [0, 0, 0],
    aps: [0, 1, 0],
    cameras: [2, 0],
    clients: 0,
    coordinates: [24, 42],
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
    alerts: 1,
    switches: [0, 1, 0],
    aps: [0, 0, 0],
    cameras: [1, 1],
    clients: 6,
    coordinates: [34, 64],
  },
];

export const BlocksSection: React.FC = () => {
  const { toast } = useOmadaFeedback();

  // 1. SEmulatorShell Global / Site + extraNavItems demo
  const [shellScope, setShellScope] = useState<'site' | 'global'>('site');
  const [shellNavKey, setShellNavKey] = useState('dashboard');
  const [injectCustomNav, setInjectCustomNav] = useState(true);

  // 2. SFilterTableBlock + SDetailInspectorDrawer
  const [tableSearch, setTableSearch] = useState('');
  const [selectedAp, setSelectedAp] = useState<SampleApRow | null>(null);

  // 3. SInlineRuleEditorLayout + SAclRuleBuilder
  const [ruleDesc, setRuleDesc] = useState('Block_Guest_To_Core');
  const [rulePolicy, setRulePolicy] = useState<SAclPolicy>('Deny');
  const [ruleSource, setRuleSource] = useState<SAclEndpointValue>({ type: 'Network', items: ['Guest_VLAN_200'] });
  const [ruleDest, setRuleDest] = useState<SAclEndpointValue>({ type: 'IP Group', items: ['ip-1'] });

  // 4. SMasterDetailSplitBlock
  const [masterKey, setMasterKey] = useState('vlan-100');

  // 5. SWizardModal
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardName, setWizardName] = useState('Branch_Guest_SSID');

  // 6. SSwitchPortPicker
  const [portMap, setPortMap] = useState<Record<string, number[]>>({ 'sw-1': [1, 2, 9] });

  // 7. STopologyCanvas (WebGL2 SDF Particle Traffic Flow + Declarative Seed)
  const [topoLayout, setTopoLayout] = useState<TopologyLayoutMode>('horizontal');
  const [topoTrafficFlow, setTopoTrafficFlow] = useState(true);
  const [topoPalette, setTopoPalette] = useState<TopologyTrafficPalette>('omada-emerald');
  const [topoIconMode, setTopoIconMode] = useState<TopologyIconMode>('omada');

  // 8. Cloud Portal & CBC Central Overview Blocks
  const [cloudOrgs, setCloudOrgs] = useState<SCloudOrgItem[]>(SAMPLE_CLOUD_ORGS);
  const [centralSites, setCentralSites] = useState<SCentralSiteRow[]>(SAMPLE_CENTRAL_SITES);
  const [centralHealth, setCentralHealth] = useState<SHealthFilterTone>('all');

  const filteredAps = SAMPLE_APS.filter(
    (d) =>
      !tableSearch.trim() ||
      d.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
      d.ip.includes(tableSearch),
  );

  return (
    <div className="space-y-6">
      <SPageHeader
        title="Reusable Omada Blocks"
        description="High-reuse multi-component compositions for rapid PRD prototypes (bundled directly in @chenyqthu/omada-ui-kit)"
      />

      {/* Block 1: SEmulatorShell scope="site" | "global" & extraNavItems */}
      <SCard
        title="SEmulatorShell (Site / Global Scope + Incremental Nav Injection)"
        subtitle="Switch between Official Site View and Global Organization View, or inject custom PRD routes with extraNavItems."
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <Radio.Group
              size="small"
              value={shellScope}
              onChange={(e) => {
                setShellScope(e.target.value);
                setShellNavKey('dashboard');
              }}
            >
              <Radio.Button value="site">Site View ({EMULATOR_NAV_GROUPS.length} sections)</Radio.Button>
              <Radio.Button value="global">Global View ({EMULATOR_GLOBAL_NAV_GROUPS.length} sections)</Radio.Button>
            </Radio.Group>
            <Checkbox
              checked={injectCustomNav}
              onChange={(e) => setInjectCustomNav(e.target.checked)}
            >
              Inject PRD Item
            </Checkbox>
            <CopyCodeButton
              title="SEmulatorShell"
              code={`<SEmulatorShell\n  scope="${shellScope}"\n  activeKey={activeKey}\n  onSelect={setActiveKey}\n  extraNavItems={[{\n    groupKey: 'monitoring',\n    item: { key: 'ap-sla', label: 'AP SLA Monitor', iconName: 'sidebar-icon-icon-ai-monitor-off', activeIconName: 'sidebar-icon-icon-ai-monitor-on' }\n  }]}\n>\n  {children}\n</SEmulatorShell>`}
            />
          </div>
        }
      >
        <div className="overflow-hidden rounded-lg border border-[var(--omada-border-divider)]">
          <SEmulatorShell
            embedded
            scope={shellScope}
            activeKey={shellNavKey}
            onSelect={setShellNavKey}
            extraNavItems={
              injectCustomNav
                ? [
                    {
                      groupKey: shellScope === 'global' ? 'operations' : 'monitoring',
                      item: {
                        key: 'ap-sla',
                        label: 'AP SLA Monitor',
                        iconName: 'sidebar-icon-icon-ai-monitor-off',
                        activeIconName: 'sidebar-icon-icon-ai-monitor-on',
                        badge: 'NEW',
                      },
                    },
                  ]
                : undefined
            }
          >
            <div className="p-5 pr-9">
              <SPageHeader
                title={`Preview Context: ${shellScope === 'global' ? 'Global View' : 'Site View'} / ${shellNavKey}`}
                description="Rendered inside embedded SEmulatorShell with full Light/Dark theme parity."
              />
            </div>
          </SEmulatorShell>
        </div>
      </SCard>

      {/* Block 2 & 3: SFilterTableBlock + SDetailInspectorDrawer */}
      <SCard
        title="SFilterTableBlock + SDetailInspectorDrawer"
        subtitle="Toolbar + search + <|| quick-drawer clearance + STable paired with a 2-stage (420px <-> 1040px) detail inspector drawer."
        extra={
          <CopyCodeButton
            title="SFilterTableBlock"
            code={`<SFilterTableBlock\n  title="Managed Access Points"\n  searchPlaceholder="Search AP or IP"\n  searchValue={search}\n  onSearchChange={setSearch}\n  primaryAction={<SButton variant="primary">Add AP</SButton>}\n  tableProps={{ rowKey: 'key', dataSource: rows, columns }}\n/>`}
          />
        }
      >
        <SFilterTableBlock<SampleApRow>
          title="Managed Access Points"
          subtitle="Click any row to open SDetailInspectorDrawer"
          searchPlaceholder="Search AP name or IP"
          searchValue={tableSearch}
          onSearchChange={setTableSearch}
          primaryAction={
            <SButton
              variant="primary"
              icon={<Plus size={14} />}
              onClick={() => setSelectedAp(SAMPLE_APS[0])}
            >
              Inspect First AP
            </SButton>
          }
          tableProps={{
            rowKey: 'key',
            dataSource: filteredAps,
            pagination: false,
            onRow: (row) => ({
              onClick: () => setSelectedAp(row),
              style: { cursor: 'pointer' },
            }),
            columns: [
              { title: 'Device Name', dataIndex: 'name', key: 'name' },
              { title: 'Model', dataIndex: 'model', key: 'model' },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                render: (status: DeviceStatusType) => <SDeviceStatus status={status} />,
              },
              { title: 'IP Address', dataIndex: 'ip', key: 'ip' },
              { title: 'Clients', dataIndex: 'clients', key: 'clients' },
            ],
          }}
        />

        <SDetailInspectorDrawer
          open={Boolean(selectedAp)}
          onClose={() => setSelectedAp(null)}
          title={selectedAp?.name ?? ''}
          subtitle={selectedAp?.model}
          status={selectedAp?.status}
          tabs={
            selectedAp
              ? [
                  {
                    key: 'overview',
                    label: 'Overview',
                    content: (
                      <SDescriptions
                        column={1}
                        items={[
                          { key: 'ip', label: 'IP Address', children: selectedAp.ip },
                          { key: 'clients', label: 'Clients', children: selectedAp.clients },
                        ]}
                      />
                    ),
                  },
                  {
                    key: 'ports',
                    label: 'Ports',
                    content: <SPortPanel ports={SAMPLE_PORTS_2} />,
                  },
                ]
              : undefined
          }
        />
      </SCard>

      {/* Block 4: SInlineRuleEditorLayout + SInlineFormRow + SAclRuleBuilder */}
      <SCard
        title="SInlineRuleEditorLayout + SAclRuleBuilder"
        subtitle="Full-pane rule editor header, 210px label form rows, visual Source -> Destination dual-card builder, and footer actions."
        extra={
          <CopyCodeButton
            title="SInlineRuleEditorLayout"
            code={`<SInlineRuleEditorLayout title="Create New Rule" onBack={onBack} onSubmit={onSubmit}>\n  <SInlineFormRow label="Description"><SInput value={desc} onChange={...} /></SInlineFormRow>\n  <SInlineFormRow label="Rule"><SAclRuleBuilder policy={policy} source={source} destination={dest} ... /></SInlineFormRow>\n</SInlineRuleEditorLayout>`}
          />
        }
      >
        <SInlineRuleEditorLayout
          title="Create New Security Policy"
          onBack={() => toast.info('Back clicked')}
          onHelpClick={() => toast.info('ACL policy evaluation help')}
          onSubmit={() => toast.success(`Saved policy "${ruleDesc}" (${rulePolicy})`)}
        >
          <SInlineFormRow label="Description" htmlFor="block-rule-desc">
            <SInput
              id="block-rule-desc"
              value={ruleDesc}
              onChange={(e) => setRuleDesc(e.target.value)}
              style={{ width: 350 }}
            />
          </SInlineFormRow>
          <SInlineFormRow label="Policy">
            <Radio.Group
              value={rulePolicy}
              onChange={(e) => setRulePolicy(e.target.value as SAclPolicy)}
            >
              <Radio value="Deny">Deny</Radio>
              <Radio value="Permit">Permit</Radio>
            </Radio.Group>
          </SInlineFormRow>
          <SInlineFormRow label="Rule" tooltip="Source -> Policy -> Destination traffic rule">
            <SAclRuleBuilder
              policy={rulePolicy}
              source={ruleSource}
              onSourceChange={setRuleSource}
              destination={ruleDest}
              onDestinationChange={setRuleDest}
              sourceTypeOptions={[{ value: 'Network', label: 'Network' }]}
              destinationTypeOptions={[{ value: 'IP Group', label: 'IP Group', creatable: true }]}
              getItemsForType={(t) =>
                t === 'Network'
                  ? [
                      { value: 'Default', label: 'Default' },
                      { value: 'Guest_VLAN_200', label: 'Guest_VLAN_200' },
                    ]
                  : [
                      { value: 'IPGroup_Any', label: 'IPGroup_Any' },
                      { value: 'ip-1', label: 'ip-1' },
                    ]
              }
            />
          </SInlineFormRow>
        </SInlineRuleEditorLayout>
      </SCard>

      {/* Block 5: SMasterDetailSplitBlock */}
      <SCard
        title="SMasterDetailSplitBlock"
        subtitle="Searchable left master list paired with a flexible right detail panel (VLANs, Switch Profiles, Diagnostic Nodes)."
        extra={
          <CopyCodeButton
            title="SMasterDetailSplitBlock"
            code={`<SMasterDetailSplitBlock\n  masterTitle="LAN Networks"\n  searchable\n  items={items}\n  activeKey={activeKey}\n  onSelect={setActiveKey}\n  detailTitle="Network Configuration"\n>\n  {detailContent}\n</SMasterDetailSplitBlock>`}
          />
        }
      >
        <SMasterDetailSplitBlock
          masterTitle="LAN Networks"
          searchable
          items={MASTER_ITEMS}
          activeKey={masterKey}
          onSelect={setMasterKey}
          detailTitle={MASTER_ITEMS.find((i) => i.key === masterKey)?.title}
        >
          <SDescriptions
            column={1}
            items={[
              { key: 'subnet', label: 'Gateway / Subnet', children: MASTER_ITEMS.find((i) => i.key === masterKey)?.subtitle },
              { key: 'dhcp', label: 'DHCP Server', children: 'Enabled · Lease 120 mins' },
            ]}
          />
        </SMasterDetailSplitBlock>
      </SCard>

      {/* Block 6: SWizardModal + SSwitchPortPicker */}
      <SCard
        title="SWizardModal & SSwitchPortPicker"
        subtitle="Multi-step setup wizard modal and interactive multi-switch physical port selector."
        extra={
          <div className="flex items-center gap-2">
            <SButton
              variant="primary"
              icon={<Wand2 size={14} />}
              onClick={() => setWizardOpen(true)}
            >
              Launch Setup Wizard
            </SButton>
            <CopyCodeButton
              title="SSwitchPortPicker"
              code={`<SSwitchPortPicker switches={switches} value={portMap} onChange={setPortMap} />`}
            />
          </div>
        }
      >
        <SSwitchPortPicker
          switches={SAMPLE_SWITCHES}
          value={portMap}
          onChange={setPortMap}
        />

        <SWizardModal
          open={wizardOpen}
          title="Quick Wireless Provisioning"
          onCancel={() => setWizardOpen(false)}
          onFinish={() => {
            toast.success(`Provisioned SSID "${wizardName}"`);
            setWizardOpen(false);
          }}
          steps={[
            {
              key: 'ssid',
              title: 'SSID Basics',
              content: (
                <div className="space-y-3">
                  <div className="text-sm text-[var(--omada-text-secondary)]">
                    Enter the wireless network name for this floor:
                  </div>
                  <SInput
                    aria-label="Wizard SSID Name"
                    value={wizardName}
                    onChange={(e) => setWizardName(e.target.value)}
                  />
                </div>
              ),
              canProceed: wizardName.trim().length > 0,
            },
            {
              key: 'review',
              title: 'Review & Deploy',
              content: (
                <SDescriptions
                  column={1}
                  items={[
                    { key: 'name', label: 'SSID Name', children: wizardName },
                    { key: 'band', label: 'Bands', children: '2.4 GHz · 5 GHz · 6 GHz' },
                  ]}
                />
              ),
            },
          ]}
        />
      </SCard>

      {/* Block 7: STopologyCanvas (Declarative YAML/Graph + WebGL2 SDF Particle Traffic Flow) */}
      <SCard
        title="STopologyCanvas (Declarative YAML/Graph + WebGL2 SDF Particle Traffic Flow)"
        subtitle="Zero-coordinate hierarchical + overlay layout (MC-LAG, STP-blocked ring, multi-WAN), 4 traffic palettes, and Omada Hardware vs Generic Symbols."
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-[var(--omada-text-secondary)]">
              <span>Traffic Flow</span>
              <SSwitch
                size="small"
                checked={topoTrafficFlow}
                onChange={setTopoTrafficFlow}
              />
            </div>
            <Radio.Group
              size="small"
              value={topoPalette}
              onChange={(e) => setTopoPalette(e.target.value as TopologyTrafficPalette)}
            >
              <Radio.Button value="omada-emerald">omada-emerald</Radio.Button>
              <Radio.Button value="unifi-cyber">unifi-cyber</Radio.Button>
              <Radio.Button value="thermal-load">thermal-load</Radio.Button>
              <Radio.Button value="brand-accent">brand-accent</Radio.Button>
            </Radio.Group>
            <Radio.Group
              size="small"
              value={topoLayout}
              onChange={(e) => setTopoLayout(e.target.value as TopologyLayoutMode)}
            >
              <Radio.Button value="horizontal">Horizontal</Radio.Button>
              <Radio.Button value="vertical">Vertical</Radio.Button>
            </Radio.Group>
            <Radio.Group
              size="small"
              value={topoIconMode}
              onChange={(e) => setTopoIconMode(e.target.value as TopologyIconMode)}
            >
              <Radio.Button value="omada">Omada Hardware</Radio.Button>
              <Radio.Button value="generic">Generic Symbols</Radio.Button>
            </Radio.Group>
            <CopyCodeButton
              title="STopologyCanvas"
              code={`<STopologyCanvas\n  graph={ENTERPRISE_HA_TOPOLOGY_SEED}\n  layout="${topoLayout}"\n  showTrafficFlow={${topoTrafficFlow}}\n  trafficPalette="${topoPalette}"\n  iconMode="${topoIconMode}"\n  height={600}\n/>`}
            />
          </div>
        }
      >
        <STopologyCanvas
          graph={ENTERPRISE_HA_TOPOLOGY_SEED}
          layout={topoLayout}
          onLayoutChange={setTopoLayout}
          showTrafficFlow={topoTrafficFlow}
          onShowTrafficFlowChange={setTopoTrafficFlow}
          trafficPalette={topoPalette}
          onTrafficPaletteChange={setTopoPalette}
          iconMode={topoIconMode}
          onIconModeChange={setTopoIconMode}
          height={600}
        />
      </SCard>

      {/* Block 8: SCloudOrgManagerBlock (Omada Cloud Portal) */}
      <SCard
        title="SCloudOrgManagerBlock (Omada Cloud Portal Organizations)"
        subtitle="4-column organization card grid with wireframe tier/MSP tags, device alert pills, service quick-launch footers, and dense table view."
        extra={
          <CopyCodeButton
            title="SCloudOrgManagerBlock"
            code={`<SCloudOrgManagerBlock\n  agentId="portal.orgs"\n  organizations={orgs}\n  onAddClick={openAddModal}\n  onLaunchOrg={(org, svc) => launch(org, svc)}\n/>`}
          />
        }
      >
        <SCloudOrgManagerBlock
          organizations={cloudOrgs}
          onAddClick={() => toast.info('Add Organization clicked')}
          onToggleFavorite={(id, nextFav) =>
            setCloudOrgs((prev) =>
              prev.map((o) => (o.id === id ? { ...o, favorite: nextFav } : o)),
            )
          }
          onLaunchOrg={(org, svc) =>
            toast.info(`Launching ${org.name} (${(svc ?? 'network').toUpperCase()})`)
          }
        />
      </SCard>

      {/* Block 9: SCentralSiteOverviewBlock + SHealthFilterBar (Omada Central / Network Overview) */}
      <SCard
        title="SCentralSiteOverviewBlock + SHealthFilterBar (Central / Network Multi-Site Overview)"
        subtitle="Hardware KPI summary strip, Site List / Site Map tabs, segmented health filter bar, and converged Network + Guard action buttons."
        extra={
          <CopyCodeButton
              title="SCentralSiteOverviewBlock"
              code={`<SCentralSiteOverviewBlock\n  agentId="central.sites"\n  mode="central"\n  sites={sites}\n  healthFilter={health}\n  onHealthFilterChange={setHealth}\n  onLaunchSiteService={(site, svc) => launch(site, svc)}\n/>`}
            />
        }
      >
        <SCentralSiteOverviewBlock
          mode="central"
          sites={centralSites}
          healthFilter={centralHealth}
          onHealthFilterChange={setCentralHealth}
          onToggleFavorite={(siteId, nextFav) =>
            setCentralSites((prev) =>
              prev.map((s) => (s.id === siteId ? { ...s, favorite: nextFav } : s)),
            )
          }
          onAddSite={() => toast.info('Add New Site clicked')}
          onSelectSite={(site) => toast.info(`Inspecting site "${site.name}"`)}
          onLaunchSiteService={(site, svc) =>
            toast.info(`Launching ${svc.toUpperCase()} for ${site.name}`)
          }
        />
      </SCard>
    </div>
  );
};
