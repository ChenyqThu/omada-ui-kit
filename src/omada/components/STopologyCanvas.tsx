import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Popover } from 'antd';
import { useOmadaAgentControl } from '../agent';
import { SClientIcon } from '../assets/SClientIcon';
import { SIcon } from '../assets/SIcon';
import { SProductImage } from '../assets/SProductImage';
import { useControllableState } from '../behaviors/useControllableState';
import { useOmadaTheme } from '../theme/OmadaProvider';
import {
  ENTERPRISE_HA_TOPOLOGY_SEED,
  ENTERPRISE_HA_TOPOLOGY_YAML,
} from './topology/enterpriseTopologyPreset';
import {
  GenericTopologyIcon,
  buildLinkPath,
  buildOverlayRoute,
  computeTopologyLayout,
  nudgeOverlayPillsFromZoneHeaders,
  syncZoneBoxesFromDom,
} from './topology/topologyLayout';
import {
  normalizeTopologyGraph,
  parseTopologySeed,
  treeToTopologyGraph,
} from './topology/topologySeedParser';
import {
  TOPOLOGY_TRAFFIC_PALETTES,
  TRAFFIC_FLOW_SPEED_PX_PER_SEC,
  createTrafficRenderer,
  decomposePath,
  formatRate,
  hashString01,
  resolvePaletteColors,
  stripWidthForMbps,
  type TrafficRendererHandle,
} from './topology/topologyTrafficRenderer';
import type {
  FlowSegment,
  NormalizedTopologyGraph,
  NormalizedTopologyLink,
  NormalizedTopologyNode,
  PositionedTopologyLink,
  PositionedTopologyNode,
  PositionedTopologyZone,
  TopologyDisplayOptions,
  TopologyGraphSeed,
  TopologyHealthFilter,
  TopologyIconMode,
  TopologyLayoutBounds,
  TopologyLayoutMode,
  TopologyLayoutResult,
  TopologyLinkMedium,
  TopologyLinkSeed,
  TopologyNodeData,
  TopologyNodeSeed,
  TopologyPaletteColors,
  TopologyPaletteRamp,
  TopologyPaletteSpec,
  TopologySelection,
  TopologyTrafficInfo,
  TopologyTrafficPalette,
  TopologyZoneSeed,
} from './topology/topologyTypes';

export {
  ENTERPRISE_HA_TOPOLOGY_SEED,
  ENTERPRISE_HA_TOPOLOGY_YAML,
  TOPOLOGY_TRAFFIC_PALETTES,
  buildLinkPath,
  buildOverlayRoute,
  computeTopologyLayout,
  decomposePath,
  normalizeTopologyGraph,
  nudgeOverlayPillsFromZoneHeaders,
  parseTopologySeed,
  stripWidthForMbps,
  treeToTopologyGraph,
};

export type {
  FlowSegment,
  NormalizedTopologyGraph,
  NormalizedTopologyLink,
  NormalizedTopologyNode,
  PositionedTopologyLink,
  PositionedTopologyNode,
  PositionedTopologyZone,
  TopologyDisplayOptions,
  TopologyGraphSeed,
  TopologyHealthFilter,
  TopologyIconMode,
  TopologyLayoutBounds,
  TopologyLayoutMode,
  TopologyLayoutResult,
  TopologyLinkMedium,
  TopologyLinkSeed,
  TopologyNodeData,
  TopologyNodeSeed,
  TopologyPaletteColors,
  TopologyPaletteRamp,
  TopologyPaletteSpec,
  TopologySelection,
  TopologyTrafficInfo,
  TopologyTrafficPalette,
  TopologyZoneSeed,
};

export const DEFAULT_TOPOLOGY_DISPLAY_OPTIONS: TopologyDisplayOptions = {
  showLinkLabels: true,
  showClients: true,
  showController: true,
  showHealthStatus: true,
};

export const DEFAULT_TOPOLOGY_TREE: TopologyNodeData = {
  id: 'internet',
  name: 'Internet',
  kind: 'internet',
  productSlug: 'internet',
  status: 'disconnected',
  healthBucket: 'no-data',
  statusDotTone: 'no-data',
  network: 'All',
  showLinkAlertBadge: true,
  children: [
    {
      id: 'breakroom-gateway-1',
      name: 'BreakRoom_Gateway_1',
      kind: 'device',
      category: 'gateway',
      productSlug: 'eap221-lr-kit',
      status: 'connected',
      healthBucket: 'good',
      statusDotTone: 'good',
      ip: '192.168.254.100',
      mac: '00-14-78-00-00-00',
      model: 'ER701-5G-Outdoor v1.0',
      network: 'Default',
      linkDashed: true,
      children: [
        {
          id: 'mainoffice-gateway-2',
          name: 'MainOffice_Gateway_2',
          kind: 'device',
          category: 'gateway',
          productSlug: 'er8411',
          status: 'connected',
          healthBucket: 'good',
          statusDotTone: 'good',
          ip: '192.168.0.1',
          mac: '00-1D-0F-03-27-B7',
          model: 'ER7412-M2 v1.0',
          network: 'Default',
          collapsible: true,
          children: [
            {
              id: 'ctooffice-switch-1',
              name: 'CTOOffice_Switch_1',
              kind: 'device',
              category: 'switch',
              productSlug: 'sg2428p-un-5-40',
              status: 'connected',
              healthBucket: 'good',
              statusDotTone: 'good',
              ip: '192.168.0.101',
              mac: '0C-EF-15-EF-B9-10',
              model: 'SG3210 v3.20',
              network: 'Default',
              portLabel: '→ #1',
              speedLabel: '1000FDX',
            },
            {
              id: 'serverroom-switch-2',
              name: 'ServerRoom_Switch_2',
              kind: 'device',
              category: 'switch',
              productSlug: 'sg3452p-un-3-40',
              status: 'connected',
              healthBucket: 'poor',
              statusDotTone: 'poor',
              ip: '192.168.0.103',
              mac: '00-FF-00-1B-57-93',
              model: 'TL-SG2210MP v2.0',
              network: 'Default',
              portLabel: '→ #1',
              speedLabel: '1000FDX',
            },
            {
              id: 'salesdepartment-switch-3',
              name: 'SalesDepartment_Switch_3',
              kind: 'device',
              category: 'switch',
              productSlug: 'tl-sg3452x-un-1-0',
              status: 'connected',
              healthBucket: 'fair',
              statusDotTone: 'good',
              ip: '192.168.0.102',
              mac: '0C-EF-15-4E-90-95',
              model: 'SG2210MP v5.0',
              network: 'Default',
              portLabel: '→ #1',
              speedLabel: '1000FDX',
              collapsible: true,
              children: [
                {
                  id: 'coooffice-eap-1',
                  name: 'COOOffice_Eap_1',
                  kind: 'device',
                  category: 'ap',
                  productSlug: 'eap727-eu-1-0',
                  status: 'connected',
                  healthBucket: 'fair',
                  statusDotTone: 'good',
                  ip: '192.168.0.121',
                  mac: 'A8-29-48-D0-7B-10',
                  model: 'EAP773(EU) v1.0',
                  network: 'Default',
                  ssid: 'Corp-WiFi',
                  portLabel: '#2 ←',
                  speedLabel: '1000FDX',
                },
                {
                  id: 'breakroom-eap-2',
                  name: 'BreakRoom_Eap_2',
                  kind: 'device',
                  category: 'ap',
                  productSlug: 'eap668-outdoor-hd-un-1-2',
                  status: 'connected',
                  healthBucket: 'good',
                  statusDotTone: 'good',
                  ip: '192.168.0.122',
                  mac: '00-FF-00-38-95-10',
                  model: 'EAP668-Outdoor HD(EU) v1.0',
                  network: 'Default',
                  ssid: 'Guest-WiFi',
                  portLabel: '#3 ←',
                  speedLabel: '1000FDX',
                },
                {
                  id: 'storageroom-eap-3',
                  name: 'StorageRoom_Eap_3',
                  kind: 'device',
                  category: 'ap',
                  productSlug: 'eap650',
                  status: 'connected',
                  healthBucket: 'no-data',
                  statusDotTone: 'no-data',
                  ip: '192.168.0.123',
                  mac: '1C-61-B4-71-04-38',
                  model: 'EAP620 HD(US) v3.0[Custom]',
                  network: 'Default',
                  ssid: 'Corp-WiFi',
                  portLabel: '#4 ←',
                  speedLabel: '1000FDX',
                  collapsible: true,
                  children: [
                    {
                      id: 'client-starlight',
                      name: 'StarLight',
                      kind: 'client',
                      clientIcon: 'android-phone',
                      status: 'connected',
                      healthBucket: 'good',
                      statusDotTone: 'good',
                      ip: '192.168.0.151',
                      mac: '8C-9F-2A-11-4B-09',
                      network: 'Default',
                      ssid: 'Corp-WiFi',
                    },
                    {
                      id: 'client-neffos',
                      name: 'Neffos_X20_Pro',
                      kind: 'client',
                      clientIcon: 'android-phone',
                      status: 'connected',
                      healthBucket: 'fair',
                      statusDotTone: 'good',
                      ip: '192.168.0.152',
                      mac: 'F4-8B-32-77-9C-10',
                      network: 'Default',
                      ssid: 'Corp-WiFi',
                    },
                  ],
                },
              ],
            },
            {
              id: 'datacenter-olt-1',
              name: 'DataCenter_Olt_1',
              kind: 'device',
              category: 'olt',
              productSlug: 'nvr-3',
              status: 'connected',
              healthBucket: 'no-data',
              statusDotTone: 'no-data',
              ip: '192.168.0.200',
              mac: '00-FF-00-16-B6-3E',
              model: 'DS-P7001-08 1.0',
              network: 'Default',
            },
            {
              id: 'omada-controller',
              name: 'Omada Controller',
              kind: 'controller',
              productSlug: 'controller',
              status: 'connected',
              healthBucket: 'good',
              statusDotTone: 'good',
              ip: '192.168.0.10',
              mac: '50-91-E3-AA-10-01',
              model: 'Software Controller v6.3',
              network: 'Default',
            },
            {
              id: 'client-cc-28',
              name: 'CC-28-AA-75-E6-02',
              kind: 'client',
              clientIcon: 'other',
              status: 'pending',
              healthBucket: 'no-data',
              statusDotTone: 'no-data',
              ip: '192.168.0.190',
              mac: 'CC-28-AA-75-E6-02',
              network: 'Default',
            },
          ],
        },
      ],
    },
  ],
};

export interface STopologyCanvasProps {
  /** Root topology tree node (defaults to Headquarters Building hierarchy). */
  root?: TopologyNodeData;
  /** Declarative graph seed object, JSON string, or YAML string (`schemaVersion: 1`). */
  graph?: TopologyGraphSeed | string;
  /** Layout orientation (`'horizontal'` left-to-right or `'vertical'` top-to-bottom). */
  layout?: TopologyLayoutMode;
  /** Invoked when user toggles layout mode via bottom-left control. */
  onLayoutChange?: (layout: TopologyLayoutMode) => void;
  /** Filter query matched against node name, IP, model, or MAC. */
  searchQuery?: string;
  /** Optional health bucket highlight filter. */
  healthFilter?: TopologyHealthFilter;
  /** Optional network filter value (`'all'` shows all). */
  networkFilter?: string;
  /** Optional SSID filter value (`'all'` shows all). */
  ssidFilter?: string;
  /** Display toggles controlled from top-bar Display popover. */
  displayOptions?: Partial<TopologyDisplayOptions>;
  /** Controlled WebGL2 SDF traffic particle flow toggle. */
  showTrafficFlow?: boolean;
  /** Initial uncontrolled traffic flow toggle (defaults to `true` when links carry traffic). */
  defaultShowTrafficFlow?: boolean;
  /** Invoked when traffic flow visibility changes. */
  onShowTrafficFlowChange?: (enabled: boolean) => void;
  /** Controlled SDF traffic color palette preset. */
  trafficPalette?: TopologyTrafficPalette;
  /** Initial uncontrolled SDF traffic palette preset. */
  defaultTrafficPalette?: TopologyTrafficPalette;
  /** Invoked when traffic palette preset changes. */
  onTrafficPaletteChange?: (palette: TopologyTrafficPalette) => void;
  /** Controlled icon rendering mode (`'auto' | 'omada' | 'generic'`). */
  iconMode?: TopologyIconMode;
  /** Initial uncontrolled icon rendering mode. */
  defaultIconMode?: TopologyIconMode;
  /** Invoked when icon rendering mode changes. */
  onIconModeChange?: (mode: TopologyIconMode) => void;
  /** Deterministic simulation clock in seconds (`distance = trafficTimeSec * 28.8`). */
  trafficTimeSec?: number;
  /** Controlled selected node or link ID. */
  selectedId?: string | null;
  /** Invoked when a device node is clicked (opens DevicePropertiesDrawer). */
  onOpenDeviceByName?: (deviceName: string) => void;
  /** Invoked when any node (device, client, controller, internet) is clicked. */
  onSelectNode?: (node: TopologyNodeData) => void;
  /** Invoked when any link or link pill is clicked. */
  onSelectLink?: (link: NormalizedTopologyLink) => void;
  /** Show embedded selection inspector overlay (defaults to `true` in `graph` mode). */
  showInspector?: boolean;
  /** Show bottom traffic palette legend & aggregate telemetry bar (defaults to `true` in `graph` mode). */
  showFooterTelemetry?: boolean;
  /** Deterministic agent control ID registered via `useOmadaAgentControl`. */
  agentId?: string;
  /** Height of canvas container (defaults to `576`). */
  height?: number | string;
  className?: string;
}

function getStatusDotColor(node: NormalizedTopologyNode): string {
  if (node.statusDotTone === 'good') return 'var(--omada-brand-hover)';
  if (node.statusDotTone === 'poor') return 'var(--omada-color-error)';
  if (node.statusDotTone === 'no-data') return 'var(--omada-border-strong)';
  if (node.status === 'connected') return 'var(--omada-brand-hover)';
  if (node.status === 'warning') return 'var(--omada-color-warning)';
  if (node.status === 'disconnected' || node.status === 'error') {
    return 'var(--omada-color-error)';
  }
  return 'var(--omada-border-strong)';
}

function filterGraphByVisibility(
  graph: NormalizedTopologyGraph,
  opts: TopologyDisplayOptions,
): NormalizedTopologyGraph {
  const hiddenIds = new Set<string>();
  for (const n of graph.nodes) {
    if (!opts.showClients && n.kind === 'client') hiddenIds.add(n.id);
    if (!opts.showController && n.kind === 'controller') hiddenIds.add(n.id);
  }
  if (hiddenIds.size === 0) return graph;

  const nodes = graph.nodes.filter((n) => !hiddenIds.has(n.id));
  const nodeMap = new Map<string, NormalizedTopologyNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const links = graph.links.filter(
    (l) => !hiddenIds.has(l.from) && !hiddenIds.has(l.to),
  );

  const childrenOf = new Map<string, string[]>();
  nodes.forEach((n) => {
    const kids = (graph.childrenOf.get(n.id) || []).filter((k) => !hiddenIds.has(k));
    childrenOf.set(n.id, kids);
  });

  const parentOf = new Map<string, string>();
  graph.parentOf.forEach((p, c) => {
    if (!hiddenIds.has(p) && !hiddenIds.has(c)) {
      parentOf.set(c, p);
    }
  });

  const rootIds = graph.rootIds.filter((r) => !hiddenIds.has(r));

  return {
    ...graph,
    nodes,
    nodeMap,
    links,
    rootIds,
    parentOf,
    childrenOf,
  };
}

function indexTreeNodesById(
  node: TopologyNodeData,
  out = new Map<string, TopologyNodeData>(),
): Map<string, TopologyNodeData> {
  out.set(node.id, node);
  for (const child of node.children ?? []) {
    indexTreeNodesById(child, out);
  }
  return out;
}

function toTopologyNodeData(node: NormalizedTopologyNode): TopologyNodeData {
  const status: TopologyNodeData['status'] =
    node.status === 'disconnected'
      ? 'disconnected'
      : node.status === 'pending'
        ? 'pending'
        : 'connected';
  return {
    id: node.id,
    name: node.label,
    kind: node.kind,
    category: node.category,
    productSlug: node.productSlug,
    clientIcon: node.clientIcon,
    status,
    healthBucket: node.healthBucket,
    statusDotTone: node.statusDotTone,
    ip: node.ip || undefined,
    mac: node.mac || undefined,
    model: node.model || undefined,
    network: node.network,
    ssid: node.ssid,
    zone: node.zone || undefined,
    poeBudget: node.poeBudget || undefined,
    stackCount: node.stackCount > 0 ? node.stackCount : undefined,
    count: node.count > 0 ? node.count : undefined,
    badges: node.badges.length > 0 ? node.badges : undefined,
    notes: node.notes || undefined,
    pin: node.pin ?? undefined,
    collapsible: node.collapsible,
    showLinkAlertBadge: node.showLinkAlertBadge,
  };
}

function formatCompactRate(mbps: number): string {
  return formatRate(mbps).replace(/\s*Gbps/i, 'G').replace(/\s*Mbps/i, 'M');
}

function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    const docReduced = document.documentElement.getAttribute('data-motion') === 'off';
    const mqReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return docReduced || mqReduced;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const docReduced =
        typeof document !== 'undefined' &&
        document.documentElement.getAttribute('data-motion') === 'off';
      setReduced(docReduced || mq.matches);
    };
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  return reduced;
}

/**
 * Interactive Omada v6.4 Network Topology Canvas (`Dashboard -> Topology`).
 * Supports both legacy `TopologyNodeData` trees and declarative JSON/YAML `graph` seeds
 * (`schemaVersion: 1`), deterministic tidy layout with orthogonal rounded SVG links,
 * cased double-line MC-LAG trunks, DOM-fitted zones, dual-mode Omada/Generic icons,
 * and a WebGL2 Instanced SDF micro-packet traffic flow engine (+ HiDPI Canvas 2D fallback).
 */
export const STopologyCanvas: React.FC<STopologyCanvasProps> = ({
  root = DEFAULT_TOPOLOGY_TREE,
  graph,
  layout: controlledLayout,
  onLayoutChange,
  searchQuery = '',
  healthFilter = null,
  networkFilter = 'all',
  ssidFilter = 'all',
  displayOptions: displayOverrides,
  showTrafficFlow: controlledShowTrafficProp,
  defaultShowTrafficFlow,
  onShowTrafficFlowChange,
  trafficPalette: controlledPaletteProp,
  defaultTrafficPalette,
  onTrafficPaletteChange,
  iconMode: controlledIconModeProp,
  defaultIconMode,
  onIconModeChange,
  trafficTimeSec,
  selectedId: controlledSelectedId,
  onOpenDeviceByName,
  onSelectNode,
  onSelectLink,
  showInspector,
  showFooterTelemetry,
  agentId,
  height = 576,
  className = '',
}) => {
  const { resolvedTheme, isDeterministicMotion } = useOmadaTheme();
  const isDark = resolvedTheme === 'dark';
  const reducedMotion = useReducedMotionPref();
  const gridPatternId = useId().replace(/:/g, '');

  const treeNodeMap = useMemo(
    () => (graph !== undefined ? new Map<string, TopologyNodeData>() : indexTreeNodesById(root)),
    [graph, root],
  );

  const baseGraph = useMemo<NormalizedTopologyGraph>(() => {
    return normalizeTopologyGraph(graph !== undefined ? graph : root);
  }, [graph, root]);

  const hasTrafficRates = useMemo(
    () => baseGraph.links.some((l) => l.totalMbps > 0),
    [baseGraph],
  );

  const [layout, setLayout] = useControllableState<TopologyLayoutMode>({
    value: controlledLayout,
    defaultValue: baseGraph.meta.layout,
    onChange: onLayoutChange,
  });

  const controlledTrafficValue =
    controlledShowTrafficProp !== undefined
      ? controlledShowTrafficProp
      : displayOverrides?.showTrafficFlow;

  const [innerShowTrafficFlow, setInnerShowTrafficFlow] = useControllableState<boolean>({
    value: controlledTrafficValue,
    defaultValue: defaultShowTrafficFlow ?? hasTrafficRates,
    onChange: onShowTrafficFlowChange,
  });

  const prevTrafficSourceRef = useRef(hasTrafficRates);
  useEffect(() => {
    if (
      prevTrafficSourceRef.current !== hasTrafficRates &&
      controlledTrafficValue === undefined &&
      defaultShowTrafficFlow === undefined
    ) {
      setInnerShowTrafficFlow(hasTrafficRates);
    }
    prevTrafficSourceRef.current = hasTrafficRates;
  }, [
    hasTrafficRates,
    controlledTrafficValue,
    defaultShowTrafficFlow,
    setInnerShowTrafficFlow,
  ]);

  const effectiveShowTrafficFlow =
    controlledTrafficValue !== undefined ? controlledTrafficValue : innerShowTrafficFlow;

  const [trafficPalette, setTrafficPalette] = useControllableState<TopologyTrafficPalette>({
    value: controlledPaletteProp,
    defaultValue: defaultTrafficPalette ?? baseGraph.meta.palette,
    onChange: onTrafficPaletteChange,
  });

  const [iconMode, setIconMode] = useControllableState<TopologyIconMode>({
    value: controlledIconModeProp,
    defaultValue: defaultIconMode ?? baseGraph.meta.iconMode,
    onChange: onIconModeChange,
  });

  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [legendOpen, setLegendOpen] = useState<boolean>(false);
  const [innerSelection, setInnerSelection] = useState<TopologySelection>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [rendererBackend, setRendererBackend] = useState<'WebGL2' | 'Canvas2D'>('Canvas2D');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<TrafficRendererHandle | null>(null);
  const nodeRefsMap = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pillRefsMap = useRef<Map<string, HTMLButtonElement>>(new Map());
  const distanceRef = useRef<number>((trafficTimeSec ?? 0) * TRAFFIC_FLOW_SPEED_PX_PER_SEC);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const resolvedDisplay = useMemo<TopologyDisplayOptions>(
    () => ({
      ...DEFAULT_TOPOLOGY_DISPLAY_OPTIONS,
      ...displayOverrides,
    }),
    [displayOverrides],
  );

  const filteredGraph = useMemo(
    () => filterGraphByVisibility(baseGraph, resolvedDisplay),
    [baseGraph, resolvedDisplay],
  );

  const activeSelection = useMemo<TopologySelection>(() => {
    if (controlledSelectedId === undefined) return innerSelection;
    if (controlledSelectedId === null) return null;
    if (filteredGraph.nodeMap.has(controlledSelectedId)) {
      return { kind: 'node', id: controlledSelectedId };
    }
    if (filteredGraph.links.some((l) => l.id === controlledSelectedId)) {
      return { kind: 'link', id: controlledSelectedId };
    }
    return null;
  }, [controlledSelectedId, innerSelection, filteredGraph]);

  const layoutResult = useMemo(
    () => computeTopologyLayout(filteredGraph, { layout, collapsedIds }),
    [filteredGraph, layout, collapsedIds],
  );

  const [domSyncedZones, setDomSyncedZones] = useState<PositionedTopologyZone[] | null>(
    null,
  );
  const [domSyncedBounds, setDomSyncedBounds] = useState<TopologyLayoutBounds | null>(null);

  useEffect(() => {
    setDomSyncedZones(null);
    setDomSyncedBounds(null);
  }, [layoutResult]);

  const runDomZoneSync = useCallback(() => {
    if (layoutResult.zones.length === 0) return;
    const nodeSizes = new Map<string, { width: number; height: number }>();
    layoutResult.nodes.forEach((pn) => {
      const el = nodeRefsMap.current.get(pn.node.id);
      if (el && el.offsetWidth > 0 && el.offsetHeight > 0) {
        nodeSizes.set(pn.node.id, {
          width: el.offsetWidth,
          height: el.offsetHeight,
        });
      }
    });
    if (nodeSizes.size === 0) return;
    const synced = syncZoneBoxesFromDom(layoutResult, nodeSizes);
    setDomSyncedZones(synced.zones);
    setDomSyncedBounds(synced.bounds);
    layoutResult.links.forEach((pl) => {
      const pillEl = pillRefsMap.current.get(pl.link.id);
      if (pillEl) {
        pillEl.style.top = `${pl.midY}px`;
      }
    });
  }, [layoutResult]);

  useLayoutEffect(() => {
    runDomZoneSync();
  }, [runDomZoneSync]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof ResizeObserver === 'undefined') return;
    const updateStageSize = () => {
      const rect = stageEl.getBoundingClientRect();
      setStageSize({
        width: rect.width || stageEl.clientWidth || 0,
        height: rect.height || stageEl.clientHeight || 0,
      });
      runDomZoneSync();
    };
    updateStageSize();
    const ro = new ResizeObserver(updateStageSize);
    ro.observe(stageEl);
    nodeRefsMap.current.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [runDomZoneSync, layoutResult.nodes]);

  const effectiveZones = domSyncedZones ?? layoutResult.zones;
  const effectiveBounds = domSyncedBounds ?? layoutResult.bounds;

  const hasActiveFilter = Boolean(
    searchQuery.trim() ||
      healthFilter !== null ||
      (networkFilter && networkFilter !== 'all') ||
      (ssidFilter && ssidFilter !== 'all'),
  );

  const doesNodeMatch = useCallback(
    (node: NormalizedTopologyNode): boolean => {
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const hay = [
          node.label,
          node.model,
          node.ip,
          node.mac,
          node.role,
          node.zone,
          node.badges.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (healthFilter !== null) {
        if (node.kind !== 'device' && node.kind !== 'controller') return false;
        const bucket =
          node.healthBucket ??
          (node.status === 'connected'
            ? 'good'
            : node.status === 'warning'
              ? 'fair'
              : node.status === 'disconnected'
                ? 'poor'
                : 'no-data');
        if (bucket !== healthFilter) return false;
      }
      if (networkFilter && networkFilter !== 'all') {
        if (
          node.network &&
          node.network !== 'All' &&
          node.network.toLowerCase() !== networkFilter.toLowerCase()
        ) {
          return false;
        }
      }
      if (ssidFilter && ssidFilter !== 'all') {
        if (node.ssid && node.ssid.toLowerCase() !== ssidFilter.toLowerCase()) {
          return false;
        }
        if (!node.ssid && node.category === 'ap') return false;
        if (!node.ssid && node.kind === 'client') return false;
      }
      return true;
    },
    [searchQuery, healthFilter, networkFilter, ssidFilter],
  );

  const flowSegments = useMemo<FlowSegment[]>(() => {
    if (!effectiveShowTrafficFlow) return [];
    const segs: FlowSegment[] = [];
    for (const pl of layoutResult.links) {
      const l = pl.link;
      const fn = filteredGraph.nodeMap.get(l.from);
      const tn = filteredGraph.nodeMap.get(l.to);
      const matched =
        !hasActiveFilter || (fn && doesNodeMatch(fn)) || (tn && doesNodeMatch(tn));
      const flowW =
        l.totalMbps > 0 && l.medium !== 'stp-blocked'
          ? stripWidthForMbps(l.totalMbps)
          : 0;
      if (flowW <= 0 || !matched) continue;

      const dStr = pl.paths[0].d;
      const parts = decomposePath(dStr, flowW);
      const seed = hashString01(l.id) * 1000;
      const isHot =
        l.status === 'congested' ||
        l.status === 'warning' ||
        (trafficPalette === 'thermal-load' && l.utilization >= 0.55);
      parts.forEach((seg, si) => {
        seg.seed = seed;
        seg.rxRatio = l.rxRatio;
        seg.softSourceCap = pl.softSourceCap && si === 0;
        seg.heatSlot = isHot;
        segs.push(seg);
      });
    }
    return segs;
  }, [
    effectiveShowTrafficFlow,
    layoutResult.links,
    filteredGraph.nodeMap,
    hasActiveFilter,
    doesNodeMatch,
    trafficPalette,
  ]);

  const viewportW = stageSize.width || Math.max(896, Math.ceil(effectiveBounds.width + 64));
  const viewportH =
    stageSize.height || (typeof height === 'number' ? height : 576);
  const camX =
    (viewportW - effectiveBounds.width * zoom) * 0.5 - effectiveBounds.minX * zoom + pan.x;
  const camY =
    (viewportH - effectiveBounds.height * zoom) * 0.5 - effectiveBounds.minY * zoom + pan.y;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const renderer = createTrafficRenderer(canvas);
    rendererRef.current = renderer;
    setRendererBackend(renderer.backend);
    return () => {
      renderer.dispose();
      if (rendererRef.current === renderer) {
        rendererRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    rendererRef.current?.setInstances(flowSegments);
  }, [flowSegments]);

  const drawTrafficFrame = useCallback(
    (dist: number) => {
      const renderer = rendererRef.current;
      if (!renderer) return;
      const pal = resolvePaletteColors(trafficPalette, isDark, stageRef.current);
      renderer.render({
        width: viewportW,
        height: viewportH,
        panX: camX,
        panY: camY,
        zoom,
        distance: dist,
        enabled: effectiveShowTrafficFlow,
        palette: pal,
      });
    },
    [
      trafficPalette,
      isDark,
      viewportW,
      viewportH,
      camX,
      camY,
      zoom,
      effectiveShowTrafficFlow,
    ],
  );

  const isDeterministic =
    trafficTimeSec !== undefined || isDeterministicMotion || reducedMotion;

  useEffect(() => {
    if (isDeterministic || !effectiveShowTrafficFlow) {
      if (trafficTimeSec !== undefined || isDeterministicMotion || reducedMotion) {
        distanceRef.current = (trafficTimeSec ?? 0) * TRAFFIC_FLOW_SPEED_PX_PER_SEC;
      }
      drawTrafficFrame(distanceRef.current);
      return undefined;
    }

    let rafId = 0;
    let lastNow = 0;
    const tick = (now: number) => {
      const dt = lastNow ? Math.max(0, (now - lastNow) / 1000) : 0;
      lastNow = now;
      if (dt > 0) {
        distanceRef.current += Math.min(TRAFFIC_FLOW_SPEED_PX_PER_SEC * dt, 2.0);
      }
      drawTrafficFrame(distanceRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    drawTrafficFrame(distanceRef.current);
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(tick);
    }
    return () => {
      if (rafId && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    isDeterministic,
    effectiveShowTrafficFlow,
    trafficTimeSec,
    isDeterministicMotion,
    reducedMotion,
    drawTrafficFrame,
    flowSegments,
  ]);

  const toggleCollapseNode = useCallback((nodeId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const handleToggleLayout = useCallback(() => {
    const next: TopologyLayoutMode = layout === 'horizontal' ? 'vertical' : 'horizontal';
    setLayout(next);
    setPan({ x: 0, y: 0 });
  }, [layout, setLayout]);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(0.42, Number((z - 0.15).toFixed(2))));
  }, []);

  const handleRecenter = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleFitToView = useCallback(() => {
    const pad = 36;
    const zx = (viewportW - pad * 2) / Math.max(1, effectiveBounds.width);
    const zy = (viewportH - pad * 2) / Math.max(1, effectiveBounds.height);
    const nextZoom = Number(Math.max(0.45, Math.min(1.18, Math.min(zx, zy))).toFixed(2));
    setZoom(nextZoom);
    setPan({ x: 0, y: 0 });
  }, [viewportW, viewportH, effectiveBounds]);

  const handleSelectNode = useCallback(
    (n: NormalizedTopologyNode) => {
      if (controlledSelectedId === undefined) {
        setInnerSelection({ kind: 'node', id: n.id });
      }
      const nodePayload = treeNodeMap.get(n.id) ?? toTopologyNodeData(n);
      onSelectNode?.(nodePayload);
      if (n.kind === 'device') {
        onOpenDeviceByName?.(n.label);
      }
    },
    [controlledSelectedId, treeNodeMap, onSelectNode, onOpenDeviceByName],
  );

  const handleSelectLink = useCallback(
    (link: NormalizedTopologyLink) => {
      if (controlledSelectedId === undefined) {
        setInnerSelection({ kind: 'link', id: link.id });
      }
      onSelectLink?.(link);
    },
    [controlledSelectedId, onSelectLink],
  );

  const handleClearSelection = useCallback(() => {
    if (controlledSelectedId === undefined) {
      setInnerSelection(null);
    }
  }, [controlledSelectedId]);

  const congestedLinks = useMemo(
    () =>
      filteredGraph.links
        .filter((l) => l.status === 'congested' || l.status === 'warning')
        .map((l) => l.id),
    [filteredGraph.links],
  );

  const blockedLinks = useMemo(
    () =>
      filteredGraph.links
        .filter((l) => l.medium === 'stp-blocked' || l.status === 'blocked')
        .map((l) => l.id),
    [filteredGraph.links],
  );

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: baseGraph.meta.title || 'Network Topology Canvas',
          value: {
            nodeCount: filteredGraph.nodes.length,
            linkCount: filteredGraph.links.length,
            congestedLinks,
            blockedLinks,
            layout,
            showTrafficFlow: effectiveShowTrafficFlow,
            trafficPalette,
            iconMode,
            selected: activeSelection,
            collapsedNodeIds: Array.from(collapsedIds),
          },
          actions: {
            setLayout: (next: unknown) => {
              const mode: TopologyLayoutMode =
                next === 'vertical' ? 'vertical' : 'horizontal';
              setLayout(mode);
              setPan({ x: 0, y: 0 });
              return mode;
            },
            setTrafficFlow: (next: unknown) => {
              const enabled = Boolean(next);
              setInnerShowTrafficFlow(enabled);
              return enabled;
            },
            setTrafficPalette: (next: unknown) => {
              const pal = String(next) as TopologyTrafficPalette;
              if (pal in TOPOLOGY_TRAFFIC_PALETTES) {
                setTrafficPalette(pal);
                return pal;
              }
              return trafficPalette;
            },
            setIconMode: (next: unknown) => {
              const m = String(next) as TopologyIconMode;
              if (m === 'auto' || m === 'omada' || m === 'generic') {
                setIconMode(m);
                return m;
              }
              return iconMode;
            },
            selectNode: (id: unknown) => {
              const node = filteredGraph.nodeMap.get(String(id));
              if (node) {
                handleSelectNode(node);
                return node.id;
              }
              return null;
            },
            selectLink: (id: unknown) => {
              const link = filteredGraph.links.find((l) => l.id === String(id));
              if (link) {
                handleSelectLink(link);
                return link.id;
              }
              return null;
            },
            clearSelection: () => {
              handleClearSelection();
              return null;
            },
            toggleCollapse: (id: unknown) => {
              toggleCollapseNode(String(id));
              return String(id);
            },
            fitToView: () => {
              handleFitToView();
              return true;
            },
          },
        }
      : null,
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, aside, input, select')) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    setPan({
      x: dragStateRef.current.originX + (e.clientX - dragStateRef.current.startX),
      y: dragStateRef.current.originY + (e.clientY - dragStateRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const paletteColors = useMemo(
    () => resolvePaletteColors(trafficPalette, isDark, stageRef.current),
    [trafficPalette, isDark],
  );

  const resolvedShowInspector =
    showInspector !== undefined ? showInspector : graph !== undefined;
  const resolvedShowFooter =
    showFooterTelemetry !== undefined ? showFooterTelemetry : graph !== undefined;

  const isRichTopology =
    Boolean(graph) ||
    hasTrafficRates ||
    effectiveZones.length > 0 ||
    filteredGraph.links.some((l) => l.medium === 'mclag' || l.medium === 'stp-blocked');

  const totRx = filteredGraph.links.reduce((sum, l) => sum + l.rxMbps, 0);
  const totTx = filteredGraph.links.reduce((sum, l) => sum + l.txMbps, 0);

  const legendContent = (
    <div className="w-[228px] space-y-2.5 text-[12px] text-[var(--omada-text-secondary)]">
      <div className="font-semibold text-[var(--omada-text-primary)]">Topology Legend</div>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--omada-brand-hover)' }}
          />
          <span>Connected / Good Health</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--omada-color-error)' }}
          />
          <span>Poor Health / Alert</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--omada-border-strong)' }}
          />
          <span>No Health Data / Pending</span>
        </div>
      </div>
      <div className="space-y-1.5 border-t border-[var(--omada-border-divider)] pt-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-[2px] w-5 bg-[var(--omada-border-strong)]" />
          <span>1000FDX Wired Uplink</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="omada-topo-double-swatch" />
          <span>MC-LAG Trunk</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-0 w-5 border-t border-dashed border-[var(--omada-border-strong)]" />
          <span>WAN / External / Wireless</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--omada-brand)] text-[10px] font-bold text-white">
            -
          </span>
          <span>Expand / Collapse Subtree</span>
        </div>
      </div>
      {effectiveShowTrafficFlow && (
        <div className="space-y-1.5 border-t border-[var(--omada-border-divider)] pt-2">
          <div className="flex items-center gap-2">
            <span
              className="omada-topo-swatch"
              style={{ backgroundColor: paletteColors.rx[1] }}
            />
            <span>{paletteColors.rxLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="omada-topo-swatch"
              style={{ backgroundColor: paletteColors.tx[1] }}
            />
            <span>{paletteColors.txLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="omada-topo-swatch"
              style={{ backgroundColor: paletteColors.warn[1] }}
            />
            <span>Congested / STP Blocked</span>
          </div>
        </div>
      )}
    </div>
  );

  const selectedNode =
    activeSelection?.kind === 'node'
      ? filteredGraph.nodeMap.get(activeSelection.id) ?? null
      : null;
  const selectedLink =
    activeSelection?.kind === 'link'
      ? filteredGraph.links.find((l) => l.id === activeSelection.id) ?? null
      : null;

  const worldTransform = `translate(${camX.toFixed(1)}px, ${camY.toFixed(1)}px) scale(${zoom})`;
  const svgW = Math.ceil(effectiveBounds.minX + effectiveBounds.width + 480);
  const svgH = Math.ceil(effectiveBounds.minY + effectiveBounds.height + 480);

  return (
    <div
      data-testid="topology-canvas"
      data-layout={layout}
      data-zoom={String(zoom)}
      data-traffic-flow={String(effectiveShowTrafficFlow)}
      data-traffic-palette={trafficPalette}
      data-icon-mode={iconMode}
      className={`omada-topo-shell ${className}`.trim()}
    >
      <div
        ref={stageRef}
        role="region"
        aria-label={`${baseGraph.meta.title} interactive topology canvas`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={(e) => {
          if (e.target === stageRef.current || (e.target as Element).tagName === 'rect') {
            handleClearSelection();
          }
        }}
        className="omada-topo-stage"
        style={{
          height,
          cursor: dragStateRef.current.active ? 'grabbing' : 'grab',
        }}
      >
        {/* Subtle Editorial Dot Grid */}
        <svg className="omada-topo-grid-svg" aria-hidden="true" focusable="false">
          <defs>
            <pattern
              id={`topo-grid-${gridPatternId}`}
              width={24}
              height={24}
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx={2}
                cy={2}
                r={1}
                fill="var(--omada-border-strong)"
                opacity={0.35}
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#topo-grid-${gridPatternId})`} />
        </svg>

        {/* Layer 1: Zones & Orthogonal Rounded SVG Links */}
        <div className="omada-topo-world" style={{ transform: worldTransform }}>
          {effectiveZones.map((z) => (
            <div
              key={z.id}
              data-zone-id={z.id}
              className="omada-topo-zone"
              style={{
                left: z.x,
                top: z.y,
                width: z.width,
                height: z.height,
              }}
            >
              <span className="omada-topo-zone-label">{z.label}</span>
            </div>
          ))}

          <svg
            width={Math.max(896, svgW)}
            height={Math.max(576, svgH)}
            className="omada-topo-links-svg"
            aria-hidden="true"
            focusable="false"
          >
            {layoutResult.links.map((pl) => {
              const l = pl.link;
              const fn = filteredGraph.nodeMap.get(l.from);
              const tn = filteredGraph.nodeMap.get(l.to);
              const matched =
                !hasActiveFilter ||
                Boolean(fn && doesNodeMatch(fn)) ||
                Boolean(tn && doesNodeMatch(tn));

              let strokeColor = 'var(--omada-topo-link-dashed)';
              let dash: string | undefined;
              if (l.medium === 'stp-blocked') {
                strokeColor = 'var(--omada-color-error)';
                dash = '5 4';
              } else if (l.medium === 'wireless') {
                strokeColor = /6g/i.test(l.band)
                  ? 'var(--omada-color-purple)'
                  : 'var(--omada-color-info)';
                dash = '6 4';
              } else if (l.medium === 'ha-sync' || l.medium === 'vpn' || l.dashed) {
                strokeColor = 'var(--omada-color-warning)';
                dash = '5 3';
              } else if (l.medium === 'fiber' || l.medium === 'mclag') {
                strokeColor = 'var(--omada-brand)';
              }

              const dStr = pl.paths[0].d;
              const flowW =
                l.totalMbps > 0 && l.medium !== 'stp-blocked'
                  ? stripWidthForMbps(l.totalMbps)
                  : 0;
              const activeSolidFlow = effectiveShowTrafficFlow && flowW > 0 && !dash;

              return (
                <g key={l.id}>
                  {pl.isDoubleLine ? (
                    <>
                      <path
                        d={dStr}
                        className="omada-topo-link-base"
                        stroke={strokeColor}
                        strokeWidth={
                          effectiveShowTrafficFlow && flowW > 0 ? flowW + 5 : 4.8
                        }
                        strokeOpacity={
                          matched
                            ? effectiveShowTrafficFlow && flowW > 0
                              ? 0.42
                              : 0.88
                            : 0.14
                        }
                      />
                      <path
                        d={dStr}
                        className="omada-topo-link-knockout"
                        stroke="var(--omada-bg-surface)"
                        strokeWidth={
                          effectiveShowTrafficFlow && flowW > 0 ? flowW + 2 : 1.8
                        }
                      />
                    </>
                  ) : (
                    <path
                      d={dStr}
                      className="omada-topo-link-base"
                      stroke={strokeColor}
                      strokeWidth={activeSolidFlow ? 1 : 1.6}
                      strokeDasharray={dash}
                      strokeOpacity={
                        matched
                          ? l.medium === 'stp-blocked'
                            ? 0.92
                            : activeSolidFlow
                              ? 0.18
                              : 0.68
                          : 0.16
                      }
                    />
                  )}
                  <path
                    d={dStr}
                    className="omada-topo-link-hit"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      handleSelectLink(l);
                    }}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Layer 2: WebGL2 Instanced SDF / Canvas 2D Traffic Particle Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-testid="topo-traffic-canvas"
          data-renderer={rendererBackend}
          className="omada-topo-traffic-canvas"
        />

        {/* Layer 3: Link Pills, Interactive Node Cards, and Collapsible Hubs */}
        <div className="omada-topo-world-overlay" style={{ transform: worldTransform }}>
          {resolvedDisplay.showLinkLabels &&
            layoutResult.links.map((pl) => {
              const l = pl.link;
              const fn = filteredGraph.nodeMap.get(l.from);
              const tn = filteredGraph.nodeMap.get(l.to);
              const matched =
                !hasActiveFilter ||
                Boolean(fn && doesNodeMatch(fn)) ||
                Boolean(tn && doesNodeMatch(tn));
              const isSelected =
                activeSelection?.kind === 'link' && activeSelection.id === l.id;

              const shortSpeed = l.speed
                ? l.speed.replace(/\s*Gbps/i, 'G').replace(/\s*Mbps/i, 'M')
                : '';
              const hasTreeLabels = Boolean(l.portLabel || l.speedLabel);

              const pillTokens: string[] = [];
              if (!hasTreeLabels) {
                if (l.medium === 'stp-blocked') pillTokens.push('STP Blocked');
                else if (l.medium === 'mclag') {
                  pillTokens.push(`═ MC-LAG ${shortSpeed || '20G'}`);
                } else if (l.medium === 'wireless') {
                  pillTokens.push(l.band || 'Wi-Fi');
                } else if (shortSpeed) {
                  pillTokens.push(`${shortSpeed}${l.poe ? ' PoE' : ''}`);
                }
              }

              const showFlowRate =
                l.totalMbps > 0 && effectiveShowTrafficFlow && l.medium !== 'stp-blocked';
              if (!hasTreeLabels && pillTokens.length === 0 && !showFlowRate) {
                return null;
              }

              return (
                <button
                  key={`pill-${l.id}`}
                  ref={(el) => {
                    if (el) pillRefsMap.current.set(l.id, el);
                    else pillRefsMap.current.delete(l.id);
                  }}
                  type="button"
                  data-link-id={l.id}
                  title={`Inspect link ${fn ? fn.label : l.from} → ${tn ? tn.label : l.to}`}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleSelectLink(l);
                  }}
                  className={`omada-topo-link-pill ${
                    l.medium === 'stp-blocked' ? 'is-blocked' : ''
                  } ${isSelected ? 'is-selected' : ''} ${
                    !matched ? 'is-dimmed' : ''
                  }`.trim()}
                  style={{ left: pl.midX, top: pl.midY }}
                >
                  {hasTreeLabels ? (
                    <>
                      {l.portLabel && <span>{l.portLabel}</span>}
                      {l.speedLabel && <span>{l.speedLabel}</span>}
                      {showFlowRate && <span>{`↓${formatCompactRate(l.rxMbps)}`}</span>}
                    </>
                  ) : (
                    <span>
                      {[
                        ...pillTokens,
                        ...(showFlowRate ? [`↓${formatCompactRate(l.rxMbps)}`] : []),
                      ].join(' · ')}
                    </span>
                  )}
                </button>
              );
            })}

          {layoutResult.nodes.map((pn) => {
            const n = pn.node;
            const matched = doesNodeMatch(n);
            const isDimmed = hasActiveFilter && !matched;
            const isHighlighted = hasActiveFilter && matched;
            const isSelected =
              activeSelection?.kind === 'node' && activeSelection.id === n.id;

            const useGenericIcon =
              iconMode === 'generic' ||
              (iconMode === 'auto' && n.preferGenericInAuto) ||
              (!n.productSlug && !n.clientIcon);

            const subTxt = isRichTopology
              ? [n.model, n.ip].filter(Boolean).join(' · ')
              : '';

            return (
              <React.Fragment key={n.id}>
                <button
                  ref={(el) => {
                    if (el) nodeRefsMap.current.set(n.id, el);
                    else nodeRefsMap.current.delete(n.id);
                  }}
                  type="button"
                  data-testid={`topo-node-${n.id}`}
                  data-node-name={n.label}
                  title={[n.label, n.model, n.ip, n.status].filter(Boolean).join(' · ')}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleSelectNode(n);
                  }}
                  className={`omada-topo-node-btn ${
                    isSelected ? 'is-selected' : ''
                  } ${isHighlighted ? 'is-highlighted' : ''} ${
                    isDimmed ? 'is-dimmed' : ''
                  }`.trim()}
                  style={{ left: pn.x, top: pn.y }}
                >
                  <div className="omada-topo-node-icon">
                    {useGenericIcon ? (
                      <GenericTopologyIcon name={n.genericIcon} size={28} />
                    ) : n.clientIcon ? (
                      <SClientIcon name={n.clientIcon} size={32} alt={n.label} />
                    ) : (
                      <SProductImage
                        name={n.productSlug ?? 'er8411'}
                        size={n.kind === 'internet' ? 38 : 36}
                        alt={n.label}
                      />
                    )}
                    {n.stackCount > 1 && (
                      <span className="omada-topo-stack-badge">×{n.stackCount}</span>
                    )}
                    {n.showLinkAlertBadge && (
                      <span
                        className="absolute -right-2.5 bottom-0 inline-flex h-[16px] w-[16px] items-center justify-center"
                        aria-hidden="true"
                      >
                        <SIcon name="topo-icon-2" size={16} />
                      </span>
                    )}
                  </div>

                  <div className="omada-topo-node-title">
                    {resolvedDisplay.showHealthStatus && (
                      <span
                        className="h-[6px] w-[6px] shrink-0 rounded-full"
                        style={{ backgroundColor: getStatusDotColor(n) }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{n.label}</span>
                  </div>

                  {subTxt && <div className="omada-topo-node-sub">{subTxt}</div>}

                  {n.badges.length > 0 && (
                    <div className="omada-topo-node-badges">
                      {n.badges.slice(0, 2).map((badge) => (
                        <span key={badge} className="omada-topo-chip">
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </button>

                {pn.collapsible && pn.hubX !== null && pn.hubY !== null && (
                  <button
                    type="button"
                    data-testid={`topo-hub-${n.id}`}
                    aria-label={
                      pn.isCollapsed
                        ? `Expand ${n.label} (${pn.hiddenCount} hidden)`
                        : `Collapse ${n.label} subtree`
                    }
                    aria-expanded={!pn.isCollapsed}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      toggleCollapseNode(n.id);
                    }}
                    className="omada-topo-hub"
                    style={{ left: pn.hubX, top: pn.hubY }}
                  >
                    {pn.isCollapsed ? `+${pn.hiddenCount}` : '−'}
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Embedded Selection Inspector */}
        {resolvedShowInspector && (selectedNode || selectedLink) && (
          <aside
            className="omada-topo-inspector"
            aria-label="Selection details"
            data-testid="topo-inspector"
            onClick={(ev) => ev.stopPropagation()}
          >
            {selectedNode ? (
              <>
                <div className="omada-topo-insp-head">
                  <h3>{selectedNode.label}</h3>
                  <button
                    type="button"
                    aria-label="Close inspector"
                    className="omada-topo-insp-close"
                    onClick={handleClearSelection}
                  >
                    ×
                  </button>
                </div>
                <dl className="omada-topo-kv">
                  <dt>Role</dt>
                  <dd>{selectedNode.role.toUpperCase()}</dd>
                  <dt>Model</dt>
                  <dd>{selectedNode.model || 'Generic Device'}</dd>
                  <dt>Status</dt>
                  <dd>{selectedNode.status.toUpperCase()}</dd>
                  {selectedNode.ip && (
                    <>
                      <dt>IP</dt>
                      <dd>{selectedNode.ip}</dd>
                    </>
                  )}
                  {selectedNode.zone && (
                    <>
                      <dt>Zone</dt>
                      <dd>{selectedNode.zone}</dd>
                    </>
                  )}
                  {selectedNode.poeBudget && (
                    <>
                      <dt>PoE Budget</dt>
                      <dd>{selectedNode.poeBudget}</dd>
                    </>
                  )}
                  {selectedNode.stackCount > 1 && (
                    <>
                      <dt>Stack</dt>
                      <dd>{selectedNode.stackCount} Units</dd>
                    </>
                  )}
                  {selectedNode.count > 0 && (
                    <>
                      <dt>Clients</dt>
                      <dd>{selectedNode.count}</dd>
                    </>
                  )}
                  {selectedNode.badges.length > 0 && (
                    <>
                      <dt>Tags</dt>
                      <dd>{selectedNode.badges.join(', ')}</dd>
                    </>
                  )}
                  {selectedNode.notes && (
                    <>
                      <dt>Notes</dt>
                      <dd>{selectedNode.notes}</dd>
                    </>
                  )}
                </dl>
                {(() => {
                  const relLinks = filteredGraph.links.filter(
                    (l) => l.from === selectedNode.id || l.to === selectedNode.id,
                  );
                  const sumRx = relLinks.reduce((a, l) => a + l.rxMbps, 0);
                  const sumTx = relLinks.reduce((a, l) => a + l.txMbps, 0);
                  if (sumRx + sumTx <= 0) return null;
                  const rxPct = Math.round((sumRx / (sumRx + sumTx)) * 100);
                  return (
                    <div className="omada-topo-rate-bar">
                      <div>
                        Aggregate Traffic: ↓ {formatRate(sumRx)} · ↑ {formatRate(sumTx)}
                      </div>
                      <div className="omada-topo-bar-track">
                        <div
                          style={{
                            width: `${rxPct}%`,
                            backgroundColor: paletteColors.rx[1],
                          }}
                        />
                        <div
                          style={{
                            width: `${100 - rxPct}%`,
                            backgroundColor: paletteColors.tx[1],
                          }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              selectedLink && (
                <>
                  <div className="omada-topo-insp-head">
                    <h3>
                      {(filteredGraph.nodeMap.get(selectedLink.from)?.label ??
                        selectedLink.from) +
                        ' → ' +
                        (filteredGraph.nodeMap.get(selectedLink.to)?.label ??
                          selectedLink.to)}
                    </h3>
                    <button
                      type="button"
                      aria-label="Close inspector"
                      className="omada-topo-insp-close"
                      onClick={handleClearSelection}
                    >
                      ×
                    </button>
                  </div>
                  <dl className="omada-topo-kv">
                    <dt>Medium</dt>
                    <dd>{selectedLink.medium.toUpperCase()}</dd>
                    {(selectedLink.fromPort || selectedLink.toPort) && (
                      <>
                        <dt>Ports</dt>
                        <dd>
                          {[selectedLink.fromPort, selectedLink.toPort]
                            .filter(Boolean)
                            .join(' → ')}
                        </dd>
                      </>
                    )}
                    <dt>Link Speed</dt>
                    <dd>{selectedLink.speed || 'Auto'}</dd>
                    {selectedLink.poe && (
                      <>
                        <dt>PoE</dt>
                        <dd>Active</dd>
                      </>
                    )}
                    {selectedLink.band && (
                      <>
                        <dt>RF Band</dt>
                        <dd>{selectedLink.band}</dd>
                      </>
                    )}
                    {selectedLink.ssid && (
                      <>
                        <dt>SSID</dt>
                        <dd>{selectedLink.ssid}</dd>
                      </>
                    )}
                    {selectedLink.vlan.length > 0 && (
                      <>
                        <dt>VLANs</dt>
                        <dd>{selectedLink.vlan.join(', ')}</dd>
                      </>
                    )}
                    <dt>Downlink</dt>
                    <dd>{formatRate(selectedLink.rxMbps)}</dd>
                    <dt>Uplink</dt>
                    <dd>{formatRate(selectedLink.txMbps)}</dd>
                    <dt>Utilization</dt>
                    <dd>{Math.round(selectedLink.utilization * 100)}%</dd>
                  </dl>
                </>
              )
            )}
          </aside>
        )}

        {/* Bottom-Left Floating Controls: (i) Legend, Layout Toggle, Recenter / + / - */}
        <div className="absolute bottom-3 left-3 z-20 flex flex-col gap-2.5">
          <Popover
            open={legendOpen}
            onOpenChange={setLegendOpen}
            trigger="click"
            placement="rightBottom"
            content={legendContent}
          >
            <button
              type="button"
              aria-label="Topology legend"
              data-testid="topo-legend-btn"
              className="omada-map-floating-card flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[4px] text-[var(--omada-text-secondary)] transition-colors hover:text-[var(--omada-brand-text)]"
            >
              <SIcon name="topo-icon-property-1-9" size={16} />
            </button>
          </Popover>

          <button
            type="button"
            aria-label={
              layout === 'horizontal'
                ? 'Switch to vertical topology layout'
                : 'Switch to horizontal topology layout'
            }
            data-testid="topo-layout-toggle-btn"
            onClick={handleToggleLayout}
            className="omada-map-floating-card flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[4px] text-[var(--omada-text-secondary)] transition-colors hover:text-[var(--omada-brand-text)]"
          >
            <SIcon
              name={
                layout === 'horizontal' ? 'topo-icon-property-1' : 'topo-icon-property-1-2'
              }
              size={16}
            />
          </button>

          <div className="omada-map-floating-card flex w-[32px] flex-col overflow-hidden rounded-[4px]">
            <button
              type="button"
              aria-label="Recenter topology"
              data-testid="topo-recenter-btn"
              onClick={handleRecenter}
              className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center border-0 border-b border-[var(--omada-border-divider)] bg-transparent text-[var(--omada-text-secondary)] transition-colors hover:text-[var(--omada-brand-text)]"
            >
              <SIcon name="topo-icon-property-1-3" size={15} />
            </button>
            <button
              type="button"
              aria-label="Zoom in topology"
              data-testid="topo-zoom-in-btn"
              onClick={handleZoomIn}
              className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center border-0 border-b border-[var(--omada-border-divider)] bg-transparent text-[var(--omada-text-secondary)] transition-colors hover:text-[var(--omada-brand-text)]"
            >
              <SIcon name="topo-icon-property-1-4" size={15} />
            </button>
            <button
              type="button"
              aria-label="Zoom out topology"
              data-testid="topo-zoom-out-btn"
              onClick={handleZoomOut}
              className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center border-0 bg-transparent text-[var(--omada-text-secondary)] transition-colors hover:text-[var(--omada-brand-text)]"
            >
              <SIcon name="topo-icon-property-1-5" size={15} />
            </button>
          </div>
        </div>
      </div>

      {resolvedShowFooter && (
        <div className="omada-topo-footer" data-testid="topo-footer-telemetry">
          <div className="omada-topo-legend">
            <span className="omada-topo-legend-item">
              <span
                className="omada-topo-swatch"
                style={{ backgroundColor: paletteColors.rx[1] }}
              />
              {paletteColors.rxLabel}
            </span>
            <span className="omada-topo-legend-item">
              <span
                className="omada-topo-swatch"
                style={{ backgroundColor: paletteColors.tx[1] }}
              />
              {paletteColors.txLabel}
            </span>
            <span className="omada-topo-legend-item">
              <span
                className="omada-topo-swatch"
                style={{ backgroundColor: paletteColors.warn[1] }}
              />
              Congested / STP
            </span>
            <span className="omada-topo-legend-item">
              <span className="omada-topo-double-swatch" />
              MC-LAG Trunk
            </span>
            <span className="omada-topo-legend-item">
              Rows: 8px (&lt;10M) · 12px (≤5G) · 16px (&gt;5G)
            </span>
          </div>
          <div className="omada-topo-stats">
            <span>
              {filteredGraph.nodes.length} Nodes · {filteredGraph.links.length} Links
            </span>
            <span>
              ↓ {formatRate(totRx)} ↑ {formatRate(totTx)}
            </span>
            <span>Engine: {rendererBackend}</span>
          </div>
        </div>
      )}
    </div>
  );
};
