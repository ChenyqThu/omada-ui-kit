import React, { useMemo, useState } from 'react';
import '@chenyqthu/omada-ui-kit/style.css';
import {
  OmadaAgentProvider,
  OmadaProvider,
  SButton,
  SCard,
  SDescriptions,
  SDetailInspectorDrawer,
  SDeviceStatus,
  SDonutChart,
  SEmulatorShell,
  SIcon,
  SInput,
  SPageHeader,
  SProductImage,
  SRadioGroup,
  SSelect,
  SSwitch,
  STag,
  STopologyCanvas,
  useOmadaAgentAction,
  useOmadaTheme,
  type DeviceStatusType,
  type OmadaProductName,
  type SDescriptionItem,
  type SDonutChartDatum,
  type TopologyHealthFilter,
  type TopologyNodeData,
} from '@chenyqthu/omada-ui-kit';

type TopologyPreset = 'enterprise-ha' | 'site-tree';
type TrafficPalette = 'omada-emerald' | 'unifi-cyber' | 'thermal-load' | 'brand-accent';
type IconMode = 'auto' | 'omada' | 'generic';

interface InspectedDeviceRecord {
  id: string;
  name: string;
  model: string;
  productSlug: OmadaProductName;
  status: DeviceStatusType;
  ip: string;
  mac: string;
  zone: string;
  uplink: string;
  throughput: string;
  poeBudget?: string;
  badges: string[];
}

const ENTERPRISE_GRAPH = {
  schemaVersion: 1 as const,
  meta: {
    title: 'Enterprise Campus 10G Wi-Fi 7 & VIGI High-Availability Topology',
    subtitle: 'Dual-WAN failover, 20G MC-LAG aggregation, RSTP ring protection, and WebGL2 SDF traffic flows.',
    brand: 'omada' as const,
    layout: 'horizontal' as const,
    iconMode: 'auto' as const,
    traffic: { enabled: true, palette: 'omada-emerald' as const },
  },
  zones: [
    { id: 'core', label: 'Core & Security Gateway' },
    { id: 'campus-1f', label: '1F Open Office · Wi-Fi 7' },
    { id: 'surveillance', label: 'VIGI PoE Surveillance & Storage' },
  ],
  nodes: [
    { id: 'isp-fiber', role: 'internet', label: 'ISP 10G Dedicated Fiber', icon: 'generic/isp-cloud', ip: '203.0.113.1', status: 'connected' as const, badges: ['Primary WAN', '10G'] },
    { id: 'isp-backup', role: 'internet', label: 'Backup 5G / Broadband', icon: 'generic/isp-cloud', ip: '198.51.100.1', status: 'connected' as const, badges: ['Failover'] },
    { id: 'gw-core', role: 'gateway', label: 'HQ-Core-ER8411', model: 'ER8411', ip: '10.0.0.1', zone: 'core', status: 'connected' as const, badges: ['10G SFP+', 'IPS/IDS'] },
    { id: 'ctrl-oc300', role: 'controller', label: 'Omada OC300', model: 'OC300', ip: '10.0.0.10', zone: 'core', status: 'connected' as const, badges: ['SDN v6.4'] },
    { id: 'sw-core', role: 'core-switch', label: 'Core-Agg-SX3016F', model: 'SX3016F', ip: '10.0.0.2', zone: 'core', stackCount: 2, status: 'connected' as const, badges: ['2× Stack', 'L3 Core'] },
    { id: 'sw-floor1', role: 'poe-switch', label: '1F-Access-SG3428XMP', model: 'SG3428XMP', ip: '10.0.10.2', zone: 'campus-1f', poeBudget: '248W / 384W', status: 'connected' as const, badges: ['PoE++', '10G Uplink'] },
    { id: 'sw-security', role: 'poe-switch', label: 'Sec-Access-SG2428P', model: 'SG2428P', ip: '10.0.20.2', zone: 'surveillance', poeBudget: '162W / 250W', status: 'connected' as const, badges: ['VLAN 20'] },
    { id: 'ap-lobby', role: 'ap', label: '1F-Atrium-EAP783', model: 'EAP783', ip: '10.0.10.21', zone: 'campus-1f', status: 'connected' as const, badges: ['Wi-Fi 7', '6GHz 320MHz'] },
    { id: 'ap-office', role: 'ap', label: '1F-R&D-EAP773', model: 'EAP773', ip: '10.0.10.22', zone: 'campus-1f', status: 'connected' as const, badges: ['Wi-Fi 7', '10G PoE'] },
    { id: 'ap-plaza', role: 'outdoor-ap', label: 'Plaza-EAP775-Out', model: 'EAP775-Outdoor', ip: '10.0.10.23', zone: 'campus-1f', status: 'warning' as const, badges: ['Outdoor', 'High Load'] },
    { id: 'clients-corp', role: 'client-group', label: 'Corp Wi-Fi 7 Clients', icon: 'client/laptop', count: 68, status: 'connected' as const, badges: ['68 Active'] },
    { id: 'clients-guest', role: 'client-group', label: 'Guest & Mobile Devices', icon: 'client/iphone', count: 42, status: 'connected' as const, badges: ['42 Active'] },
    { id: 'nvr-main', role: 'nvr', label: 'VIGI-NVR4032H', model: 'NVR4032H', ip: '10.0.20.10', zone: 'surveillance', status: 'connected' as const, badges: ['32-Ch 4K'] },
    { id: 'cam-group', role: 'camera', label: 'VIGI 4K PoE Cameras', model: 'camera-1', count: 16, zone: 'surveillance', status: 'connected' as const, badges: ['16× IPC'] },
    { id: 'nas-backup', role: 'nas', label: 'Offsite Backup NAS', icon: 'generic/nas', ip: '10.0.20.50', zone: 'surveillance', status: 'connected' as const, badges: ['Generic NAS'] },
  ],
  links: [
    { from: 'isp-fiber', to: 'gw-core', fromPort: 'PON 10G', toPort: 'WAN1 SFP+', medium: 'fiber' as const, speed: '10 Gbps', traffic: { rxMbps: 4200, txMbps: 950 } },
    { from: 'isp-backup', to: 'gw-core', fromPort: '5G CPE', toPort: 'WAN2 2.5G', medium: 'wired' as const, speed: '2.5 Gbps', traffic: { rxMbps: 8, txMbps: 3 } },
    { from: 'gw-core', to: 'ctrl-oc300', fromPort: 'Port 8', toPort: 'ETH1', medium: 'wired' as const, speed: '1 Gbps', vlan: [1], traffic: { rxMbps: 18, txMbps: 14 } },
    { from: 'gw-core', to: 'sw-core', fromPort: 'SFP+ 1-2', toPort: 'LAG 1 (1/0/1-2)', medium: 'mclag' as const, speed: '20 Gbps', vlan: [1, 10, 20, 30], traffic: { rxMbps: 6400, txMbps: 1920 } },
    { from: 'sw-core', to: 'sw-floor1', fromPort: 'SFP+ 5-6', toPort: 'SFP+ 25-26', medium: 'mclag' as const, speed: '20 Gbps', vlan: [10, 30], traffic: { rxMbps: 5300, txMbps: 1480 } },
    { from: 'sw-core', to: 'sw-security', fromPort: 'SFP+ 8', toPort: 'SFP+ 25', medium: 'fiber' as const, speed: '10 Gbps', vlan: [20], traffic: { rxMbps: 1280, txMbps: 240 } },
    { from: 'sw-floor1', to: 'sw-security', fromPort: 'SFP+ 28', toPort: 'SFP+ 28', medium: 'stp-blocked' as const, speed: '10 Gbps', vlan: [10, 20], traffic: { rxMbps: 0, txMbps: 0, status: 'blocked' as const } },
    { from: 'sw-floor1', to: 'ap-lobby', fromPort: 'Port 1', toPort: '10G PoE++', medium: 'wired' as const, speed: '10 Gbps', poe: true, vlan: [10, 30], traffic: { rxMbps: 2150, txMbps: 490 } },
    { from: 'sw-floor1', to: 'ap-office', fromPort: 'Port 2', toPort: '10G PoE++', medium: 'wired' as const, speed: '10 Gbps', poe: true, vlan: [10], traffic: { rxMbps: 1680, txMbps: 620 } },
    { from: 'sw-floor1', to: 'ap-plaza', fromPort: 'Port 3', toPort: '2.5G PoE+', medium: 'wired' as const, speed: '2.5 Gbps', poe: true, vlan: [30], traffic: { rxMbps: 1750, txMbps: 340, status: 'congested' as const } },
    { from: 'ap-lobby', to: 'clients-corp', medium: 'wireless' as const, band: '6GHz MLO', ssid: 'Omada-Corp-7', speed: '5.8 Gbps', traffic: { rxMbps: 1840, txMbps: 410 } },
    { from: 'ap-office', to: 'clients-guest', medium: 'wireless' as const, band: '5GHz', ssid: 'Omada-Guest', speed: '2.4 Gbps', traffic: { rxMbps: 640, txMbps: 190 } },
    { from: 'sw-security', to: 'nvr-main', fromPort: 'Port 1', toPort: 'LAN1', medium: 'wired' as const, speed: '2.5 Gbps', vlan: [20], traffic: { rxMbps: 480, txMbps: 95 } },
    { from: 'sw-security', to: 'cam-group', fromPort: 'Ports 5-20', toPort: 'PoE+', medium: 'wired' as const, speed: '1 Gbps', poe: true, vlan: [20], traffic: { rxMbps: 620, txMbps: 35 } },
    { from: 'sw-security', to: 'nas-backup', fromPort: 'Port 2', toPort: '10G NIC', medium: 'fiber' as const, speed: '10 Gbps', vlan: [20], traffic: { rxMbps: 890, txMbps: 720 } },
  ],
};

const SITE_TREE: TopologyNodeData = {
  id: 'internet',
  name: 'Internet (10G Dual-WAN)',
  kind: 'internet',
  productSlug: 'internet',
  status: 'connected',
  healthBucket: 'good',
  statusDotTone: 'good',
  network: 'All',
  children: [
    {
      id: 'gw-er8411',
      name: 'HQ-Core-ER8411',
      kind: 'device',
      category: 'gateway',
      productSlug: 'er8411',
      status: 'connected',
      healthBucket: 'good',
      statusDotTone: 'good',
      ip: '10.0.0.1',
      mac: '00-1D-0F-03-27-B7',
      model: 'ER8411 v1.0',
      network: 'core',
      portLabel: 'WAN1 SFP+',
      speedLabel: '10 Gbps',
      medium: 'fiber',
      traffic: { rxMbps: 5400, txMbps: 1650, status: 'normal' },
      collapsible: true,
      children: [
        {
          id: 'sw-sx3016f',
          name: 'Core-Agg-SX3016F',
          kind: 'device',
          category: 'switch',
          productSlug: 'sx3016f',
          status: 'connected',
          healthBucket: 'good',
          statusDotTone: 'good',
          ip: '10.0.0.2',
          mac: '0C-EF-15-4E-90-95',
          model: 'SX3016F (2× Stack)',
          network: 'core',
          portLabel: 'LAG 1',
          speedLabel: '20 Gbps MC-LAG',
          medium: 'mclag',
          stackCount: 2,
          traffic: { rxMbps: 6400, txMbps: 1920, status: 'normal' },
          collapsible: true,
          children: [
            {
              id: 'sw-sg3428xmp',
              name: '1F-Access-SG3428XMP',
              kind: 'device',
              category: 'switch',
              productSlug: 'sg3428xmp',
              status: 'connected',
              healthBucket: 'good',
              statusDotTone: 'good',
              ip: '10.0.10.2',
              mac: '0C-EF-15-EF-B9-10',
              model: 'SG3428XMP',
              network: 'campus-1f',
              portLabel: 'SFP+ 25-26',
              speedLabel: '20 Gbps MC-LAG',
              medium: 'mclag',
              poeBudget: '248W / 384W',
              traffic: { rxMbps: 5300, txMbps: 1480, status: 'normal' },
              collapsible: true,
              children: [
                {
                  id: 'ap-eap783',
                  name: '1F-Atrium-EAP783',
                  kind: 'device',
                  category: 'ap',
                  productSlug: 'eap783',
                  status: 'connected',
                  healthBucket: 'good',
                  statusDotTone: 'good',
                  ip: '10.0.10.21',
                  mac: 'A8-29-48-D0-7B-10',
                  model: 'EAP783 Wi-Fi 7',
                  network: 'campus-1f',
                  ssid: 'Omada-Corp-7',
                  portLabel: 'Port 1',
                  speedLabel: '10 Gbps PoE++',
                  medium: 'wired',
                  poe: true,
                  traffic: { rxMbps: 2150, txMbps: 490, status: 'normal' },
                  children: [
                    {
                      id: 'client-macbook',
                      name: 'Corp-MacBook-Pro',
                      kind: 'client',
                      clientIcon: 'macbook',
                      status: 'connected',
                      healthBucket: 'good',
                      statusDotTone: 'good',
                      ip: '10.0.10.118',
                      mac: '8C-9F-2A-11-4B-09',
                      network: 'campus-1f',
                      ssid: 'Omada-Corp-7',
                      medium: 'wireless',
                      traffic: { rxMbps: 1840, txMbps: 410, status: 'normal' },
                    },
                  ],
                },
                {
                  id: 'ap-eap775',
                  name: 'Plaza-EAP775-Out',
                  kind: 'device',
                  category: 'ap',
                  productSlug: 'eap775-outdoor-1-0',
                  status: 'connected',
                  healthBucket: 'fair',
                  statusDotTone: 'poor',
                  ip: '10.0.10.23',
                  mac: '00-FF-00-38-95-10',
                  model: 'EAP775-Outdoor',
                  network: 'campus-1f',
                  ssid: 'Omada-Guest',
                  portLabel: 'Port 3',
                  speedLabel: '2.5 Gbps PoE+',
                  medium: 'wired',
                  poe: true,
                  traffic: { rxMbps: 1750, txMbps: 340, status: 'congested' },
                },
              ],
            },
            {
              id: 'sw-sg2428p',
              name: 'Sec-Access-SG2428P',
              kind: 'device',
              category: 'switch',
              productSlug: 'sg2428p-un-5-40',
              status: 'connected',
              healthBucket: 'good',
              statusDotTone: 'good',
              ip: '10.0.20.2',
              mac: '00-FF-00-1B-57-93',
              model: 'SG2428P',
              network: 'surveillance',
              portLabel: 'SFP+ 25',
              speedLabel: '10 Gbps',
              medium: 'fiber',
              poeBudget: '162W / 250W',
              traffic: { rxMbps: 1280, txMbps: 240, status: 'normal' },
              children: [
                {
                  id: 'nvr-4032h',
                  name: 'VIGI-NVR4032H',
                  kind: 'device',
                  category: 'olt',
                  productSlug: 'vigi-nvr2016h',
                  status: 'connected',
                  healthBucket: 'good',
                  statusDotTone: 'good',
                  ip: '10.0.20.10',
                  mac: '00-FF-00-16-B6-3E',
                  model: 'NVR4032H',
                  network: 'surveillance',
                  portLabel: 'Port 1',
                  speedLabel: '2.5 Gbps',
                  medium: 'wired',
                  traffic: { rxMbps: 480, txMbps: 95, status: 'normal' },
                },
              ],
            },
          ],
        },
        {
          id: 'ctrl-oc300-tree',
          name: 'Omada OC300',
          kind: 'controller',
          productSlug: 'controller',
          status: 'connected',
          healthBucket: 'good',
          statusDotTone: 'good',
          ip: '10.0.0.10',
          mac: '50-91-E3-AA-10-01',
          model: 'OC300 SDN v6.4',
          network: 'core',
          portLabel: 'Port 8',
          speedLabel: '1 Gbps',
          medium: 'wired',
          traffic: { rxMbps: 18, txMbps: 14, status: 'normal' },
        },
      ],
    },
  ],
};

const DEVICE_DETAILS_BY_NAME: Record<string, InspectedDeviceRecord> = {
  'HQ-Core-ER8411': {
    id: 'gw-core',
    name: 'HQ-Core-ER8411',
    model: 'ER8411 v1.0',
    productSlug: 'er8411',
    status: 'connected',
    ip: '10.0.0.1',
    mac: '00-1D-0F-03-27-B7',
    zone: 'Core & Security Gateway',
    uplink: 'WAN1 SFP+ · 10 Gbps Fiber',
    throughput: '4.20 Gbps Rx / 950 Mbps Tx',
    badges: ['10G SFP+', 'Dual-WAN', 'IPS/IDS'],
  },
  'Core-Agg-SX3016F': {
    id: 'sw-core',
    name: 'Core-Agg-SX3016F',
    model: 'SX3016F (2× Stack)',
    productSlug: 'sx3016f',
    status: 'connected',
    ip: '10.0.0.2',
    mac: '0C-EF-15-4E-90-95',
    zone: 'Core & Security Gateway',
    uplink: 'LAG 1 (1/0/1-2) · 20 Gbps MC-LAG',
    throughput: '6.40 Gbps Rx / 1.92 Gbps Tx',
    badges: ['2× Stack', 'L3 Core', 'MC-LAG'],
  },
  '1F-Access-SG3428XMP': {
    id: 'sw-floor1',
    name: '1F-Access-SG3428XMP',
    model: 'SG3428XMP',
    productSlug: 'sg3428xmp',
    status: 'connected',
    ip: '10.0.10.2',
    mac: '0C-EF-15-EF-B9-10',
    zone: '1F Open Office · Wi-Fi 7',
    uplink: 'SFP+ 25-26 · 20 Gbps MC-LAG',
    throughput: '5.30 Gbps Rx / 1.48 Gbps Tx',
    poeBudget: '248W / 384W',
    badges: ['PoE++', '10G Uplink', 'VLAN 10/30'],
  },
  'Sec-Access-SG2428P': {
    id: 'sw-security',
    name: 'Sec-Access-SG2428P',
    model: 'SG2428P',
    productSlug: 'sg2428p-un-5-40',
    status: 'connected',
    ip: '10.0.20.2',
    mac: '00-FF-00-1B-57-93',
    zone: 'VIGI PoE Surveillance & Storage',
    uplink: 'SFP+ 25 · 10 Gbps Fiber (SFP+ 28 RSTP Blocked)',
    throughput: '1.28 Gbps Rx / 240 Mbps Tx',
    poeBudget: '162W / 250W',
    badges: ['VLAN 20', 'RSTP Backup'],
  },
  '1F-Atrium-EAP783': {
    id: 'ap-lobby',
    name: '1F-Atrium-EAP783',
    model: 'EAP783',
    productSlug: 'eap783',
    status: 'connected',
    ip: '10.0.10.21',
    mac: 'A8-29-48-D0-7B-10',
    zone: '1F Open Office · Wi-Fi 7',
    uplink: 'Port 1 · 10 Gbps PoE++',
    throughput: '2.15 Gbps Rx / 490 Mbps Tx',
    badges: ['Wi-Fi 7', '6GHz 320MHz', 'MLO'],
  },
  '1F-R&D-EAP773': {
    id: 'ap-office',
    name: '1F-R&D-EAP773',
    model: 'EAP773',
    productSlug: 'eap773',
    status: 'connected',
    ip: '10.0.10.22',
    mac: 'A8-29-48-D0-7B-22',
    zone: '1F Open Office · Wi-Fi 7',
    uplink: 'Port 2 · 10 Gbps PoE++',
    throughput: '1.68 Gbps Rx / 620 Mbps Tx',
    badges: ['Wi-Fi 7', '10G PoE'],
  },
  'Plaza-EAP775-Out': {
    id: 'ap-plaza',
    name: 'Plaza-EAP775-Out',
    model: 'EAP775-Outdoor',
    productSlug: 'eap775-outdoor-1-0',
    status: 'heartbeat-missed',
    ip: '10.0.10.23',
    mac: '00-FF-00-38-95-10',
    zone: '1F Open Office · Wi-Fi 7',
    uplink: 'Port 3 · 2.5 Gbps PoE+ (Congested)',
    throughput: '1.75 Gbps Rx / 340 Mbps Tx',
    badges: ['Outdoor', 'High Load'],
  },
  'VIGI-NVR4032H': {
    id: 'nvr-main',
    name: 'VIGI-NVR4032H',
    model: 'NVR4032H',
    productSlug: 'vigi-nvr2016h',
    status: 'connected',
    ip: '10.0.20.10',
    mac: '00-FF-00-16-B6-3E',
    zone: 'VIGI PoE Surveillance & Storage',
    uplink: 'Port 1 · 2.5 Gbps',
    throughput: '480 Mbps Rx / 95 Mbps Tx',
    badges: ['32-Ch 4K', 'VLAN 20'],
  },
};

const TopologyContent: React.FC = () => {
  const { setThemeMode } = useOmadaTheme();
  const [activeKey, setActiveKey] = useState('map');
  const [preset, setPreset] = useState<TopologyPreset>('enterprise-ha');
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [healthFilter, setHealthFilter] = useState<TopologyHealthFilter>(null);
  const [networkFilter, setNetworkFilter] = useState('all');
  const [ssidFilter, setSsidFilter] = useState('all');
  const [showTrafficFlow, setShowTrafficFlow] = useState(true);
  const [trafficPalette, setTrafficPalette] = useState<TrafficPalette>('omada-emerald');
  const [iconMode, setIconMode] = useState<IconMode>('auto');
  const [showClients, setShowClients] = useState(true);
  const [showLinkLabels, setShowLinkLabels] = useState(true);
  const [inspectedDevice, setInspectedDevice] = useState<InspectedDeviceRecord | null>(null);
  const [inspectorTab, setInspectorTab] = useState('overview');

  const healthBreakdown = useMemo(() => {
    if (preset === 'enterprise-ha') {
      return {
        total: 11,
        rows: [
          { key: 'good', label: 'Good', count: 9, color: 'var(--omada-brand-hover)' },
          { key: 'fair', label: 'Fair', count: 1, color: 'var(--omada-color-warning)' },
          { key: 'poor', label: 'Poor', count: 0, color: 'var(--omada-color-error)' },
          { key: 'no-data', label: 'No Data', count: 1, color: 'var(--omada-border-strong)' },
        ] as const,
      };
    }
    return {
      total: 6,
      rows: [
        { key: 'good', label: 'Good', count: 5, color: 'var(--omada-brand-hover)' },
        { key: 'fair', label: 'Fair', count: 1, color: 'var(--omada-color-warning)' },
        { key: 'poor', label: 'Poor', count: 0, color: 'var(--omada-color-error)' },
        { key: 'no-data', label: 'No Data', count: 0, color: 'var(--omada-border-strong)' },
      ] as const,
    };
  }, [preset]);

  const donutData: SDonutChartDatum[] = useMemo(
    () =>
      healthBreakdown.rows
        .filter((r) => r.count > 0)
        .map((r) => ({ name: r.label, value: r.count })),
    [healthBreakdown],
  );

  const handleResetFilters = () => {
    setHealthFilter(null);
    setNetworkFilter('all');
    setSsidFilter('all');
    setSearchQuery('');
  };

  const inspectByName = (deviceName: string): InspectedDeviceRecord => {
    const matched = DEVICE_DETAILS_BY_NAME[deviceName];
    if (matched) {
      setInspectedDevice(matched);
      setInspectorTab('overview');
      return matched;
    }
    const fallback: InspectedDeviceRecord = {
      id: deviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: deviceName,
      model: 'Omada Managed Node',
      productSlug: 'er8411',
      status: 'connected',
      ip: '10.0.0.x',
      mac: '00-1D-0F-00-00-01',
      zone: 'Headquarters Campus',
      uplink: '10 Gbps SFP+',
      throughput: '1.25 Gbps Rx / 320 Mbps Tx',
      badges: ['Managed'],
    };
    setInspectedDevice(fallback);
    setInspectorTab('overview');
    return fallback;
  };

  const handleSelectNode = (node: TopologyNodeData) => {
    if (node.kind === 'device' || node.kind === 'controller') {
      inspectByName(node.name);
    }
  };

  // Interactive Light/Dark/System switching is built into SEmulatorShell's 56px Top Bar;
  // keep this action only for programmatic external Agent Bridge calls.
  useOmadaAgentAction({
    id: 'topology.setThemeMode',
    label: 'Set Theme Mode',
    description: 'Switches the Controller UI theme between "light" and "dark".',
    handler: (mode) => {
      const next = mode === 'dark' ? 'dark' : 'light';
      setThemeMode(next);
      return next;
    },
  });

  useOmadaAgentAction({
    id: 'topology.switchPreset',
    label: 'Switch Topology Preset',
    description: 'Switches between "enterprise-ha" (Dual-WAN + MC-LAG + 3 Zones) and "site-tree".',
    handler: (nextPreset) => {
      const resolved: TopologyPreset = nextPreset === 'site-tree' ? 'site-tree' : 'enterprise-ha';
      setPreset(resolved);
      return resolved;
    },
  });

  useOmadaAgentAction({
    id: 'topology.setTrafficPalette',
    label: 'Set Traffic Palette',
    description: 'Switches SDF particle palette: "omada-emerald", "unifi-cyber", "thermal-load", or "brand-accent".',
    handler: (palette) => {
      const valid: TrafficPalette[] = ['omada-emerald', 'unifi-cyber', 'thermal-load', 'brand-accent'];
      const next = valid.includes(palette as TrafficPalette) ? (palette as TrafficPalette) : 'omada-emerald';
      setTrafficPalette(next);
      return next;
    },
  });

  useOmadaAgentAction({
    id: 'topology.setIconMode',
    label: 'Set Icon Style Mode',
    description: 'Switches topology icon mode between "auto", "omada", and "generic".',
    handler: (mode) => {
      const valid: IconMode[] = ['auto', 'omada', 'generic'];
      const next = valid.includes(mode as IconMode) ? (mode as IconMode) : 'auto';
      setIconMode(next);
      return next;
    },
  });

  useOmadaAgentAction({
    id: 'topology.toggleTrafficFlow',
    label: 'Toggle Live Traffic Flow',
    description: 'Enables or disables WebGL2 SDF particle traffic flows.',
    handler: (enabled) => {
      const next = typeof enabled === 'boolean' ? enabled : !showTrafficFlow;
      setShowTrafficFlow(next);
      return next;
    },
  });

  useOmadaAgentAction({
    id: 'topology.inspectDevice',
    label: 'Inspect Topology Device',
    description: 'Opens the 2-stage SDetailInspectorDrawer for a device by name (e.g. "HQ-Core-ER8411").',
    handler: (deviceName) => inspectByName(String(deviceName || 'HQ-Core-ER8411')),
  });

  useOmadaAgentAction({
    id: 'topology.resetFilters',
    label: 'Reset Topology Filters',
    description: 'Clears search query, health filter, zone filter, and SSID filter.',
    handler: () => {
      handleResetFilters();
      return { reset: true };
    },
  });

  const overviewItems: SDescriptionItem[] = inspectedDevice
    ? [
        { key: 'name', label: 'Device Name', children: inspectedDevice.name },
        { key: 'model', label: 'Hardware Model', children: inspectedDevice.model },
        { key: 'status', label: 'Status', children: <SDeviceStatus status={inspectedDevice.status} /> },
        { key: 'ip', label: 'IP Address', children: inspectedDevice.ip },
        { key: 'mac', label: 'MAC Address', children: inspectedDevice.mac },
        { key: 'zone', label: 'Campus Zone', children: inspectedDevice.zone },
      ]
    : [];

  const uplinkItems: SDescriptionItem[] = inspectedDevice
    ? [
        { key: 'uplink', label: 'Primary Uplink', children: inspectedDevice.uplink },
        { key: 'throughput', label: 'Live Throughput', children: inspectedDevice.throughput },
        ...(inspectedDevice.poeBudget
          ? [{ key: 'poe', label: 'PoE Power Budget', children: inspectedDevice.poeBudget }]
          : []),
      ]
    : [];

  return (
    <SEmulatorShell activeKey={activeKey} onSelect={setActiveKey} controllerName="Headquarters Campus">
      <div style={{ padding: '20px 44px 24px 24px' }}>
        <SPageHeader
          title="Network Topology"
          description="Interactive Dual-WAN, 20G MC-LAG, RSTP ring & Wi-Fi 7 MLO topology with WebGL2 SDF traffic flows"
          extra={
            <div className="flex flex-wrap items-center gap-2.5">
              <SRadioGroup
                agentId="topology.preset"
                variant="capsule"
                size="small"
                aria-label="Topology Preset"
                value={preset}
                onChange={(e) => setPreset(e.target.value as TopologyPreset)}
                options={[
                  { value: 'enterprise-ha', label: 'Enterprise 10G HA' },
                  { value: 'site-tree', label: 'Site Tree' },
                ]}
              />
              <SInput
                agentId="topology.search"
                variant="filled"
                allowClear
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Name, IP, Model or MAC"
                aria-label="Search Name, IP, Model or MAC"
                style={{ width: 228 }}
                suffix={<SIcon name="input-search" size={14} />}
              />
            </div>
          }
        />

        <div className="relative flex items-stretch gap-4">
          {!panelCollapsed && (
            <aside
              aria-label="Topology health and flow controls"
              className="w-[260px] shrink-0"
            >
              <SCard padding="sm">
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[14px] font-semibold text-[var(--omada-text-primary)]">
                        Device Health
                      </span>
                      <STag color="green">{healthBreakdown.total} Total</STag>
                    </div>
                    <SDonutChart
                      height={148}
                      radius={['60%', '84%']}
                      showLegend={false}
                      centerValue={healthBreakdown.total}
                      centerLabel="Total"
                      data={donutData}
                    />
                    <div className="mt-2 space-y-1">
                      {healthBreakdown.rows.map((row) => {
                        const active = healthFilter === row.key;
                        return (
                          <button
                            key={row.key}
                            type="button"
                            onClick={() =>
                              setHealthFilter(active ? null : (row.key as TopologyHealthFilter))
                            }
                            className={`flex w-full cursor-pointer items-center justify-between rounded px-1.5 py-1 text-[12px] border-0 ${
                              active
                                ? 'bg-[var(--omada-brand-bg-subtlest)] font-medium text-[var(--omada-brand-text)]'
                                : 'bg-transparent text-[var(--omada-text-secondary)]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="inline-block h-2 w-2 rounded-xs"
                                style={{ backgroundColor: row.color }}
                                aria-hidden="true"
                              />
                              <span>{row.label}</span>
                            </span>
                            <span className="tabular-nums text-[var(--omada-text-primary)]">
                              {row.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[var(--omada-border-divider)] pt-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[var(--omada-text-primary)]">
                        Network &amp; Zone Filter
                      </span>
                      <SButton
                        variant="link"
                        size="small"
                        onClick={handleResetFilters}
                      >
                        Reset
                      </SButton>
                    </div>
                    <SSelect
                      agentId="topology.zoneFilter"
                      aria-label="Filter by Zone"
                      className="w-full"
                      value={networkFilter}
                      onChange={(v) => setNetworkFilter(String(v))}
                      options={[
                        { value: 'all', label: 'All Zones & Networks' },
                        { value: 'core', label: 'Core & Security Gateway' },
                        { value: 'campus-1f', label: '1F Open Office · Wi-Fi 7' },
                        { value: 'surveillance', label: 'VIGI PoE Surveillance' },
                      ]}
                    />
                    <SSelect
                      agentId="topology.ssidFilter"
                      aria-label="Filter by SSID"
                      className="w-full"
                      value={ssidFilter}
                      onChange={(v) => setSsidFilter(String(v))}
                      options={[
                        { value: 'all', label: 'All SSIDs' },
                        { value: 'Omada-Corp-7', label: 'Omada-Corp-7 (6GHz)' },
                        { value: 'Omada-Guest', label: 'Omada-Guest (5GHz)' },
                      ]}
                    />
                  </div>

                  <div className="border-t border-[var(--omada-border-divider)] pt-3 space-y-2.5">
                    <span className="block text-[13px] font-semibold text-[var(--omada-text-primary)]">
                      Traffic Flow &amp; Icons
                    </span>
                    <SSwitch
                      agentId="topology.trafficFlow"
                      size="small"
                      label="Traffic Flow"
                      checked={showTrafficFlow}
                      onChange={setShowTrafficFlow}
                    />
                    <SSelect
                      agentId="topology.palette"
                      aria-label="Traffic Palette"
                      className="w-full"
                      value={trafficPalette}
                      onChange={(v) => setTrafficPalette(v as TrafficPalette)}
                      options={[
                        { value: 'omada-emerald', label: 'Omada Emerald' },
                        { value: 'unifi-cyber', label: 'UniFi Cyber' },
                        { value: 'thermal-load', label: 'Thermal Load' },
                        { value: 'brand-accent', label: 'Brand Accent' },
                      ]}
                    />
                    <SSelect
                      agentId="topology.iconMode"
                      aria-label="Icon Mode"
                      className="w-full"
                      value={iconMode}
                      onChange={(v) => setIconMode(v as IconMode)}
                      options={[
                        { value: 'auto', label: 'Auto Icons' },
                        { value: 'omada', label: 'Omada Hardware' },
                        { value: 'generic', label: 'Generic Symbols' },
                      ]}
                    />
                    <SSwitch
                      agentId="topology.showClients"
                      size="small"
                      label="Connected Clients"
                      checked={showClients}
                      onChange={setShowClients}
                    />
                    <SSwitch
                      agentId="topology.showLinkLabels"
                      size="small"
                      label="Port & Speed Labels"
                      checked={showLinkLabels}
                      onChange={setShowLinkLabels}
                    />
                  </div>
                </div>
              </SCard>
            </aside>
          )}

          <div className="relative min-w-0 flex-1">
            <div className="mb-2 flex items-center justify-between">
              <SButton
                variant="secondary"
                size="small"
                icon={<SIcon name={panelCollapsed ? 'arrow-right' : 'arrow-left'} size={12} />}
                aria-label={panelCollapsed ? 'Expand topology sidebar' : 'Collapse topology sidebar'}
                onClick={() => setPanelCollapsed((c) => !c)}
              >
                {panelCollapsed ? 'Show Controls' : 'Hide Controls'}
              </SButton>
              <div className="flex items-center gap-2 text-[12px] text-[var(--omada-text-secondary)]">
                <STag color="green">20G MC-LAG</STag>
                <STag color="blue">Wi-Fi 7 MLO</STag>
                <STag color="orange">RSTP Ring Protected</STag>
              </div>
            </div>

            <SCard padding="none">
              <STopologyCanvas
                agentId="topology.canvas"
                graph={preset === 'enterprise-ha' ? ENTERPRISE_GRAPH : undefined}
                root={preset === 'site-tree' ? SITE_TREE : undefined}
                searchQuery={searchQuery}
                healthFilter={healthFilter}
                networkFilter={networkFilter}
                ssidFilter={ssidFilter}
                displayOptions={{
                  showLinkLabels,
                  showClients,
                  showController: true,
                  showHealthStatus: true,
                  showTrafficFlow,
                }}
                showTrafficFlow={showTrafficFlow}
                onShowTrafficFlowChange={setShowTrafficFlow}
                trafficPalette={trafficPalette}
                onTrafficPaletteChange={setTrafficPalette}
                iconMode={iconMode}
                onIconModeChange={setIconMode}
                onSelectNode={handleSelectNode}
                onOpenDeviceByName={inspectByName}
                height={580}
              />
            </SCard>
          </div>
        </div>

        <SDetailInspectorDrawer
          agentId="topology.inspectorDrawer"
          open={Boolean(inspectedDevice)}
          onClose={() => setInspectedDevice(null)}
          title={inspectedDevice?.name ?? 'Device Inspector'}
          subtitle={inspectedDevice ? `${inspectedDevice.model} · ${inspectedDevice.ip}` : undefined}
          status={inspectedDevice?.status ?? 'connected'}
          icon={
            inspectedDevice ? (
              <SProductImage name={inspectedDevice.productSlug} size={32} alt={inspectedDevice.name} />
            ) : undefined
          }
          activeTab={inspectorTab}
          onTabChange={setInspectorTab}
          tabs={[
            {
              key: 'overview',
              label: 'Overview',
              content: (
                <div className="space-y-4">
                  <SDescriptions column={1} variant="bordered" size="small" items={overviewItems} />
                  {inspectedDevice && (
                    <div className="flex flex-wrap gap-1.5">
                      {inspectedDevice.badges.map((badge) => (
                        <STag key={badge} color="green">
                          {badge}
                        </STag>
                      ))}
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'uplink',
              label: 'Uplink & Traffic',
              content: <SDescriptions column={1} variant="filled" size="small" items={uplinkItems} />,
            },
          ]}
        />
      </div>
    </SEmulatorShell>
  );
};

export const TopologyTemplate: React.FC = () => (
  <OmadaProvider defaultThemeMode="light">
    <OmadaAgentProvider exposeWindowBridge>
      <TopologyContent />
    </OmadaAgentProvider>
  </OmadaProvider>
);
