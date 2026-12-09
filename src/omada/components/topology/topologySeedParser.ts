import type { OmadaClientIconName, OmadaProductName } from '../../assets/assetsManifest';
import { hasOmadaProductImage } from '../../assets/SProductImage';
import type {
  GenericTopologyIconName,
  NormalizedTopologyGraph,
  NormalizedTopologyLink,
  NormalizedTopologyNode,
  TopologyGraphSeed,
  TopologyIconMode,
  TopologyLayoutMode,
  TopologyLinkMedium,
  TopologyLinkSeed,
  TopologyNodeData,
  TopologyNodeSeed,
  TopologyTrafficPalette,
  TopologyZoneSeed,
} from './topologyTypes';

const ROLE_RANK: Record<string, number> = {
  internet: 0,
  wan: 0,
  isp: 0,
  firewall: 1,
  gateway: 1,
  router: 1,
  controller: 2,
  'core-switch': 2,
  switch: 3,
  'poe-switch': 3,
  olt: 3,
  ap: 4,
  'outdoor-ap': 4,
  onu: 4,
  nvr: 4,
  server: 4,
  nas: 4,
  camera: 5,
  ipc: 5,
  client: 5,
  'client-group': 5,
};

const VALID_PALETTES = new Set<TopologyTrafficPalette>([
  'omada-emerald',
  'unifi-cyber',
  'thermal-load',
  'brand-accent',
]);

const VALID_ICON_MODES = new Set<TopologyIconMode>(['auto', 'omada', 'generic']);

const GENERIC_ICON_NAMES = new Set<GenericTopologyIconName>([
  'ap',
  'camera',
  'client-laptop',
  'client-mobile',
  'controller',
  'core-switch',
  'firewall',
  'gateway',
  'isp-cloud',
  'nas',
  'nvr',
  'olt',
  'onu',
  'outdoor-ap',
  'poe-switch',
  'router',
  'server',
  'switch',
]);

function stripYamlComments(line: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quote) {
      if (ch === '\\' && quote === '"') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitTopLevel(text: string, delimiter: string): string[] {
  const parts: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let depthBracket = 0;
  let depthBrace = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      current += ch;
      if (ch === '\\' && quote === '"' && i + 1 < text.length) {
        i += 1;
        current += text[i];
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '[') depthBracket += 1;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === '{') depthBrace += 1;
    else if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);

    if (ch === delimiter && depthBracket === 0 && depthBrace === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0 || parts.length > 0) {
    parts.push(current);
  }
  return parts;
}

function findUnquotedColonIndex(text: string): number {
  let quote: '"' | "'" | null = null;
  let depthBracket = 0;
  let depthBrace = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\' && quote === '"') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '[') depthBracket += 1;
    else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
    else if (ch === '{') depthBrace += 1;
    else if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);
    else if (
      ch === ':' &&
      depthBracket === 0 &&
      depthBrace === 0 &&
      (i + 1 === text.length || /\s/.test(text[i + 1]))
    ) {
      return i;
    }
  }
  return -1;
}

function parseYamlScalar(raw: string): unknown {
  const val = raw.trim();
  if (val === '' || val === 'null' || val === '~') return null;
  if (val === 'true') return true;
  if (val === 'false') return false;

  if (
    (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
    (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
  ) {
    const inner = val.slice(1, -1);
    if (val.startsWith('"')) {
      return inner
        .replace(/\\n/g, '\n')
        .replace(/\\t/g, '\t')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
    }
    return inner.replace(/''/g, "'");
  }

  if (val.startsWith('[') && val.endsWith(']')) {
    const inner = val.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevel(inner, ',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .map(parseYamlScalar);
  }

  if (val.startsWith('{') && val.endsWith('}')) {
    const inner = val.slice(1, -1).trim();
    const obj: Record<string, unknown> = {};
    if (!inner) return obj;
    for (const pair of splitTopLevel(inner, ',')) {
      const colonIdx = findUnquotedColonIndex(pair);
      if (colonIdx === -1) continue;
      const key = String(parseYamlScalar(pair.slice(0, colonIdx))).trim();
      const v = parseYamlScalar(pair.slice(colonIdx + 1));
      if (key) obj[key] = v;
    }
    return obj;
  }

  if (/^-?\d+(?:\.\d+)?$/.test(val)) {
    const num = Number(val);
    if (Number.isFinite(num)) return num;
  }

  return val;
}

interface YamlLine {
  indent: number;
  text: string;
}

function parseYamlLines(yamlText: string): unknown {
  const lines: YamlLine[] = [];
  for (const rawLine of yamlText.split(/\r?\n/)) {
    const withoutComments = stripYamlComments(rawLine);
    const trimmed = withoutComments.trim();
    if (!trimmed || trimmed === '---' || trimmed === '...') continue;
    const indentMatch = withoutComments.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1].replace(/\t/g, '  ').length : 0;
    lines.push({ indent, text: trimmed });
  }

  if (lines.length === 0) return {};

  let idx = 0;

  function parseBlock(expectedIndent: number): unknown {
    if (idx >= lines.length) return {};
    if (lines[idx].text.startsWith('- ') || lines[idx].text === '-') {
      return parseSequence(lines[idx].indent);
    }
    return parseMapping(expectedIndent);
  }

  function parseSequence(seqIndent: number): unknown[] {
    const arr: unknown[] = [];
    while (idx < lines.length) {
      const line = lines[idx];
      if (line.indent < seqIndent) break;
      if (line.indent > seqIndent) break;
      if (!line.text.startsWith('- ') && line.text !== '-') break;

      const rest = line.text === '-' ? '' : line.text.slice(2).trim();
      idx += 1;

      if (!rest) {
        if (idx < lines.length && lines[idx].indent > seqIndent) {
          arr.push(parseBlock(lines[idx].indent));
        } else {
          arr.push(null);
        }
        continue;
      }

      const colonIdx = findUnquotedColonIndex(rest);
      if (colonIdx !== -1) {
        const obj: Record<string, unknown> = {};
        const key = String(parseYamlScalar(rest.slice(0, colonIdx))).trim();
        const afterColon = rest.slice(colonIdx + 1).trim();
        if (afterColon) {
          obj[key] = parseYamlScalar(afterColon);
        } else if (idx < lines.length && lines[idx].indent > seqIndent + 2) {
          obj[key] = parseBlock(lines[idx].indent);
        } else {
          obj[key] = null;
        }

        if (idx < lines.length && lines[idx].indent > seqIndent) {
          const childIndent = lines[idx].indent;
          const extra = parseMapping(childIndent);
          Object.assign(obj, extra);
        }
        arr.push(obj);
      } else {
        arr.push(parseYamlScalar(rest));
      }
    }
    return arr;
  }

  function parseMapping(mapIndent: number): Record<string, unknown> {
    const obj: Record<string, unknown> = {};
    while (idx < lines.length) {
      const line = lines[idx];
      if (line.indent < mapIndent) break;
      if (line.indent > mapIndent) {
        idx += 1;
        continue;
      }
      if (line.text.startsWith('- ') || line.text === '-') break;

      const colonIdx = findUnquotedColonIndex(line.text);
      if (colonIdx === -1) {
        idx += 1;
        continue;
      }
      const key = String(parseYamlScalar(line.text.slice(0, colonIdx))).trim();
      const afterColon = line.text.slice(colonIdx + 1).trim();
      idx += 1;

      if (afterColon) {
        obj[key] = parseYamlScalar(afterColon);
      } else if (idx < lines.length && lines[idx].indent > mapIndent) {
        obj[key] = parseBlock(lines[idx].indent);
      } else if (
        idx < lines.length &&
        lines[idx].indent === mapIndent &&
        (lines[idx].text.startsWith('- ') || lines[idx].text === '-')
      ) {
        obj[key] = parseSequence(lines[idx].indent);
      } else {
        obj[key] = null;
      }
    }
    return obj;
  }

  return parseBlock(lines[0].indent);
}

/**
 * Parses a declarative topology seed from an object, JSON string, or YAML string (`schemaVersion: 1`).
 */
export function parseTopologySeed(input: TopologyGraphSeed | string): TopologyGraphSeed {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) {
      throw new Error('Topology seed string is empty');
    }
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsedJson = JSON.parse(trimmed) as TopologyGraphSeed;
        if (parsedJson && typeof parsedJson === 'object') {
          return parsedJson;
        }
      } catch {
        // Fall through to YAML parser
      }
    }
    const parsedYaml = parseYamlLines(trimmed);
    if (!parsedYaml || typeof parsedYaml !== 'object' || Array.isArray(parsedYaml)) {
      throw new Error('Topology YAML seed must resolve to an object');
    }
    return parsedYaml as TopologyGraphSeed;
  }

  if (!input || typeof input !== 'object') {
    throw new Error('Topology seed must be an object or JSON/YAML string');
  }
  return input;
}

function inferRoleFromNode(node: TopologyNodeData): string {
  if (node.kind === 'internet') return 'internet';
  if (node.kind === 'controller') return 'controller';
  if (node.kind === 'client') return 'client';
  switch (node.category) {
    case 'gateway':
      return 'gateway';
    case 'switch':
      return 'switch';
    case 'ap':
      return 'ap';
    case 'olt':
      return 'olt';
    default:
      return 'switch';
  }
}

/**
 * Converts a legacy `TopologyNodeData` hierarchy into a declarative `TopologyGraphSeed`.
 */
export function treeToTopologyGraph(root: TopologyNodeData): TopologyGraphSeed {
  const nodes: TopologyNodeSeed[] = [];
  const links: TopologyLinkSeed[] = [];
  const zoneIds = new Set<string>();
  const visitedIds = new Set<string>();

  const walk = (node: TopologyNodeData, depth: number, parent?: TopologyNodeData) => {
    if (!visitedIds.has(node.id)) {
      visitedIds.add(node.id);
      if (node.zone) zoneIds.add(node.zone);
      nodes.push({
        id: node.id,
        role: inferRoleFromNode(node),
        kind: node.kind,
        category: node.category,
        label: node.name,
        name: node.name,
        model: node.model,
        productSlug: node.productSlug,
        clientIcon: node.clientIcon,
        ip: node.ip,
        mac: node.mac,
        zone: node.zone,
        network: node.network,
        ssid: node.ssid,
        status: node.status,
        healthBucket: node.healthBucket,
        statusDotTone: node.statusDotTone,
        poeBudget: node.poeBudget,
        stackCount: node.stackCount,
        count: node.count,
        badges: node.badges,
        notes: node.notes,
        rank: depth,
        collapsible: node.collapsible,
        showLinkAlertBadge: node.showLinkAlertBadge,
        pin: node.pin,
      });
    }

    if (parent) {
      const medium: TopologyLinkMedium | string =
        node.medium ?? (node.linkDashed ? 'vpn' : 'wired');
      links.push({
        id: `${parent.id}->${node.id}`,
        from: parent.id,
        to: node.id,
        fromPort: node.fromPort,
        toPort: node.toPort,
        portLabel: node.portLabel,
        speedLabel: node.speedLabel,
        medium,
        speed: node.speedLabel,
        ssid: node.ssid,
        poe: node.poe,
        dashed: node.linkDashed,
        vlan: node.vlan,
        traffic: node.traffic,
        status:
          node.traffic?.status ?? (node.status === 'disconnected' ? 'blocked' : 'up'),
      });
    }

    for (const child of node.children ?? []) {
      walk(child, depth + 1, node);
    }
  };

  walk(root, 0);

  const zones: TopologyZoneSeed[] = Array.from(zoneIds).map((id) => ({
    id,
    label: id,
  }));

  return {
    schemaVersion: 1,
    zones: zones.length > 0 ? zones : undefined,
    nodes,
    links,
  };
}

export function parseSpeedCapacityMbps(speedStr: string): number {
  const s = String(speedStr || '').toLowerCase();
  const m = s.match(/([\d.]+)\s*(g|m)/);
  if (!m) return 1000;
  const val = parseFloat(m[1]);
  if (!Number.isFinite(val)) return 1000;
  return m[2] === 'g' ? val * 1000 : val;
}

function inferKindFromRole(
  role: string,
  explicitKind?: TopologyNodeData['kind'],
): TopologyNodeData['kind'] {
  if (explicitKind) return explicitKind;
  if (role === 'internet' || role === 'wan' || role === 'isp') return 'internet';
  if (role === 'controller') return 'controller';
  if (role === 'client' || role === 'client-group') return 'client';
  return 'device';
}

function inferCategoryFromRole(
  role: string,
  explicitCategory?: TopologyNodeData['category'],
): TopologyNodeData['category'] | undefined {
  if (explicitCategory) return explicitCategory;
  if (role === 'gateway' || role === 'firewall' || role === 'router') return 'gateway';
  if (role === 'switch' || role === 'core-switch' || role === 'poe-switch') return 'switch';
  if (role === 'ap' || role === 'outdoor-ap') return 'ap';
  if (role === 'olt') return 'olt';
  return undefined;
}

function resolveGenericIconName(
  role: string,
  iconHint: string,
  model: string,
  clientIcon?: OmadaClientIconName,
): GenericTopologyIconName {
  if (iconHint.startsWith('generic/')) {
    const key = iconHint.slice('generic/'.length) as GenericTopologyIconName;
    if (GENERIC_ICON_NAMES.has(key)) return key;
  }
  if (iconHint.startsWith('client/')) {
    const sub = iconHint.slice('client/'.length);
    if (/iphone|android|phone|mobile|tablet/i.test(sub)) return 'client-mobile';
    return 'client-laptop';
  }
  if (clientIcon) {
    if (/phone|iphone|android|tablet/i.test(clientIcon)) return 'client-mobile';
    return 'client-laptop';
  }
  const combined = `${role} ${model}`.toLowerCase();
  if (role === 'internet' || role === 'wan' || role === 'isp') return 'isp-cloud';
  if (role === 'firewall') return 'firewall';
  if (role === 'gateway') return 'gateway';
  if (role === 'router') return 'router';
  if (role === 'controller') return 'controller';
  if (role === 'core-switch') return 'core-switch';
  if (role === 'poe-switch' || /poe|mp\b|p\b/.test(model.toLowerCase())) return 'poe-switch';
  if (role === 'switch') return 'switch';
  if (role === 'olt' || /olt|ds-p7/i.test(combined)) return 'olt';
  if (role === 'onu' || /onu|xn020/i.test(combined)) return 'onu';
  if (role === 'outdoor-ap' || /outdoor/i.test(combined)) return 'outdoor-ap';
  if (role === 'ap' || /eap/i.test(combined)) return 'ap';
  if (role === 'nvr' || /nvr/i.test(combined)) return 'nvr';
  if (role === 'nas') return 'nas';
  if (role === 'server') return 'server';
  if (role === 'camera' || role === 'ipc' || /cam|vigi-ipc/i.test(combined)) return 'camera';
  if (role === 'client' || role === 'client-group') return 'client-laptop';
  return 'switch';
}

const MODEL_TO_PRODUCT_SLUG: Record<string, OmadaProductName> = {
  er8411: 'er8411',
  er7206: 'er7206',
  er605: 'er605',
  sx3016f: 'sx3016f',
  sx3008f: 'sx3008f',
  sg3428xmp: 'sg3428xmp',
  sg3428x: 'sg3428x',
  sg2428p: 'sg2428p-un-5-40',
  sg3452p: 'sg3452p-un-3-40',
  sg6654xhp: 'sg6654xhp',
  eap783: 'eap783',
  eap773: 'eap773',
  'eap775-outdoor': 'eap775-outdoor-1-0',
  eap650: 'eap650',
  oc300: 'controller',
  oc200: 'controller',
  nvr4032h: 'nvr-3',
  'ds-p7001-08': 'ds-p7001-08',
  'camera-1': 'camera-1',
};

function resolveOmadaAssetSlugs(
  role: string,
  iconHint: string,
  model: string,
  explicitProductSlug?: OmadaProductName,
  explicitClientIcon?: OmadaClientIconName,
): { productSlug?: OmadaProductName; clientIcon?: OmadaClientIconName } {
  let clientIcon = explicitClientIcon;
  let productSlug = explicitProductSlug;

  if (!clientIcon && iconHint.startsWith('client/')) {
    const raw = iconHint.slice('client/'.length).toLowerCase();
    if (raw === 'laptop') clientIcon = 'laptop';
    else if (raw === 'iphone') clientIcon = 'iphone';
    else if (raw === 'android' || raw === 'android-phone') clientIcon = 'android-phone';
    else clientIcon = 'other';
  }

  if (!productSlug && model) {
    const norm = model.trim().toLowerCase();
    if (MODEL_TO_PRODUCT_SLUG[norm]) {
      productSlug = MODEL_TO_PRODUCT_SLUG[norm];
    } else if (hasOmadaProductImage(norm)) {
      productSlug = norm as OmadaProductName;
    } else {
      for (const [key, slug] of Object.entries(MODEL_TO_PRODUCT_SLUG)) {
        if (norm.startsWith(key)) {
          productSlug = slug;
          break;
        }
      }
    }
  }

  if (!productSlug && !clientIcon) {
    if (role === 'internet' || role === 'wan' || role === 'isp') {
      productSlug = 'internet';
    } else if (role === 'controller') {
      productSlug = 'controller';
    } else if (role === 'nvr') {
      productSlug = 'nvr-3';
    } else if (role === 'camera' || role === 'ipc') {
      productSlug = 'camera-1';
    } else if (role === 'gateway' || role === 'firewall' || role === 'router') {
      productSlug = 'er8411';
    } else if (role === 'core-switch') {
      productSlug = 'sx3016f';
    } else if (role === 'poe-switch') {
      productSlug = 'sg3428xmp';
    } else if (role === 'switch') {
      productSlug = 'sg2428p-un-5-40';
    } else if (role === 'outdoor-ap') {
      productSlug = 'eap775-outdoor-1-0';
    } else if (role === 'ap') {
      productSlug = 'eap783';
    } else if (role === 'client' || role === 'client-group') {
      clientIcon = 'laptop';
    }
  }

  return { productSlug, clientIcon };
}

function isTopologyTreeData(value: unknown): value is TopologyNodeData {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    'kind' in (value as Record<string, unknown>) &&
    !('nodes' in (value as Record<string, unknown>))
  );
}

/**
 * Normalizes a `TopologyGraphSeed`, `TopologyNodeData` tree, or JSON/YAML seed string
 * into a rank-ordered BFS spanning forest plus overlay edges.
 */
export function normalizeTopologyGraph(
  rawInput: TopologyGraphSeed | TopologyNodeData | string,
): NormalizedTopologyGraph {
  const raw: TopologyGraphSeed = isTopologyTreeData(rawInput)
    ? treeToTopologyGraph(rawInput)
    : parseTopologySeed(rawInput);

  if (!raw || typeof raw !== 'object') {
    throw new Error('Topology seed must be an object');
  }

  const meta = raw.meta && typeof raw.meta === 'object' ? raw.meta : {};
  const trafficCfg =
    meta.traffic && typeof meta.traffic === 'object' ? meta.traffic : {};
  const nodesIn = Array.isArray(raw.nodes) ? raw.nodes : [];
  const linksIn = Array.isArray(raw.links) ? raw.links : [];
  const zonesIn = Array.isArray(raw.zones) ? raw.zones : [];

  const nodeMap = new Map<string, NormalizedTopologyNode>();
  const nodes: NormalizedTopologyNode[] = nodesIn.map((n, idx) => {
    const id = String(n.id || `node-${idx}`);
    const role = String(n.role || 'switch').toLowerCase();
    const model = n.model ? String(n.model) : '';
    const iconHint = n.icon ? String(n.icon) : '';
    const { productSlug, clientIcon } = resolveOmadaAssetSlugs(
      role,
      iconHint,
      model,
      n.productSlug,
      n.clientIcon,
    );
    const genericIcon = resolveGenericIconName(role, iconHint, model, clientIcon);
    const preferGenericInAuto =
      iconHint.startsWith('generic/') ||
      role === 'nas' ||
      role === 'server' ||
      (!productSlug && !clientIcon);

    const item: NormalizedTopologyNode = {
      id,
      label: String(n.label || n.name || id),
      role,
      kind: inferKindFromRole(role, n.kind),
      category: inferCategoryFromRole(role, n.category),
      rankHint:
        n.rank != null ? Number(n.rank) : ROLE_RANK[role] != null ? ROLE_RANK[role] : 3,
      model,
      productSlug,
      clientIcon,
      iconHint,
      genericIcon,
      preferGenericInAuto,
      ip: n.ip ? String(n.ip) : '',
      mac: n.mac ? String(n.mac) : '',
      zone: n.zone ? String(n.zone) : '',
      network: n.network ? String(n.network) : undefined,
      ssid: n.ssid ? String(n.ssid) : undefined,
      status: String(n.status || 'connected').toLowerCase(),
      healthBucket: n.healthBucket,
      statusDotTone: n.statusDotTone,
      poeBudget: n.poeBudget ? String(n.poeBudget) : '',
      stackCount: Number(n.stackCount || 0),
      count: Number(n.count || 0),
      badges: Array.isArray(n.badges) ? n.badges.map(String) : [],
      notes: n.notes ? String(n.notes) : '',
      collapsible: n.collapsible,
      showLinkAlertBadge: n.showLinkAlertBadge,
      pin:
        n.pin && Number.isFinite(Number(n.pin.x)) && Number.isFinite(Number(n.pin.y))
          ? { x: Number(n.pin.x), y: Number(n.pin.y) }
          : null,
    };
    nodeMap.set(id, item);
    return item;
  });

  const links: NormalizedTopologyLink[] = linksIn
    .map((l, idx) => {
      const from = String(l.from || l.source || '');
      const to = String(l.to || l.target || '');
      const medium = String(l.medium || l.type || 'wired').toLowerCase();
      const tr = l.traffic && typeof l.traffic === 'object' ? l.traffic : undefined;
      const rxMbps = Math.max(0, Number(tr?.rxMbps ?? l.rxMbps ?? 0));
      const txMbps = Math.max(0, Number(tr?.txMbps ?? l.txMbps ?? 0));
      const speed = l.speed ? String(l.speed) : l.speedLabel ? String(l.speedLabel) : '';
      const capMbps = parseSpeedCapacityMbps(
        speed || (medium === 'mclag' ? '20 Gbps' : '1 Gbps'),
      );
      const totalMbps = rxMbps + txMbps;
      const util = capMbps > 0 ? Math.min(1, totalMbps / capMbps) : 0;
      const vlanArr = Array.isArray(l.vlan)
        ? l.vlan.map(String)
        : l.vlan != null
          ? [String(l.vlan)]
          : [];

      return {
        id: String(l.id || `${from}->${to}#${idx}`),
        from,
        to,
        fromPort: l.fromPort ? String(l.fromPort) : '',
        toPort: l.toPort ? String(l.toPort) : '',
        portLabel: l.portLabel ? String(l.portLabel) : undefined,
        speedLabel: l.speedLabel ? String(l.speedLabel) : undefined,
        medium,
        speed,
        band: l.band ? String(l.band) : '',
        ssid: l.ssid ? String(l.ssid) : '',
        poe: Boolean(l.poe),
        dashed: Boolean(l.dashed),
        vlan: vlanArr,
        rxMbps,
        txMbps,
        totalMbps,
        rxRatio: totalMbps > 0 ? rxMbps / totalMbps : 0.5,
        utilization: util,
        status: String(
          tr?.status || l.status || (medium === 'stp-blocked' ? 'blocked' : 'up'),
        ).toLowerCase(),
        isOverlay:
          medium === 'stp-blocked' || medium === 'ha-sync' || Boolean(l.overlay),
      };
    })
    .filter((l) => nodeMap.has(l.from) && nodeMap.has(l.to) && l.from !== l.to);

  const adj = new Map<
    string,
    Array<{ link: NormalizedTopologyLink; other: string; forward: boolean }>
  >();
  nodes.forEach((n) => adj.set(n.id, []));
  links.forEach((l) => {
    if (l.isOverlay) return;
    adj.get(l.from)?.push({ link: l, other: l.to, forward: true });
    adj.get(l.to)?.push({ link: l, other: l.from, forward: false });
  });

  const incomingCount = new Map<string, number>();
  nodes.forEach((n) => incomingCount.set(n.id, 0));
  links.forEach((l) => {
    if (!l.isOverlay) {
      incomingCount.set(l.to, (incomingCount.get(l.to) || 0) + 1);
    }
  });

  const sortedByRank = nodes.slice().sort((a, b) => {
    if (a.rankHint !== b.rankHint) return a.rankHint - b.rankHint;
    return (incomingCount.get(a.id) || 0) - (incomingCount.get(b.id) || 0);
  });

  const visited = new Set<string>();
  const parentOf = new Map<string, string>();
  const childrenOf = new Map<string, string[]>();
  nodes.forEach((n) => childrenOf.set(n.id, []));
  const trunkLinkIds = new Set<string>();
  const rootIds: string[] = [];

  const bfsFrom = (startId: string) => {
    const queue = [startId];
    visited.add(startId);
    rootIds.push(startId);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const curNode = nodeMap.get(cur);
      const neighbors = (adj.get(cur) || []).slice().sort((a, b) => {
        if (a.forward !== b.forward) return a.forward ? -1 : 1;
        const na = nodeMap.get(a.other);
        const nb = nodeMap.get(b.other);
        return (na ? na.rankHint : 3) - (nb ? nb.rankHint : 3);
      });
      for (const nb of neighbors) {
        if (visited.has(nb.other)) continue;
        const targetNode = nodeMap.get(nb.other);
        if (!nb.forward && targetNode && curNode && targetNode.rankHint < curNode.rankHint) {
          continue;
        }
        visited.add(nb.other);
        parentOf.set(nb.other, cur);
        childrenOf.get(cur)?.push(nb.other);
        trunkLinkIds.add(nb.link.id);
        queue.push(nb.other);
      }
    }
  };

  sortedByRank.forEach((n) => {
    if (!visited.has(n.id) && (incomingCount.get(n.id) || 0) === 0) {
      bfsFrom(n.id);
    }
  });
  sortedByRank.forEach((n) => {
    if (!visited.has(n.id)) {
      bfsFrom(n.id);
    }
  });

  links.forEach((l) => {
    if (!trunkLinkIds.has(l.id)) {
      l.isOverlay = true;
    }
  });

  const layoutMode: TopologyLayoutMode =
    meta.layout === 'vertical' ? 'vertical' : 'horizontal';
  const iconMode: TopologyIconMode =
    meta.iconMode && VALID_ICON_MODES.has(meta.iconMode) ? meta.iconMode : 'auto';
  const palette: TopologyTrafficPalette =
    trafficCfg.palette && VALID_PALETTES.has(trafficCfg.palette)
      ? trafficCfg.palette
      : 'omada-emerald';

  return {
    meta: {
      title: String(meta.title || 'Omada Network Topology'),
      subtitle: String(meta.subtitle || ''),
      brand: String(meta.brand || 'omada'),
      theme: String(meta.theme || 'dark'),
      layout: layoutMode,
      iconMode,
      trafficEnabled: trafficCfg.enabled !== false,
      palette,
    },
    zones: zonesIn.map((z) => ({
      id: String(z.id),
      label: String(z.label || z.id),
    })),
    nodes,
    nodeMap,
    links,
    rootIds,
    parentOf,
    childrenOf,
  };
}
