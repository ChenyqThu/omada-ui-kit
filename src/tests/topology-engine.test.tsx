import { act as reactAct, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ENTERPRISE_HA_TOPOLOGY_SEED,
  ENTERPRISE_HA_TOPOLOGY_YAML,
  OmadaAgentProvider,
  OmadaProvider,
  STopologyCanvas,
  buildLinkPath,
  computeTopologyLayout,
  decomposePath,
  normalizeTopologyGraph,
  nudgeOverlayPillsFromZoneHeaders,
  parseTopologySeed,
  stripWidthForMbps,
  type OmadaAgentRuntime,
  type PositionedTopologyLink,
  type PositionedTopologyZone,
  type TopologyGraphSeed,
} from '@/omada';
import { syncZoneBoxesFromDom } from '../omada/components/topology/topologyLayout';
import * as trafficRendererModule from '../omada/components/topology/topologyTrafficRenderer';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('STopologyCanvas & Declarative Topology Engine', () => {
  it('1. parses YAML/JSON/object seeds and normalizes spanning trunk, loop overlay promotion, and Dual-WAN deferredPeerRoots docking', () => {
    const fromYaml = parseTopologySeed(ENTERPRISE_HA_TOPOLOGY_YAML);
    const fromJson = parseTopologySeed(JSON.stringify(ENTERPRISE_HA_TOPOLOGY_SEED));
    const fromObj = parseTopologySeed(ENTERPRISE_HA_TOPOLOGY_SEED);

    expect(fromYaml.schemaVersion).toBe(1);
    expect(fromYaml.nodes).toHaveLength(15);
    expect(fromYaml.links).toHaveLength(15);
    expect(fromYaml.zones).toHaveLength(3);
    expect(fromYaml.meta?.layout).toBe('horizontal');
    expect(fromYaml.meta?.traffic?.palette).toBe('omada-emerald');

    expect(fromJson.nodes).toHaveLength(fromObj.nodes.length);
    expect(fromJson.links).toHaveLength(fromObj.links.length);
    expect(fromJson.zones).toHaveLength(fromObj.zones?.length ?? 0);

    const normalized = normalizeTopologyGraph(ENTERPRISE_HA_TOPOLOGY_YAML);
    expect(normalized.rootIds).toContain('isp-fiber');
    expect(normalized.rootIds).toContain('isp-backup');
    expect(normalized.parentOf.get('gw-core')).toBe('isp-fiber');
    expect(normalized.childrenOf.get('isp-backup')).toEqual([]);
    expect(normalized.childrenOf.get('sw-core')).toEqual(
      expect.arrayContaining(['sw-floor1', 'sw-security']),
    );

    const stpLink = normalized.links.find((l) => l.medium === 'stp-blocked');
    expect(stpLink).toBeDefined();
    expect(stpLink?.isOverlay).toBe(true);

    // Loop link not marked stp-blocked/overlay gets promoted to overlay automatically
    const cycleSeed: TopologyGraphSeed = {
      nodes: [
        { id: 'gw', role: 'gateway', label: 'GW' },
        { id: 'sw-a', role: 'switch', label: 'SW-A' },
        { id: 'sw-b', role: 'switch', label: 'SW-B' },
      ],
      links: [
        { id: 'gw-a', from: 'gw', to: 'sw-a', medium: 'wired' },
        { id: 'gw-b', from: 'gw', to: 'sw-b', medium: 'wired' },
        { id: 'a-b-loop', from: 'sw-a', to: 'sw-b', medium: 'wired' },
      ],
    };
    const cycleNorm = normalizeTopologyGraph(cycleSeed);
    expect(cycleNorm.links.find((l) => l.id === 'gw-a')?.isOverlay).toBe(false);
    expect(cycleNorm.links.find((l) => l.id === 'gw-b')?.isOverlay).toBe(false);
    expect(cycleNorm.links.find((l) => l.id === 'a-b-loop')?.isOverlay).toBe(true);

    // Dual-WAN deferredPeerRoots docking in horizontal & vertical layouts
    const horiz = computeTopologyLayout(normalized, { layout: 'horizontal' });
    const gwH = horiz.nodes.find((n) => n.node.id === 'gw-core')!;
    const ispFiberH = horiz.nodes.find((n) => n.node.id === 'isp-fiber')!;
    const ispBackupH = horiz.nodes.find((n) => n.node.id === 'isp-backup')!;
    expect(ispBackupH.depth).toBe(0);
    expect(ispBackupH.x).toBe(gwH.x - 380);
    expect(ispBackupH.x).toBe(ispFiberH.x);
    expect(ispBackupH.y).toBe(gwH.y + 152);

    const vert = computeTopologyLayout(normalized, { layout: 'vertical' });
    const gwV = vert.nodes.find((n) => n.node.id === 'gw-core')!;
    const ispFiberV = vert.nodes.find((n) => n.node.id === 'isp-fiber')!;
    const ispBackupV = vert.nodes.find((n) => n.node.id === 'isp-backup')!;
    expect(ispBackupV.depth).toBe(0);
    expect(ispBackupV.x).toBe(gwV.x + 190);
    expect(ispBackupV.y).toBe(gwV.y - 276);
    expect(ispBackupV.y).toBe(ispFiberV.y);
  });

  it('2. renders MC-LAG as a single unified route with cased double-line SVG knockout strokes and "═ MC-LAG 20G" pill', () => {
    const normalized = normalizeTopologyGraph(ENTERPRISE_HA_TOPOLOGY_SEED);
    const layout = computeTopologyLayout(normalized, { layout: 'horizontal' });

    const mclagLinks = layout.links.filter((pl) => pl.link.medium === 'mclag');
    expect(mclagLinks).toHaveLength(2);
    for (const pl of mclagLinks) {
      expect(pl.isDoubleLine).toBe(true);
      expect(pl.paths).toHaveLength(1);
    }

    const { container } = render(
      <OmadaProvider defaultThemeMode="light">
        <STopologyCanvas graph={ENTERPRISE_HA_TOPOLOGY_SEED} />
      </OmadaProvider>,
    );

    const linksSvg = container.querySelector('svg.omada-topo-links-svg');
    expect(linksSvg).not.toBeNull();
    const knockouts = linksSvg!.querySelectorAll('path.omada-topo-link-knockout');
    expect(knockouts).toHaveLength(2);

    for (const knockout of Array.from(knockouts)) {
      const group = knockout.parentElement!;
      const basePath = group.querySelector('path.omada-topo-link-base');
      const hitPath = group.querySelector('path.omada-topo-link-hit');
      expect(basePath).not.toBeNull();
      expect(hitPath).not.toBeNull();
      expect(knockout).toHaveAttribute('stroke', 'var(--omada-bg-surface)');
      // Single unified route: base, knockout, and hit paths share the exact same `d`
      const d = basePath!.getAttribute('d');
      expect(d).toBeTruthy();
      expect(knockout.getAttribute('d')).toBe(d);
      expect(hitPath!.getAttribute('d')).toBe(d);
      expect(group.querySelectorAll('path.omada-topo-link-base')).toHaveLength(1);
    }

    const mclagPills = screen.getAllByText(/═ MC-LAG 20G/);
    expect(mclagPills).toHaveLength(2);
  });

  it('3. maps bandwidth throughput to exact 4.0px SDF pitch multiples via stripWidthForMbps', () => {
    expect(stripWidthForMbps(0)).toBe(0);
    expect(stripWidthForMbps(-5)).toBe(0);
    expect(stripWidthForMbps(8.5)).toBe(8);
    expect(stripWidthForMbps(10)).toBe(12);
    expect(stripWidthForMbps(5000)).toBe(12);
    expect(stripWidthForMbps(5001)).toBe(16);

    for (const mbps of [0.1, 8.5, 10, 2500, 5000, 5001, 20000]) {
      const w = stripWidthForMbps(mbps);
      expect(w % 4).toBe(0);
    }
  });

  it('4. decomposes 90° rounded Q corners with exact horizontal/vertical extensions and squareCorners bitmasks', () => {
    // Horizontal bent path (r = 5, width = 12 => halfW = 6)
    // Downward S-bend: horizontal (+x) -> vertical (+y) -> horizontal (+x)
    const routeDown = buildLinkPath(0, 0, 200, 100, false, 0.44);
    expect(routeDown.d).toContain('Q 88 0, 88 5');
    expect(routeDown.d).toContain('Q 88 100, 93 100');

    const segsDown = decomposePath(routeDown.d, 12);
    expect(segsDown).toHaveLength(3);

    // First horizontal segment: extStart = 0, extEnd = cr(5) + width/2(6) = 11
    expect(segsDown[0].isHorizontal).toBe(true);
    expect(segsDown[0].length).toBeCloseTo(83 + 11, 5);
    expect(segsDown[0].squareCorners).toEqual([1, 0, 1, 1]);

    // Middle vertical segment: extStart = extEnd = cr(5) - width/2(6) + 0.25 = -0.75
    expect(segsDown[1].isHorizontal).toBe(false);
    expect(segsDown[1].length).toBeCloseTo(90 - 0.75 - 0.75, 5);
    expect(segsDown[1].squareCorners).toEqual([1, 1, 1, 1]);

    // Final horizontal segment: extStart = 11, extEnd = 0
    expect(segsDown[2].isHorizontal).toBe(true);
    expect(segsDown[2].length).toBeCloseTo(107 + 11, 5);
    expect(segsDown[2].squareCorners).toEqual([1, 1, 0, 1]);

    // U-shaped path going UP into horizontal (+x) then UP out of horizontal => [0, 1, 1, 0]
    const upTurnPath = [
      'M 0 100',
      'L 0 55',
      'Q 0 50, 5 50',
      'L 95 50',
      'Q 100 50, 100 45',
      'L 100 0',
    ].join(' ');
    const upSegs = decomposePath(upTurnPath, 12);
    expect(upSegs).toHaveLength(3);
    expect(upSegs[0].squareCorners).toEqual([1, 1, 1, 1]);
    expect(upSegs[1].isHorizontal).toBe(true);
    expect(upSegs[1].length).toBeCloseTo(90 + 11 + 11, 5);
    expect(upSegs[1].squareCorners).toEqual([0, 1, 1, 0]);
    expect(upSegs[2].squareCorners).toEqual([1, 1, 1, 1]);

    // zeroBetweenQ: zero-length L between two Q curves at r = 5, width = 8 (halfW = 4)
    const zeroBridgePath = [
      'M 0 0',
      'L 45 0',
      'Q 50 0, 50 5',
      'L 50 5',
      'Q 50 10, 55 10',
      'L 100 10',
    ].join(' ');
    const zeroSegs = decomposePath(zeroBridgePath, 8);
    expect(zeroSegs).toHaveLength(3);
    expect(zeroSegs[0].length).toBeCloseTo(45 + (5 + 4), 5);
    // Vertical zero-length bridge has ext = cr(5) - 4 + 0.25 = 1.25 on both ends => 2.5
    expect(zeroSegs[1].isHorizontal).toBe(false);
    expect(zeroSegs[1].length).toBeCloseTo(1.25 + 1.25, 5);
    expect(zeroSegs[1].squareCorners).toEqual([1, 1, 1, 1]);
  });

  it('5. centers STP-blocked overlay pills in horizontal/vertical layouts, nudges pills clear of zone headers, and ensures 100% zone containment', () => {
    const normalized = normalizeTopologyGraph(ENTERPRISE_HA_TOPOLOGY_SEED);

    for (const mode of ['horizontal', 'vertical'] as const) {
      const layout = computeTopologyLayout(normalized, { layout: mode });
      const stp = layout.links.find((l) => l.link.medium === 'stp-blocked')!;
      const sw1 = layout.nodes.find((n) => n.node.id === 'sw-floor1')!;
      const sw2 = layout.nodes.find((n) => n.node.id === 'sw-security')!;

      expect(stp).toBeDefined();
      if (mode === 'horizontal') {
        expect(stp.verticalSpan).not.toBeNull();
        expect(stp.midX).toBeCloseTo((sw1.x + sw2.x) * 0.5, 4);
        // Must be clear of all zone top headers and bottom borders
        for (const z of layout.zones) {
          if (stp.midX >= z.x - 24 && stp.midX <= z.x + z.width + 24) {
            expect(stp.midY < z.y - 18 || stp.midY > z.y + 42).toBe(true);
            expect(Math.abs(stp.midY - (z.y + z.height))).toBeGreaterThan(16);
          }
        }
      } else {
        expect(stp.verticalSpan).toBeNull();
        expect(stp.midY).toBeCloseTo((sw1.y + sw2.y) * 0.5, 4);
        const expectedMinX = Math.min(sw1.x, sw2.x) + 68;
        const expectedMaxX = Math.max(sw1.x, sw2.x) - 68;
        expect(stp.midX).toBeCloseTo((expectedMinX + expectedMaxX) * 0.5, 4);
      }

      // Check initial zone containment + DOM-refined syncZoneBoxesFromDom containment for cards + hubs
      const nodeSizes = new Map<string, { width: number; height: number }>();
      layout.nodes.forEach((pn) => {
        nodeSizes.set(pn.node.id, { width: 140, height: 124 });
      });
      const synced = syncZoneBoxesFromDom(layout, nodeSizes);

      for (const z of synced.zones) {
        const members = layout.nodes.filter((pn) => pn.node.zone === z.id);
        expect(members.length).toBeGreaterThan(0);
        for (const m of members) {
          expect(m.x - 70).toBeGreaterThanOrEqual(z.x);
          expect(m.x + 70).toBeLessThanOrEqual(z.x + z.width);
          expect(m.y - 62).toBeGreaterThanOrEqual(z.y);
          expect(m.y + 62).toBeLessThanOrEqual(z.y + z.height);
          if (m.collapsible && m.hubX !== null && m.hubY !== null) {
            expect(m.hubX - 14).toBeGreaterThanOrEqual(z.x);
            expect(m.hubX + 14).toBeLessThanOrEqual(z.x + z.width);
            expect(m.hubY - 14).toBeGreaterThanOrEqual(z.y);
            expect(m.hubY + 14).toBeLessThanOrEqual(z.y + z.height);
          }
        }
      }
    }

    // Direct nudgeOverlayPillsFromZoneHeaders check when midpoint collides with zone top header
    const testZones: PositionedTopologyZone[] = [
      { id: 'z1', label: 'Zone 1', x: 100, y: 210, width: 240, height: 180 },
    ];
    const testLink: PositionedTopologyLink = {
      link: {
        id: 'stp-test',
        from: 'a',
        to: 'b',
        fromPort: '',
        toPort: '',
        medium: 'stp-blocked',
        speed: '10 Gbps',
        band: '',
        ssid: '',
        poe: false,
        dashed: false,
        vlan: [],
        rxMbps: 0,
        txMbps: 0,
        totalMbps: 0,
        rxRatio: 0.5,
        utilization: 0,
        status: 'blocked',
        isOverlay: true,
      },
      isDoubleLine: false,
      paths: [{ track: 'normal', d: 'M 200 100 L 200 340' }],
      midX: 200,
      midY: 220, // inside zone top header [192..252]
      verticalSpan: [100, 340],
      softSourceCap: false,
    };
    const pillEl = document.createElement('button');
    pillEl.style.top = '220px';
    nudgeOverlayPillsFromZoneHeaders(
      [testLink],
      testZones,
      new Map([['stp-test', pillEl]]),
    );
    expect(testLink.midY < 192 || testLink.midY > 252).toBe(true);
    expect(pillEl.style.top).toBe(`${testLink.midY}px`);
  });

  it('6. exposes agentId WebMCP controls/actions and computes deterministic trafficTimeSec * 28.8 particle distance', () => {
    const renderedDistances: number[] = [];
    const origCreate = trafficRendererModule.createTrafficRenderer;
    vi.spyOn(trafficRendererModule, 'createTrafficRenderer').mockImplementation((canvas) => {
      const handle = origCreate(canvas);
      const origRender = handle.render;
      return {
        ...handle,
        render: (state) => {
          renderedDistances.push(state.distance);
          origRender(state);
        },
      };
    });
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    const { rerender } = render(
      <OmadaProvider defaultThemeMode="light" motionMode="deterministic">
        <OmadaAgentProvider exposeWindowBridge registerWebMcp={false}>
          <STopologyCanvas
            agentId="demo.topology"
            graph={ENTERPRISE_HA_TOPOLOGY_SEED}
            trafficTimeSec={2.5}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    // Deterministic motion: zero rAF scheduling and exact distance = trafficTimeSec * 28.8
    expect(rafSpy).not.toHaveBeenCalled();
    expect(renderedDistances.at(-1)).toBeCloseTo(2.5 * 28.8, 5);

    rerender(
      <OmadaProvider defaultThemeMode="light" motionMode="deterministic">
        <OmadaAgentProvider exposeWindowBridge registerWebMcp={false}>
          <STopologyCanvas
            agentId="demo.topology"
            graph={ENTERPRISE_HA_TOPOLOGY_SEED}
            trafficTimeSec={5}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );
    expect(rafSpy).not.toHaveBeenCalled();
    expect(renderedDistances.at(-1)).toBeCloseTo(5 * 28.8, 5);

    const win = window as unknown as { __OMADA_AGENT__?: OmadaAgentRuntime };
    expect(win.__OMADA_AGENT__).toBeDefined();
    const agent = win.__OMADA_AGENT__!;

    const initialSnap = agent.query({ id: 'demo.topology' })[0];
    expect(initialSnap).toBeDefined();
    expect(initialSnap.value).toMatchObject({
      nodeCount: 15,
      linkCount: 15,
      layout: 'horizontal',
      showTrafficFlow: true,
      trafficPalette: 'omada-emerald',
      iconMode: 'auto',
      selected: null,
      collapsedNodeIds: [],
    });

    const canvasRoot = screen.getByTestId('topology-canvas');

    reactAct(() => {
      agent.act('demo.topology', 'setLayout', 'vertical');
    });
    expect(canvasRoot).toHaveAttribute('data-layout', 'vertical');

    reactAct(() => {
      agent.act('demo.topology', 'setTrafficFlow', false);
    });
    expect(canvasRoot).toHaveAttribute('data-traffic-flow', 'false');

    reactAct(() => {
      agent.act('demo.topology', 'setTrafficFlow', true);
      agent.act('demo.topology', 'setTrafficPalette', 'unifi-cyber');
      agent.act('demo.topology', 'setIconMode', 'generic');
    });
    expect(canvasRoot).toHaveAttribute('data-traffic-flow', 'true');
    expect(canvasRoot).toHaveAttribute('data-traffic-palette', 'unifi-cyber');
    expect(canvasRoot).toHaveAttribute('data-icon-mode', 'generic');

    reactAct(() => {
      agent.act('demo.topology', 'selectNode', 'sw-core');
    });
    expect(screen.getByTestId('topo-inspector')).toHaveTextContent('Core-Agg-SX3016F');
    expect(agent.query({ id: 'demo.topology' })[0].value).toMatchObject({
      selected: { kind: 'node', id: 'sw-core' },
    });

    const stpLinkId = (
      initialSnap.value as { blockedLinks: string[] }
    ).blockedLinks[0];
    reactAct(() => {
      agent.act('demo.topology', 'selectLink', stpLinkId);
    });
    expect(screen.getByTestId('topo-inspector')).toHaveTextContent('STP-BLOCKED');
    expect(agent.query({ id: 'demo.topology' })[0].value).toMatchObject({
      selected: { kind: 'link', id: stpLinkId },
    });

    reactAct(() => {
      agent.act('demo.topology', 'toggleCollapse', 'sw-core');
    });
    expect(agent.query({ id: 'demo.topology' })[0].value).toMatchObject({
      collapsedNodeIds: ['sw-core'],
    });
    expect(screen.getByTestId('topo-hub-sw-core')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('topo-node-sw-floor1')).toBeNull();
  });
});
