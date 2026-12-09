import React from 'react';
import type {
  GenericTopologyIconName,
  NormalizedTopologyGraph,
  PositionedTopologyLink,
  PositionedTopologyNode,
  PositionedTopologyZone,
  TopologyLayoutBounds,
  TopologyLayoutMode,
  TopologyLayoutResult,
} from './topologyTypes';

export interface LinkPathRoute {
  d: string;
  midX: number;
  midY: number;
  verticalSpan?: [number, number];
}

/**
 * Orthogonal rounded elbow SVG path builder (`r = 5`, `M -> L -> Q -> L`).
 * Produces a single unified route with exact pill anchor coordinates.
 */
export function buildLinkPath(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  isVertical: boolean,
  bendRatio = 0.44,
  pillMode: 'default' | 'aligned' | 'source' = 'default',
): LinkPathRoute {
  const r = 5;
  const ratio = bendRatio;
  const alignedT = ratio + (1 - ratio) * 0.5;

  if (isVertical) {
    if (Math.abs(tx - sx) < 1) {
      const tV = pillMode === 'aligned' ? alignedT : 0.5;
      const pY = sy + (ty - sy) * tV;
      return {
        d: `M ${sx} ${sy} L ${tx} ${ty}`,
        midX: sx,
        midY: pY,
        verticalSpan: [Math.min(sy, ty), Math.max(sy, ty)],
      };
    }
    const midY = sy + (ty - sy) * ratio;
    const sgnX = tx > sx ? 1 : -1;
    const sgnY = ty >= sy ? 1 : -1;
    const crV = Math.min(r, Math.abs(tx - sx) * 0.5, Math.abs(midY - sy), Math.abs(ty - midY));
    const dV = [
      `M ${sx} ${sy}`,
      `L ${sx} ${midY - sgnY * crV}`,
      `Q ${sx} ${midY}, ${sx + sgnX * crV} ${midY}`,
      `L ${tx - sgnX * crV} ${midY}`,
      `Q ${tx} ${midY}, ${tx} ${midY + sgnY * crV}`,
      `L ${tx} ${ty}`,
    ].join(' ');
    if (pillMode === 'source') {
      return {
        d: dV,
        midX: sx,
        midY: (sy + midY) * 0.5,
        verticalSpan: [Math.min(sy, midY), Math.max(sy, midY)],
      };
    }
    return {
      d: dV,
      midX: tx,
      midY: (midY + ty) * 0.5,
      verticalSpan: [Math.min(midY, ty), Math.max(midY, ty)],
    };
  }

  if (Math.abs(ty - sy) < 1) {
    const tH = pillMode === 'aligned' ? alignedT : 0.5;
    return {
      d: `M ${sx} ${sy} L ${tx} ${ty}`,
      midX: sx + (tx - sx) * tH,
      midY: sy,
    };
  }
  const midX = sx + (tx - sx) * ratio;
  const hsX = tx >= sx ? 1 : -1;
  const hsY = ty > sy ? 1 : -1;
  const crH = Math.min(r, Math.abs(ty - sy) * 0.5, Math.abs(midX - sx), Math.abs(tx - midX));
  const dH = [
    `M ${sx} ${sy}`,
    `L ${midX - hsX * crH} ${sy}`,
    `Q ${midX} ${sy}, ${midX} ${sy + hsY * crH}`,
    `L ${midX} ${ty - hsY * crH}`,
    `Q ${midX} ${ty}, ${midX + hsX * crH} ${ty}`,
    `L ${tx} ${ty}`,
  ].join(' ');
  if (pillMode === 'source') {
    return { d: dH, midX, midY: (sy + ty) * 0.5 };
  }
  return { d: dH, midX: (midX + tx) * 0.5, midY: ty };
}

/**
 * Geometry-aware overlay router for STP-blocked, HA-sync, and cross-tier peer arcs.
 */
export function buildOverlayRoute(
  sp: { x: number; y: number },
  tp: { x: number; y: number },
  allPosList: Array<{ id: string; x: number; y: number }>,
  fromId: string,
  toId: string,
  overlayIdx: number,
): LinkPathRoute {
  const HALF_W = 68;
  const HALF_H = 58;
  const r = 5;

  // Case A: Same-row horizontal peers
  if (Math.abs(sp.y - tp.y) < 30) {
    const L = sp.x <= tp.x ? sp : tp;
    const R = sp.x <= tp.x ? tp : sp;
    const blockedBetweenH = allPosList.some(
      (o) =>
        o.id !== fromId &&
        o.id !== toId &&
        Math.abs(o.y - L.y) < 65 &&
        o.x > L.x + 20 &&
        o.x < R.x - 20,
    );
    if (!blockedBetweenH) {
      const x0 = L.x + HALF_W;
      const x1 = R.x - HALF_W;
      const yMid = (L.y + R.y) * 0.5;
      return {
        d: `M ${x0} ${yMid} L ${x1} ${yMid}`,
        midX: (x0 + x1) * 0.5,
        midY: yMid,
      };
    }
    const archY = Math.max(L.y, R.y) + HALF_H + 34 + overlayIdx * 24;
    const yStart = L.y + HALF_H;
    const yEnd = R.y + HALF_H;
    const cr = Math.min(r, Math.abs(R.x - L.x) * 0.25, Math.abs(archY - yStart));
    const dArchH = [
      `M ${L.x} ${yStart}`,
      `L ${L.x} ${archY - cr}`,
      `Q ${L.x} ${archY}, ${L.x + cr} ${archY}`,
      `L ${R.x - cr} ${archY}`,
      `Q ${R.x} ${archY}, ${R.x} ${archY - cr}`,
      `L ${R.x} ${yEnd}`,
    ].join(' ');
    return { d: dArchH, midX: (L.x + R.x) * 0.5, midY: archY };
  }

  // Case B: Same-column vertical peers
  if (Math.abs(sp.x - tp.x) < 30) {
    const T = sp.y <= tp.y ? sp : tp;
    const B = sp.y <= tp.y ? tp : sp;
    const blockedBetweenV = allPosList.some(
      (o) =>
        o.id !== fromId &&
        o.id !== toId &&
        Math.abs(o.x - T.x) < 85 &&
        o.y > T.y + 20 &&
        o.y < B.y - 20,
    );
    if (!blockedBetweenV) {
      const y0 = T.y + HALF_H;
      const y1 = B.y - HALF_H;
      const xMid = (T.x + B.x) * 0.5;
      return {
        d: `M ${xMid} ${y0} L ${xMid} ${y1}`,
        midX: xMid,
        midY: (y0 + y1) * 0.5,
        verticalSpan: [y0, y1],
      };
    }
    const archX = Math.max(T.x, B.x) + HALF_W + 38 + overlayIdx * 24;
    const xStart = T.x + HALF_W;
    const xEnd = B.x + HALF_W;
    const crV = Math.min(r, Math.abs(B.y - T.y) * 0.25, Math.abs(archX - xStart));
    const dArchV = [
      `M ${xStart} ${T.y}`,
      `L ${archX - crV} ${T.y}`,
      `Q ${archX} ${T.y}, ${archX} ${T.y + crV}`,
      `L ${archX} ${B.y - crV}`,
      `Q ${archX} ${B.y}, ${archX - crV} ${B.y}`,
      `L ${xEnd} ${B.y}`,
    ].join(' ');
    return { d: dArchV, midX: archX, midY: (T.y + B.y) * 0.5 };
  }

  // Case C: Diagonal cross-tier overlay
  const isMoreVert = Math.abs(tp.y - sp.y) >= Math.abs(tp.x - sp.x);
  const sx = isMoreVert ? sp.x : tp.x > sp.x ? sp.x + HALF_W : sp.x - HALF_W;
  const sy = isMoreVert ? (tp.y > sp.y ? sp.y + HALF_H : sp.y - HALF_H) : sp.y;
  const tx = isMoreVert ? tp.x : tp.x > sp.x ? tp.x - HALF_W : tp.x + HALF_W;
  const ty = isMoreVert ? (tp.y > sp.y ? tp.y - HALF_H : tp.y + HALF_H) : tp.y;
  return buildLinkPath(sx, sy, tx, ty, isMoreVert, 0.5);
}

/**
 * Keeps vertical overlay link pills (such as STP Blocked in horizontal layout) clear of
 * zone header labels and dashed borders.
 */
export function nudgeOverlayPillsFromZoneHeaders(
  links: PositionedTopologyLink[],
  zones: PositionedTopologyZone[],
  pillDomMap?: Map<string, HTMLElement> | null,
): void {
  if (!zones || zones.length === 0) return;

  const hitsZoneChrome = (x: number, y: number): PositionedTopologyZone | null => {
    for (const z of zones) {
      if (x < z.x - 24 || x > z.x + z.width + 24) continue;
      if (y >= z.y - 18 && y <= z.y + 42) return z;
      if (Math.abs(y - (z.y + z.height)) <= 16) return z;
    }
    return null;
  };

  for (const pl of links) {
    if (!pl.verticalSpan) continue;
    const [y0, y1] = pl.verticalSpan;
    const baseY = pl.midY;
    let bestY = baseY;
    const hit = hitsZoneChrome(pl.midX, baseY);
    if (hit) {
      const candidates = [
        (y0 + hit.y - 20) * 0.5,
        (hit.y + 44 + y1) * 0.5,
        hit.y + 58,
        y0 + (y1 - y0) * 0.25,
        y0 + (y1 - y0) * 0.75,
      ];
      let bestDist = Infinity;
      for (const cy of candidates) {
        if (cy < y0 + 18 || cy > y1 - 18) continue;
        if (!hitsZoneChrome(pl.midX, cy)) {
          const d = Math.abs(cy - baseY);
          if (d < bestDist) {
            bestDist = d;
            bestY = cy;
          }
        }
      }
    }
    pl.midY = bestY;
    const domEl = pillDomMap?.get(pl.link.id);
    if (domEl) {
      domEl.style.top = `${bestY}px`;
    }
  }
}

/**
 * Computes deterministic tidy hierarchical positions, orthogonal rounded link paths,
 * collapsible subtree hubs, and initial zone boxes for a normalized topology graph.
 */
export function computeTopologyLayout(
  graph: NormalizedTopologyGraph,
  options: {
    layout?: TopologyLayoutMode;
    collapsedIds?: Set<string>;
  } = {},
): TopologyLayoutResult {
  const layout: TopologyLayoutMode =
    options.layout === 'vertical' ? 'vertical' : 'horizontal';
  const collapsedIds =
    options.collapsedIds instanceof Set ? options.collapsedIds : new Set<string>();
  const isVertical = layout === 'vertical';

  const RANK_STEP = isVertical ? 276 : 380;
  const SIBLING_STEP = isVertical ? 190 : 152;
  const PAD_X = 120;
  const PAD_Y = 112;

  const hiddenSet = new Set<string>();
  const descendantCounts = new Map<string, number>();

  const countDesc = (id: string): number => {
    const kids = graph.childrenOf.get(id) || [];
    let total = 0;
    for (const k of kids) total += 1 + countDesc(k);
    descendantCounts.set(id, total);
    return total;
  };
  graph.rootIds.forEach(countDesc);

  const markHidden = (id: string) => {
    hiddenSet.add(id);
    const kids = graph.childrenOf.get(id) || [];
    kids.forEach(markHidden);
  };
  collapsedIds.forEach((cid) => {
    const kids = graph.childrenOf.get(cid) || [];
    kids.forEach(markHidden);
  });

  const spanMap = new Map<string, number>();
  const measureSpan = (id: string): number => {
    const kids = (graph.childrenOf.get(id) || []).filter((k) => !hiddenSet.has(k));
    if (kids.length === 0) {
      spanMap.set(id, 1);
      return 1;
    }
    let sum = 0;
    for (const k of kids) sum += measureSpan(k);
    const span = Math.max(1, sum);
    spanMap.set(id, span);
    return span;
  };
  graph.rootIds.forEach((rid) => {
    if (!hiddenSet.has(rid)) measureSpan(rid);
  });

  const posMap = new Map<string, { x: number; y: number }>();
  const depthMap = new Map<string, number>();
  let cursor = 0;

  const placeSubtree = (id: string, depth: number, slotStart: number): number => {
    depthMap.set(id, depth);
    const kids = (graph.childrenOf.get(id) || []).filter((k) => !hiddenSet.has(k));
    const node = graph.nodeMap.get(id);
    const span = spanMap.get(id) || 1;
    let breadthCenter: number;

    if (kids.length === 0) {
      breadthCenter = slotStart + (span - 1) * 0.5;
    } else {
      let childCursor = slotStart;
      const childCenters: number[] = [];
      for (const kid of kids) {
        const kSpan = spanMap.get(kid) || 1;
        const cCenter = placeSubtree(kid, depth + 1, childCursor);
        childCenters.push(cCenter);
        childCursor += kSpan;
      }
      breadthCenter = (childCenters[0] + childCenters[childCenters.length - 1]) * 0.5;
    }

    let x = isVertical
      ? PAD_X + breadthCenter * SIBLING_STEP
      : PAD_X + depth * RANK_STEP;
    let y = isVertical
      ? PAD_Y + depth * RANK_STEP
      : PAD_Y + breadthCenter * SIBLING_STEP;
    if (node?.pin) {
      x = node.pin.x;
      y = node.pin.y;
    }
    posMap.set(id, { x, y });
    return breadthCenter;
  };

  const deferredPeerRoots: Array<{ id: string; targetId: string }> = [];
  graph.rootIds.forEach((rid) => {
    if (hiddenSet.has(rid)) return;
    const kids = (graph.childrenOf.get(rid) || []).filter((k) => !hiddenSet.has(k));
    const peerLink =
      kids.length === 0
        ? graph.links.find((l) => l.from === rid && !hiddenSet.has(l.to))
        : undefined;
    if (peerLink && graph.rootIds.length > 1) {
      deferredPeerRoots.push({ id: rid, targetId: peerLink.to });
      return;
    }
    const sp = spanMap.get(rid) || 1;
    placeSubtree(rid, 0, cursor);
    cursor += sp;
  });

  deferredPeerRoots.forEach((item, idx) => {
    const tp = posMap.get(item.targetId);
    if (tp) {
      const peerOffset = (idx + 1) * SIBLING_STEP;
      posMap.set(
        item.id,
        isVertical
          ? { x: tp.x + peerOffset, y: tp.y - RANK_STEP }
          : { x: tp.x - RANK_STEP, y: tp.y + peerOffset },
      );
      depthMap.set(item.id, Math.max(0, (depthMap.get(item.targetId) || 1) - 1));
    } else {
      placeSubtree(item.id, 0, cursor);
      cursor += 1;
    }
  });

  const positionedNodes: PositionedTopologyNode[] = [];
  const allPosList: Array<{ id: string; x: number; y: number }> = [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  graph.nodes.forEach((n) => {
    if (hiddenSet.has(n.id)) return;
    const p = posMap.get(n.id) || { x: PAD_X, y: PAD_Y };
    const allKids = graph.childrenOf.get(n.id) || [];
    const desc = descendantCounts.get(n.id) || 0;
    const collapsible =
      n.collapsible !== undefined
        ? Boolean(n.collapsible && allKids.length > 0)
        : allKids.length >= 2 || desc >= 3;
    const isCollapsed = collapsedIds.has(n.id);
    const hubX = collapsible ? (isVertical ? p.x : p.x + 82) : null;
    const hubY = collapsible ? (isVertical ? p.y + 72 : p.y) : null;

    minX = Math.min(minX, p.x - 84);
    minY = Math.min(minY, p.y - 76);
    maxX = Math.max(maxX, p.x + (hubX !== null ? 96 : 84));
    maxY = Math.max(maxY, p.y + (hubY !== null ? 86 : 76));

    allPosList.push({ id: n.id, x: p.x, y: p.y });
    positionedNodes.push({
      node: n,
      x: p.x,
      y: p.y,
      depth: depthMap.get(n.id) || 0,
      collapsible,
      isCollapsed,
      hiddenCount: isCollapsed ? desc : 0,
      hubX,
      hubY,
    });
  });

  const positionedLinks: PositionedTopologyLink[] = [];
  let overlayIndex = 0;

  const visOutCount = new Map<string, number>();
  const visInCount = new Map<string, number>();
  graph.links.forEach((l) => {
    if (hiddenSet.has(l.from) || hiddenSet.has(l.to)) return;
    const sp0 = posMap.get(l.from);
    const tp0 = posMap.get(l.to);
    if (!sp0 || !tp0) return;
    const wanPeer =
      l.isOverlay &&
      l.medium !== 'stp-blocked' &&
      l.medium !== 'ha-sync' &&
      (isVertical ? sp0.y < tp0.y - 20 : sp0.x < tp0.x - 20);
    if (l.isOverlay && !wanPeer) return;
    visOutCount.set(l.from, (visOutCount.get(l.from) || 0) + 1);
    visInCount.set(l.to, (visInCount.get(l.to) || 0) + 1);
  });

  graph.links.forEach((l) => {
    if (hiddenSet.has(l.from) || hiddenSet.has(l.to)) return;
    const sp = posMap.get(l.from);
    const tp = posMap.get(l.to);
    if (!sp || !tp) return;

    const isWanPeerOverlay =
      l.isOverlay &&
      l.medium !== 'stp-blocked' &&
      l.medium !== 'ha-sync' &&
      (isVertical ? sp.y < tp.y - 20 : sp.x < tp.x - 20);
    const useOverlayRoute = l.isOverlay && !isWanPeerOverlay;

    let route: LinkPathRoute;
    if (useOverlayRoute) {
      route = buildOverlayRoute(sp, tp, allPosList, l.from, l.to, overlayIndex);
      overlayIndex += 1;
      minX = Math.min(minX, route.midX - 60);
      maxX = Math.max(maxX, route.midX + 60);
      maxY = Math.max(maxY, route.midY + 40);
    } else {
      const sx = isVertical ? sp.x : sp.x + 68;
      const sy = isVertical ? sp.y + 58 : sp.y;
      const tx = isVertical ? tp.x : tp.x - 68;
      const ty = isVertical ? tp.y - 58 : tp.y;
      const pMode = isWanPeerOverlay
        ? 'source'
        : (visOutCount.get(l.from) || 0) > 1 || (visInCount.get(l.to) || 0) > 1
          ? 'aligned'
          : 'default';
      route = buildLinkPath(sx, sy, tx, ty, isVertical, 0.36, pMode);
    }

    const srcNode = graph.nodeMap.get(l.from);
    positionedLinks.push({
      link: l,
      isDoubleLine: l.medium === 'mclag',
      paths: [{ track: 'normal', d: route.d }],
      midX: route.midX,
      midY: route.midY,
      verticalSpan: route.verticalSpan || null,
      softSourceCap: Boolean(
        srcNode &&
          (srcNode.role === 'internet' ||
            srcNode.role === 'wan' ||
            srcNode.role === 'isp'),
      ),
    });
  });

  const positionedZones: PositionedTopologyZone[] = [];
  graph.zones.forEach((z) => {
    const members = positionedNodes.filter((pn) => pn.node.zone === z.id);
    if (members.length === 0) return;
    let zx0 = Infinity;
    let zy0 = Infinity;
    let zx1 = -Infinity;
    let zy1 = -Infinity;
    members.forEach((m) => {
      zx0 = Math.min(zx0, m.x - 88);
      zx1 = Math.max(zx1, m.x + (!isVertical && m.collapsible ? 98 : 88));
      zy0 = Math.min(zy0, m.y - 98);
      zy1 = Math.max(zy1, m.y + (isVertical && m.collapsible ? 88 : 80));
    });
    positionedZones.push({
      id: z.id,
      label: z.label,
      x: zx0,
      y: zy0,
      width: zx1 - zx0,
      height: zy1 - zy0,
    });
    minX = Math.min(minX, zx0 - 20);
    minY = Math.min(minY, zy0 - 20);
    maxX = Math.max(maxX, zx1 + 24);
    maxY = Math.max(maxY, zy1 + 24);
  });

  nudgeOverlayPillsFromZoneHeaders(positionedLinks, positionedZones, null);

  const bounds: TopologyLayoutBounds = {
    minX: Number.isFinite(minX) ? minX : 0,
    minY: Number.isFinite(minY) ? minY : 0,
    width: Number.isFinite(maxX - minX) ? Math.max(520, maxX - minX) : 840,
    height: Number.isFinite(maxY - minY) ? Math.max(380, maxY - minY) : 540,
  };

  return {
    layout,
    nodes: positionedNodes,
    links: positionedLinks,
    zones: positionedZones,
    bounds,
  };
}

/**
 * Refines zone bounding boxes from measured DOM node card dimensions so zones maintain
 * 100% containment around member cards and collapsible hubs, then re-nudges overlay pills.
 */
export function syncZoneBoxesFromDom(
  layoutResult: TopologyLayoutResult,
  nodeSizes: Map<string, { width: number; height: number }>,
): {
  zones: PositionedTopologyZone[];
  bounds: TopologyLayoutBounds;
} {
  const isVert = layoutResult.layout === 'vertical';
  let bMinX = layoutResult.bounds.minX;
  let bMinY = layoutResult.bounds.minY;
  let bMaxX = bMinX + layoutResult.bounds.width;
  let bMaxY = bMinY + layoutResult.bounds.height;

  const updatedZones = layoutResult.zones.map((z) => {
    const members = layoutResult.nodes.filter((pn) => pn.node.zone === z.id);
    if (members.length === 0) return z;

    let zx0 = Infinity;
    let zy0 = Infinity;
    let zx1 = -Infinity;
    let zy1 = -Infinity;
    for (const m of members) {
      const sz = nodeSizes.get(m.node.id);
      const hw = (sz && sz.width > 0 ? sz.width : 136) * 0.5;
      const hh = (sz && sz.height > 0 ? sz.height : 122) * 0.5;
      const hubRight =
        !isVert && m.collapsible && m.hubX !== null
          ? Math.max(0, m.hubX + 14 - (m.x + hw))
          : 0;
      const hubBottom =
        isVert && m.collapsible && m.hubY !== null
          ? Math.max(0, m.hubY + 14 - (m.y + hh))
          : 0;
      zx0 = Math.min(zx0, m.x - hw - 18);
      zx1 = Math.max(zx1, m.x + hw + hubRight + 18);
      zy0 = Math.min(zy0, m.y - hh - 38);
      zy1 = Math.max(zy1, m.y + hh + hubBottom + 18);
    }

    bMinX = Math.min(bMinX, zx0 - 20);
    bMinY = Math.min(bMinY, zy0 - 20);
    bMaxX = Math.max(bMaxX, zx1 + 24);
    bMaxY = Math.max(bMaxY, zy1 + 24);

    return {
      ...z,
      x: zx0,
      y: zy0,
      width: zx1 - zx0,
      height: zy1 - zy0,
    };
  });

  nudgeOverlayPillsFromZoneHeaders(layoutResult.links, updatedZones, null);

  return {
    zones: updatedZones,
    bounds: {
      minX: bMinX,
      minY: bMinY,
      width: Math.max(520, bMaxX - bMinX),
      height: Math.max(380, bMaxY - bMinY),
    },
  };
}

type SvgShapeNode =
  | { tag: 'path'; d: string }
  | { tag: 'circle'; cx: number; cy: number; r: number; solid?: boolean }
  | { tag: 'rect'; x: number; y: number; width: number; height: number; rx?: number };

export const GENERIC_TOPOLOGY_SVG_SHAPES: Record<
  GenericTopologyIconName,
  readonly SvgShapeNode[]
> = {
  ap: [
    { tag: 'circle', cx: 12, cy: 14, r: 5.5 },
    { tag: 'circle', cx: 12, cy: 14, r: 1.4, solid: true },
    { tag: 'path', d: 'M6.3 7.5a8.2 8.2 0 0 1 11.4 0' },
    { tag: 'path', d: 'M8.8 10a4.7 4.7 0 0 1 6.4 0' },
  ],
  camera: [
    { tag: 'path', d: 'M3.5 9.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-5Z' },
    { tag: 'path', d: 'm16.5 11 4-2.2v6.4l-4-2.2' },
    { tag: 'circle', cx: 9.5, cy: 12, r: 1.8 },
  ],
  'client-laptop': [
    { tag: 'rect', x: 4, y: 5, width: 16, height: 11, rx: 1.6 },
    { tag: 'path', d: 'M2.5 19h19' },
  ],
  'client-mobile': [
    { tag: 'rect', x: 7, y: 3, width: 10, height: 18, rx: 2 },
    { tag: 'path', d: 'M10.8 17.8h2.4' },
  ],
  controller: [
    { tag: 'rect', x: 3.5, y: 4.5, width: 17, height: 15, rx: 2 },
    { tag: 'path', d: 'M3.5 9.5h17' },
    { tag: 'circle', cx: 6.8, cy: 7, r: 0.7, solid: true },
    { tag: 'circle', cx: 9.5, cy: 7, r: 0.7, solid: true },
    { tag: 'path', d: 'M7.5 15.5l2.5-2.5 2 1.8 4.5-3.8' },
  ],
  'core-switch': [
    { tag: 'rect', x: 2.5, y: 4, width: 19, height: 6.5, rx: 1.5 },
    { tag: 'rect', x: 2.5, y: 13.5, width: 19, height: 6.5, rx: 1.5 },
    { tag: 'path', d: 'M6 7.25h3M11.5 7.25h1.5M15 7.25h3M6 16.75h3M11.5 16.75h1.5M15 16.75h3' },
    { tag: 'path', d: 'M8 10.5v3M16 10.5v3' },
  ],
  firewall: [
    { tag: 'path', d: 'M12 2.8 4.5 6v5.4c0 4.6 3.1 8.4 7.5 9.8 4.4-1.4 7.5-5.2 7.5-9.8V6L12 2.8Z' },
    { tag: 'path', d: 'M5.4 10.5h13.2M6.8 14.5h10.4M12 6.5v4M9.5 10.5v4M14.5 10.5v4' },
  ],
  gateway: [
    { tag: 'rect', x: 2.5, y: 7, width: 19, height: 10, rx: 2 },
    { tag: 'path', d: 'M6 12h4M8 10l2 2-2 2' },
    { tag: 'path', d: 'M18 12h-4M16 10l-2 2 2 2' },
    { tag: 'circle', cx: 19, cy: 9.5, r: 0.7, solid: true },
  ],
  'isp-cloud': [
    { tag: 'path', d: 'M6.5 18.5h11.2a4.3 4.3 0 0 0 .8-8.52A5.8 5.8 0 0 0 7.1 8.4a3.9 3.9 0 0 0-.6 7.75' },
    { tag: 'circle', cx: 12, cy: 14, r: 2.2 },
    { tag: 'path', d: 'M12 10.2v1.6M12 16.2v1.6M8.2 14h1.6M14.2 14h1.6' },
  ],
  nas: [
    { tag: 'rect', x: 4, y: 4, width: 16, height: 16, rx: 2 },
    { tag: 'path', d: 'M9.3 4v16M14.7 4v16' },
    { tag: 'circle', cx: 6.7, cy: 16.5, r: 0.7, solid: true },
    { tag: 'circle', cx: 12, cy: 16.5, r: 0.7, solid: true },
    { tag: 'circle', cx: 17.3, cy: 16.5, r: 0.7, solid: true },
  ],
  nvr: [
    { tag: 'rect', x: 2.5, y: 7, width: 19, height: 10, rx: 1.8 },
    { tag: 'path', d: 'M6 12h4' },
    { tag: 'circle', cx: 14.5, cy: 12, r: 2.2 },
    { tag: 'circle', cx: 14.5, cy: 12, r: 0.6, solid: true },
    { tag: 'circle', cx: 19, cy: 10, r: 0.7, solid: true },
  ],
  olt: [
    { tag: 'rect', x: 2.5, y: 6, width: 19, height: 12, rx: 1.8 },
    { tag: 'path', d: 'M6 10h2.5M6 14h2.5M11 10h2.5M11 14h2.5' },
    { tag: 'circle', cx: 17.5, cy: 10, r: 1.1 },
    { tag: 'circle', cx: 17.5, cy: 14, r: 1.1 },
  ],
  onu: [
    { tag: 'rect', x: 4, y: 10.5, width: 16, height: 8, rx: 1.8 },
    { tag: 'path', d: 'M12 10.5V5' },
    { tag: 'circle', cx: 12, cy: 4.2, r: 1.2 },
    { tag: 'circle', cx: 8, cy: 14.5, r: 0.8, solid: true },
    { tag: 'path', d: 'M11.5 14.5h5' },
  ],
  'outdoor-ap': [
    { tag: 'rect', x: 8.5, y: 7.5, width: 7, height: 12.5, rx: 1.8 },
    { tag: 'path', d: 'M10.5 7.5V3.5M13.5 7.5V3.5' },
    { tag: 'path', d: 'M5.5 9.5a6.5 6.5 0 0 0 0 8M18.5 9.5a6.5 6.5 0 0 1 0 8' },
    { tag: 'circle', cx: 12, cy: 11.5, r: 0.9, solid: true },
  ],
  'poe-switch': [
    { tag: 'rect', x: 2.5, y: 8, width: 19, height: 9, rx: 1.8 },
    { tag: 'path', d: 'M6 11v3M9 11v3M12 11v3' },
    { tag: 'path', d: 'M17.5 4.2 15 9.2h2.8l-1.5 4.6 3.5-5.6H17l.5-4Z' },
  ],
  router: [
    { tag: 'rect', x: 3, y: 13, width: 18, height: 6.5, rx: 1.8 },
    { tag: 'path', d: 'M7 13V6.5M17 13V6.5' },
    { tag: 'path', d: 'M4.8 4.8a3.2 3.2 0 0 1 4.4 0M14.8 4.8a3.2 3.2 0 0 1 4.4 0' },
    { tag: 'circle', cx: 7, cy: 16.25, r: 0.8, solid: true },
    { tag: 'circle', cx: 10, cy: 16.25, r: 0.8, solid: true },
    { tag: 'path', d: 'M14 16.25h4' },
  ],
  server: [
    { tag: 'rect', x: 4, y: 3.5, width: 16, height: 5, rx: 1.2 },
    { tag: 'rect', x: 4, y: 9.5, width: 16, height: 5, rx: 1.2 },
    { tag: 'rect', x: 4, y: 15.5, width: 16, height: 5, rx: 1.2 },
    { tag: 'circle', cx: 7.5, cy: 6, r: 0.7, solid: true },
    { tag: 'circle', cx: 7.5, cy: 12, r: 0.7, solid: true },
    { tag: 'circle', cx: 7.5, cy: 18, r: 0.7, solid: true },
    { tag: 'path', d: 'M13 6h4M13 12h4M13 18h4' },
  ],
  switch: [
    { tag: 'rect', x: 2.5, y: 7.5, width: 19, height: 9, rx: 1.8 },
    { tag: 'path', d: 'M6 10.5v3M9 10.5v3M12 10.5v3M15 10.5v3' },
    { tag: 'rect', x: 17.3, y: 10.4, width: 2.2, height: 3.2, rx: 0.4 },
  ],
};

export interface GenericTopologyIconProps {
  name: GenericTopologyIconName;
  size?: number;
  className?: string;
}

/**
 * 18 vendor-neutral generic network topology SVG icons using `currentColor`
 * so light and dark themes adapt contrast automatically.
 */
export const GenericTopologyIcon: React.FC<GenericTopologyIconProps> = ({
  name,
  size = 28,
  className = '',
}) => {
  const shapes = GENERIC_TOPOLOGY_SVG_SHAPES[name] ?? GENERIC_TOPOLOGY_SVG_SHAPES.switch;
  return React.createElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      width: size,
      height: size,
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      className,
      'aria-hidden': true,
    },
    shapes.map((shape, idx) => {
      if (shape.tag === 'path') {
        return React.createElement('path', { key: idx, d: shape.d });
      }
      if (shape.tag === 'circle') {
        return React.createElement('circle', {
          key: idx,
          cx: shape.cx,
          cy: shape.cy,
          r: shape.r,
          ...(shape.solid ? { fill: 'currentColor', stroke: 'none' } : {}),
        });
      }
      return React.createElement('rect', {
        key: idx,
        x: shape.x,
        y: shape.y,
        width: shape.width,
        height: shape.height,
        rx: shape.rx,
      });
    }),
  );
};
