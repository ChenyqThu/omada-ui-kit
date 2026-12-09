import type { OmadaClientIconName, OmadaProductName } from '../../assets/assetsManifest';

export type TopologyLayoutMode = 'horizontal' | 'vertical';
export type TopologyHealthFilter = 'good' | 'fair' | 'poor' | 'no-data' | null;
export type TopologyTrafficPalette =
  | 'omada-emerald'
  | 'unifi-cyber'
  | 'thermal-load'
  | 'brand-accent';
export type TopologyIconMode = 'auto' | 'omada' | 'generic';
export type TopologyLinkMedium =
  | 'wired'
  | 'fiber'
  | 'wireless'
  | 'mclag'
  | 'stp-blocked'
  | 'ha-sync'
  | 'vpn';

export interface TopologyTrafficInfo {
  rxMbps: number;
  txMbps: number;
  status?: 'normal' | 'congested' | 'blocked';
}

export interface TopologyNodeData {
  id: string;
  name: string;
  kind: 'internet' | 'device' | 'client' | 'controller';
  category?: 'gateway' | 'switch' | 'ap' | 'olt';
  productSlug?: OmadaProductName;
  clientIcon?: OmadaClientIconName;
  status: 'connected' | 'disconnected' | 'pending';
  healthBucket?: 'good' | 'fair' | 'poor' | 'no-data';
  statusDotTone?: 'good' | 'poor' | 'no-data';
  ip?: string;
  mac?: string;
  model?: string;
  network?: string;
  ssid?: string;
  portLabel?: string;
  speedLabel?: string;
  linkDashed?: boolean;
  showLinkAlertBadge?: boolean;
  collapsible?: boolean;
  children?: TopologyNodeData[];
  traffic?: TopologyTrafficInfo;
  medium?: TopologyLinkMedium;
  stackCount?: number;
  zone?: string;
  poeBudget?: string;
  badges?: string[];
  count?: number;
  notes?: string;
  pin?: { x: number; y: number };
  fromPort?: string;
  toPort?: string;
  vlan?: Array<string | number>;
  poe?: boolean;
}

export interface TopologyDisplayOptions {
  showLinkLabels: boolean;
  showClients: boolean;
  showController: boolean;
  showHealthStatus: boolean;
  showTrafficFlow?: boolean;
}

export interface TopologyZoneSeed {
  id: string;
  label?: string;
}

export interface TopologyNodeSeed {
  id: string;
  role?: string;
  kind?: TopologyNodeData['kind'];
  category?: TopologyNodeData['category'];
  label?: string;
  name?: string;
  model?: string;
  productSlug?: OmadaProductName;
  clientIcon?: OmadaClientIconName;
  icon?: string;
  ip?: string;
  mac?: string;
  zone?: string;
  network?: string;
  ssid?: string;
  status?: string;
  healthBucket?: TopologyNodeData['healthBucket'];
  statusDotTone?: TopologyNodeData['statusDotTone'];
  poeBudget?: string;
  stackCount?: number;
  count?: number;
  badges?: string[];
  notes?: string;
  rank?: number;
  collapsible?: boolean;
  showLinkAlertBadge?: boolean;
  pin?: { x: number; y: number };
}

export interface TopologyLinkSeed {
  id?: string;
  from?: string;
  source?: string;
  to?: string;
  target?: string;
  fromPort?: string;
  toPort?: string;
  portLabel?: string;
  speedLabel?: string;
  medium?: TopologyLinkMedium | string;
  type?: string;
  speed?: string;
  band?: string;
  ssid?: string;
  poe?: boolean;
  dashed?: boolean;
  overlay?: boolean;
  vlan?: Array<string | number> | string | number;
  traffic?: TopologyTrafficInfo;
  rxMbps?: number;
  txMbps?: number;
  status?: string;
}

export interface TopologyGraphSeed {
  schemaVersion?: number;
  meta?: {
    title?: string;
    subtitle?: string;
    brand?: string;
    theme?: string;
    layout?: TopologyLayoutMode;
    iconMode?: TopologyIconMode;
    traffic?: {
      enabled?: boolean;
      palette?: TopologyTrafficPalette;
    };
  };
  zones?: TopologyZoneSeed[];
  nodes: TopologyNodeSeed[];
  links: TopologyLinkSeed[];
}

export type GenericTopologyIconName =
  | 'ap'
  | 'camera'
  | 'client-laptop'
  | 'client-mobile'
  | 'controller'
  | 'core-switch'
  | 'firewall'
  | 'gateway'
  | 'isp-cloud'
  | 'nas'
  | 'nvr'
  | 'olt'
  | 'onu'
  | 'outdoor-ap'
  | 'poe-switch'
  | 'router'
  | 'server'
  | 'switch';

export interface NormalizedTopologyNode {
  id: string;
  label: string;
  role: string;
  kind: TopologyNodeData['kind'];
  category?: TopologyNodeData['category'];
  rankHint: number;
  model: string;
  productSlug?: OmadaProductName;
  clientIcon?: OmadaClientIconName;
  iconHint: string;
  genericIcon: GenericTopologyIconName;
  preferGenericInAuto: boolean;
  ip: string;
  mac: string;
  zone: string;
  network?: string;
  ssid?: string;
  status: string;
  healthBucket?: TopologyNodeData['healthBucket'];
  statusDotTone?: TopologyNodeData['statusDotTone'];
  poeBudget: string;
  stackCount: number;
  count: number;
  badges: string[];
  notes: string;
  collapsible?: boolean;
  showLinkAlertBadge?: boolean;
  pin: { x: number; y: number } | null;
}

export interface NormalizedTopologyLink {
  id: string;
  from: string;
  to: string;
  fromPort: string;
  toPort: string;
  portLabel?: string;
  speedLabel?: string;
  medium: TopologyLinkMedium | string;
  speed: string;
  band: string;
  ssid: string;
  poe: boolean;
  dashed: boolean;
  vlan: string[];
  rxMbps: number;
  txMbps: number;
  totalMbps: number;
  rxRatio: number;
  utilization: number;
  status: string;
  isOverlay: boolean;
}

export interface NormalizedTopologyGraph {
  meta: {
    title: string;
    subtitle: string;
    brand: string;
    theme: string;
    layout: TopologyLayoutMode;
    iconMode: TopologyIconMode;
    trafficEnabled: boolean;
    palette: TopologyTrafficPalette;
  };
  zones: Array<{ id: string; label: string }>;
  nodes: NormalizedTopologyNode[];
  nodeMap: Map<string, NormalizedTopologyNode>;
  links: NormalizedTopologyLink[];
  rootIds: string[];
  parentOf: Map<string, string>;
  childrenOf: Map<string, string[]>;
}

export interface PositionedTopologyNode {
  node: NormalizedTopologyNode;
  x: number;
  y: number;
  depth: number;
  collapsible: boolean;
  isCollapsed: boolean;
  hiddenCount: number;
  hubX: number | null;
  hubY: number | null;
}

export interface PositionedTopologyLink {
  link: NormalizedTopologyLink;
  isDoubleLine: boolean;
  paths: Array<{ track: string; d: string }>;
  midX: number;
  midY: number;
  verticalSpan: [number, number] | null;
  softSourceCap: boolean;
}

export interface PositionedTopologyZone {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TopologyLayoutBounds {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

export interface TopologyLayoutResult {
  layout: TopologyLayoutMode;
  nodes: PositionedTopologyNode[];
  links: PositionedTopologyLink[];
  zones: PositionedTopologyZone[];
  bounds: TopologyLayoutBounds;
}

export interface FlowSegment {
  cx: number;
  cy: number;
  length: number;
  width: number;
  angle: number;
  direction: 1 | -1;
  isHorizontal: boolean;
  phaseOffset: number;
  squareCorners: [number, number, number, number];
  seed?: number;
  rxRatio?: number;
  softSourceCap?: boolean;
  heatSlot?: boolean;
  priority?: number;
}

export interface TopologyPaletteRamp {
  rx: [string, string, string];
  tx: [string, string, string];
  warn: [string, string, string];
  bg: string;
}

export interface TopologyPaletteSpec {
  label: string;
  rxLabel: string;
  txLabel: string;
  light: TopologyPaletteRamp;
  dark: TopologyPaletteRamp;
}

export interface TopologyPaletteColors {
  id: TopologyTrafficPalette;
  label: string;
  rxLabel: string;
  txLabel: string;
  rx: [string, string, string];
  tx: [string, string, string];
  warn: [string, string, string];
  bg: string;
}

export type TopologySelection =
  | { kind: 'node'; id: string }
  | { kind: 'link'; id: string }
  | null;
