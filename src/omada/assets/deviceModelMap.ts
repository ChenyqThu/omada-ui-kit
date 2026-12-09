import { OMADA_PRODUCTS, type OmadaProductName } from './assetsManifest';
import { resolveRuntimeAssetUrl } from './ThemedAssetImage';

export const OMADA_ASSET_CDN_BASE = 'https://assets.omada.ink' as const;

const GENERIC_SVG_RAW_MAP = import.meta.glob<string>('../../assets/generic/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const GENERIC_SVG_URL_MAP = import.meta.glob<string>('../../assets/generic/*.svg', {
  import: 'default',
  eager: true,
});

export const GENERIC_TOPOLOGY_ICON_NAMES = [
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
] as const;

export type GenericTopologyIconName = (typeof GENERIC_TOPOLOGY_ICON_NAMES)[number];

export interface GenericTopologyIconMeta {
  name: GenericTopologyIconName;
  label: string;
  category: 'infrastructure' | 'wireless' | 'switching' | 'security' | 'pon' | 'surveillance' | 'endpoint';
  relPath: string;
  /** Raw inline SVG markup (uses `currentColor` for light/dark contrast adaptation). */
  svg: string;
  /** Bundled runtime URL (respects `__OMADA_ASSET_BASE__` in standalone builds). */
  url: string;
  /** Official CDN fallback URL under `OMADA_ASSET_CDN_BASE`. */
  cdnUrl: string;
}

const GENERIC_ICON_SPECS: ReadonlyArray<{
  name: GenericTopologyIconName;
  label: string;
  category: GenericTopologyIconMeta['category'];
}> = [
  { name: 'ap', label: 'Access Point', category: 'wireless' },
  { name: 'camera', label: 'IP Camera', category: 'surveillance' },
  { name: 'client-laptop', label: 'Laptop Client', category: 'endpoint' },
  { name: 'client-mobile', label: 'Mobile Client', category: 'endpoint' },
  { name: 'controller', label: 'Network Controller', category: 'infrastructure' },
  { name: 'core-switch', label: 'Core Switch', category: 'switching' },
  { name: 'firewall', label: 'Firewall / Security Gateway', category: 'security' },
  { name: 'gateway', label: 'Gateway / Router', category: 'infrastructure' },
  { name: 'isp-cloud', label: 'ISP / Cloud Uplink', category: 'infrastructure' },
  { name: 'nas', label: 'NAS Storage', category: 'endpoint' },
  { name: 'nvr', label: 'Network Video Recorder', category: 'surveillance' },
  { name: 'olt', label: 'Optical Line Terminal (OLT)', category: 'pon' },
  { name: 'onu', label: 'Optical Network Unit (ONU)', category: 'pon' },
  { name: 'outdoor-ap', label: 'Outdoor Access Point', category: 'wireless' },
  { name: 'poe-switch', label: 'PoE Switch', category: 'switching' },
  { name: 'router', label: 'Wireless Router', category: 'infrastructure' },
  { name: 'server', label: 'Server / Rack Host', category: 'endpoint' },
  { name: 'switch', label: 'Managed Switch', category: 'switching' },
];

function buildGenericTopologyIconMap(): Record<GenericTopologyIconName, GenericTopologyIconMeta> {
  const entries = {} as Record<GenericTopologyIconName, GenericTopologyIconMeta>;
  for (const spec of GENERIC_ICON_SPECS) {
    const key = `../../assets/generic/${spec.name}.svg`;
    const svg = GENERIC_SVG_RAW_MAP[key] ?? '';
    const bundledUrl = GENERIC_SVG_URL_MAP[key];
    const cdnUrl = `${OMADA_ASSET_CDN_BASE}/generic/${spec.name}.svg`;
    entries[spec.name] = {
      name: spec.name,
      label: spec.label,
      category: spec.category,
      relPath: `generic/${spec.name}.svg`,
      svg,
      url: bundledUrl ? resolveRuntimeAssetUrl(bundledUrl) : cdnUrl,
      cdnUrl,
    };
  }
  return entries;
}

/**
 * Metadata, inline SVG markup, and URL lookup table for the 18 vendor-neutral
 * generic network topology symbols in `src/assets/generic/*.svg`.
 */
export const OMADA_GENERIC_TOPOLOGY_ICONS: Readonly<
  Record<GenericTopologyIconName, GenericTopologyIconMeta>
> = buildGenericTopologyIconMap();

/**
 * Returns metadata for a generic topology icon symbol.
 */
export function getGenericTopologyIconMeta(
  name: GenericTopologyIconName,
): GenericTopologyIconMeta {
  return OMADA_GENERIC_TOPOLOGY_ICONS[name];
}

/**
 * Returns the raw inline SVG string for a generic topology icon symbol.
 */
export function getGenericTopologyIconSvg(name: GenericTopologyIconName): string {
  return OMADA_GENERIC_TOPOLOGY_ICONS[name]?.svg ?? '';
}

/**
 * Returns the runtime or CDN URL for a generic topology icon symbol.
 */
export function getGenericTopologyIconUrl(
  name: GenericTopologyIconName,
  cdnBase?: string,
): string {
  if (cdnBase) {
    return `${cdnBase.replace(/\/+$/, '')}/generic/${name}.svg`;
  }
  return OMADA_GENERIC_TOPOLOGY_ICONS[name]?.url ?? `${OMADA_ASSET_CDN_BASE}/generic/${name}.svg`;
}

let productSlugSetCache: Set<string> | null = null;

function getProductSlugSet(): Set<string> {
  if (!productSlugSetCache) {
    productSlugSetCache = new Set(OMADA_PRODUCTS.map((entry) => entry.name));
  }
  return productSlugSetCache;
}

function toSlugKey(value: string): string {
  return value
    .trim()
    .replace(/\+/g, '-plus')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * High-resolution curated model aliases & controller SKU overrides from Omada 6.4.
 * Checked before generic `G` family fallbacks (`hd620`, `tl-er8411`, etc.).
 */
const CURATED_MODEL_TO_SLUG: Record<string, string> = {
  // Wi-Fi 7 & Wi-Fi 6/6E Flagship EAPs
  eap783: 'eap783',
  eap787: 'eap787',
  eap773: 'eap773',
  eap772: 'eap772',
  'eap772-outdoor': 'eap772-outdoor',
  eap770: 'eap770-v2',
  eap723: 'eap723',
  'eap725-wall': 'eap725-wall',
  'eap725-outdoor': 'eap725-outdoor-v1',
  eap727: 'eap727-v1',
  'eap720-wall': 'eap720-wall-v1',
  'eap720-we': 'eap720-we-v1',
  'eap720-we-ac': 'eap720-we-ac-v1-2',
  'eap775-outdoor': 'eap775-outdoor-v1',
  'eap775-wall': 'eap775-wall',
  eap775: 'hd620',
  'eap775-ur': 'hd620',
  'eap780-hd': 'hd620',
  ap9770: 'ap9770-v1',
  ap9788: 'ap9788-v1',
  ap9778: 'hd620',
  eap650: 'eap650',
  'eap650-outdoor': 'eap650-outdoor-v1',
  'eap650-wall': 'eap650-wall',
  'eap650-desktop': 'eap650-desktop-v1',
  'eap650gp-desktop': 'eap650gp-desktop-v1',
  'eap650-d30-outdoor': 'eap650-d30-outdoor',
  'eap650-d90-outdoor': 'eap650-d30-outdoor',
  'eap650-d120-outdoor': 'eap650-d120-outdoor-v1',
  eap653: 'eap653-v1',
  'eap653-ur': 'eap653-ur-v1',
  'eap655-wall': 'eap655-wall',
  'eap655-we': 'eap655-we',
  'eap655-we-ac': 'eap655-we-ac',
  ap7650: 'ap7650-v1-2',
  eap610: 'hd620',
  'eap610-outdoor': 'eap610-outdoor-v1-3',
  'eap610gp-desktop': 'eap610gp-desktop',
  eap613: 'eap613-v2',
  'eap615-wall': 'eap615-wall-v1-2',
  'eap615-we': 'eap615-we',
  'eap615gp-wall': 'eap615gp-wall',
  'eap620-hd': 'eap620-hd-v3-3',
  'eap620-outdoor-hd': 'hd620-outdoor',
  'eap623-outdoor-hd': 'hd620-outdoor',
  'eap625-outdoor-hd': 'eap625-outdoor-hd-v1-2',
  'eap625gp-wall': 'eap625gp-wall',
  'eap603-outdoor': 'eap603-outdoor-v1',
  'eap603gp-desktop': 'eap603gp-desktop',
  'eap605gp-desktop': 'eap605gp-desktop-v1',
  'eap660-hd': 'eap660-hd-v2-2',
  'eap668-outdoor-hd': 'eap668-outdoor-hd-v1-2',
  eap670: 'eap670-v2',
  'eap670-outdoor': 'hd620-outdoor',
  eap673: 'eap673-v1',
  'eap673-extender': 'eap673-extender',
  eap680: 'hd620',
  'eap683-lr': 'hd620',
  'eap683-ur': 'eap683-ur-v1',
  'eap690e-hd': 'hd620',
  ap8635: 'ap8635-e',
  'ap8635-e': 'ap8635-e',
  'ap8635-i': 'ap8635-i-v1-2',
  'ap8668-e': 'ap8668-e',
  ap9635: 'ap9635-v2-2',
  ap9650: 'hd620',
  ap9665: 'ap9665-v1-2',
  ap9670: 'ap9670-v2',
  // Legacy & Bridge EAPs
  eap110: 'eap110-v4-2',
  'eap110-outdoor': 'eap110-outdoor-v3-2',
  eap115: 'eap115-v4-3',
  'eap115-wall': 'n11-uk',
  'eap115-bridge': 'eap118-lr-kit',
  eap120: 'cloud-square',
  eap220: 'cloud-square',
  eap223: 'eap223-v2-2',
  eap225: 'eap225-v4-2',
  'eap225-wall': 'ac11-compatible',
  'eap225-outdoor': 'eap225-outdoor-v3-2',
  'eap230-wall': 'eap230-wall-v1',
  'eap235-wall': 'eap235-wall-v1',
  eap245: 'wave',
  'eap265-hd': 'wave',
  eap320: 'wave',
  eap330: 'wave',
  eax1800: 'ac11-compatible',
  'eap100-bridge': 'eap100-bridge-v1',
  'eap211-bridge': 'eap118-lr-kit',
  'eap215-bridge': 'eap118-lr-kit',
  'eap2115-bridge': 'eap2115-bridge-v1',
  'eap220-bridge': 'eap220-bridge-v1',
  'beam-bridge-7': 'beam-bridge-7',
  'flex-bridge-5': 'flex-bridge-5',
  'sector-bridge-5': 'sector-bridge-5-v1',
  // Gateways & Fusion Routers
  er8411: 'er8411',
  'er8411c-m2': 'er8411c-m2',
  'er7412-m2': 'er7412-m2',
  er7406: 'er7406',
  er7206: 'tl-er7206',
  'tl-er7206': 'tl-er7206',
  er7212pc: 'er7212pc',
  'er707-m2': 'er707-m2',
  er706w: 'er706w',
  'er706w-4g': 'er706w-4g',
  'er706wp-4g': 'er706wp-4g',
  'er703wp-4g-outdoor': 'er703wp-4g-outdoor',
  'er701-5g-outdoor': 'er701-5g-outdoor-v1',
  er605: 'er605-v2',
  er605w: 'er605w',
  'er603wp-4g-outdoor': 'er603wp-4g-outdoor-v1',
  g36: 'g36',
  'g36w-4g': 'g36w-4g',
  g611: 'g611',
  dr3150: 'dr3150-v1',
  dr3650v: 'dr3650v',
  'dr3220v-4g': 'dr3220v-4g',
  'dr3650v-4g': 'dr3650v-4g',
  'fusion-2-5g': 'fusion-2-5g-v1',
  'fusion-2-5g-poe': 'fusion-2-5g-poe-v1',
  'fusion-g-plus': 'fusion-g-plus-v1',
  'fusion-pro-2-5g': 'fusion-pro-2-5g-v1',
  'fusion-pro-2-5g-poe': 'fusion-pro-2-5g-poe-v1',
  'fusion-max-10g': 'fusion-max-10g-v1',
  'fusion-max-10g-poe': 'fusion-max-10g-v1',
  // Switches (Omada / Omada Pro / Easy Managed / TL-SG)
  sg6654xhp: 'sg6654xhp',
  sg6654x: 'sg6654x',
  sx6632yf: 'sx6632yf',
  sx3016f: 'sx3016f',
  'tl-sx3016f': 'sx3016f',
  sx3008f: 'sx3008f',
  'tl-sx3008f': 'tl-sx3008f',
  sx3032f: 'sx3032f',
  sx3206hpp: 'sx3206hpp',
  'tl-sx3206hpp': 'tl-sx3206hpp',
  sx3832: 'sx3832',
  sx3832mpp: 'sx3832mpp',
  sg3428xmp: 'sg3428xmp',
  'tl-sg3428xmp': 'tl-sg3428xmp',
  sg2428p: 'sg2428p',
  'tl-sg2428p': 'tl-sg2428p',
  'sg2005p-pd': 'tl-sg2005p-pd',
  'tl-sg2218': 'tl-sg2218p',
  'sg5428xf': 'sg5428xf-v1',
  's7500-48y8c': 's7500-48y8c-v1',
  // OLTs & ONUs
  'ds-p7001-01': 'ds-p7001-01',
  'ds-p7001-04': 'ds-p7001-04',
  'ds-p7001-08': 'ds-p7001-08',
  'ds-p7001-16': 'ds-p7001-16',
  'ds-p7002-01': 'ds-p7002-01',
  'ds-p7500-08': 'ds-p7500-08-v1',
  'ds-p7500-16': 'ds-p7500-16',
  'ds-p7501-08': 'ds-p7501-08-v1',
  'ds-p8000-x2': 'ds-p8000-x2',
  'ds-mcua': 'ds-mcua',
  'xn020-g3v': 'onu-xn020-g3v',
  // Controllers
  oc200: 'controller',
  oc220: 'controller',
  oc300: 'oc300-v1-2',
  oc400: 'oc400-v1-2',
  c5300: 'controller',
  // VIGI Flagships
  'vigi-c540': 'vigi-ipc-c540',
  'vigi-c385': 'vigi-ipc-c385',
  'vigi-ptz5425': 'vigi-ipc-ptz5425',
  nvr4032h: 'vigi-nvr4032',
  nvr4032: 'vigi-nvr4032',
  nvr4064h: 'vigi-nvr4064h',
  nvr4016h: 'vigi-nvr4016h',
  nvr2016h: 'vigi-nvr2016h',
  'nvr2016h-16mp': 'vigi-nvr2016h16mp',
};

/**
 * Exact regex rules extracted from Controller 6.4 `getVMSModelIconName()`
 * in `js/app/app-d17f905f41.js`.
 */
const VMS_MODEL_RULES: ReadonlyArray<[RegExp, string]> = [
  [/C230I(\s?)Mini/i, 'vigi-ipc230im'],
  [/C2(2|3|4)0I/i, 'vigi-ipc220i'],
  [/(C|S)225/i, 'vigi-ipcs225'],
  [/(C|S)245ZI/i, 'vigi-ipc245zi'],
  [/(C|S)2(4|5|8)5/i, 'vigi-ipc245'],
  [/C2(3|4|5)0/i, 'vigi-ipc230'],
  [/C300/i, 'vigi-ipc300hp'],
  [/(C|S)325/i, 'vigi-ipcs325'],
  [/C340S/i, 'vigi-ipc340s'],
  [/C340-W/i, 'vigi-ipc340w'],
  [/C3(2|3|4)0I/i, 'vigi-ipc320i'],
  [/C320/i, 'vigi-ipce320'],
  [/C3(3|4|5)0/i, 'vigi-ipc330'],
  [/(C|S)345S/i, 'vigi-ipc345s'],
  [/(C|S)345ZI/i, 'vigi-ipc345zi'],
  [/(C|S)345-4G/i, 'vigi-ipc3454g'],
  [/(C|S)385DPS/i, 'vigi-ipcs385dps'],
  [/(C|S)385PI/i, 'vigi-ipc385pi'],
  [/(C|S)3(4|5|8)5/i, 'vigi-ipc385'],
  [/C400/i, 'vigi-ipc400hp'],
  [/(C|S)425/i, 'vigi-ipcs425'],
  [/C4(2|3|4)0I/i, 'vigi-ipc420i'],
  [/C420/i, 'vigi-ipce420'],
  [/C440-W/i, 'vigi-ipc440w'],
  [/C4(3|4|5)0/i, 'vigi-ipc430'],
  [/(C|S)445S/i, 'vigi-ipc445s'],
  [/(C|S)445ZI/i, 'vigi-ipc445zi'],
  [/(C|S)485PI/i, 'vigi-ipc485pi'],
  [/(C|S)4(4|5|8)5/i, 'vigi-ipc485'],
  [/B50|B80/i, 'vigi-ipcb50'],
  [/PTZ5425/i, 'vigi-ipcptz5425'],
  [/T50|T80/i, 'vigi-ipct50'],
  [/(8|12)MP Bullet/i, 'vigi-ipcob8'],
  [/5MP Bullet/i, 'vigi-ipcob5'],
  [/(8|12)MP Turret/i, 'vigi-ipcot8'],
  [/5MP Turret/i, 'vigi-ipcot5'],
  [/C540-4G/i, 'vigi-ipc5404g'],
  [/C540-W/i, 'vigi-ipc540w'],
  [/C540V/i, 'vigi-ipc540v'],
  [/C540S/i, 'vigi-ipc540s'],
  [/C540/i, 'vigi-ipc540'],
  [/S655I/i, 'vigi-ipc655i'],
  [/NVR1004H-4P/i, 'vigi-nvr1004h4p'],
  [/NVR1004H/i, 'vigi-nvr1004h'],
  [/NVR1008H-8(M|\(M\))P/i, 'vigi-nvr1008h8mp'],
  [/NVR1008H-8P/i, 'vigi-nvr1008h8p'],
  [/NVR1008H/i, 'vigi-nvr1008h'],
  [/NVR1008/i, 'vigi-nvr1008'],
  [/NVR10((16H)|16)/i, 'vigi-nvr1016h'],
  [/NVR1104H-4P/i, 'vigi-nvr1104h4p'],
  [/NVR1108-W/i, 'vigi-nvr1108w'],
  [/NVR1108H-W/i, 'vigi-nvr1108hw'],
  [/NVR(116|224)P/i, 'vigi-nvro116p'],
  [/NVR24-16P/i, 'vigi-nvro24h16p'],
  [/NVR16-8P/i, 'vigi-nvro16h8p'],
  [/NVR(2008H|2008H-8MP)/i, 'vigi-nvr2008h'],
  [/NVR2016H-16(M|\(M\))P/i, 'vigi-nvr2016h16mp'],
  [/NVR2016H-16P/i, 'vigi-nvr2016h16p'],
  [/NVR2016H/i, 'vigi-nvr2016h'],
  [/NVR4016/i, 'vigi-nvr4016h'],
  [/NVR4032/i, 'vigi-nvr4032'],
  [/NVR4064/i, 'vigi-nvr4064h'],
  [/SP6020/i, 'vigi-solarsp6020'],
  [/SP6030/i, 'vigi-solarsp6030'],
  [/SP9030/i, 'vigi-solarsp9030'],
  [/SP18090/i, 'vigi-solarsp18090'],
  [/SP(1809|903|603)0|PS30/i, 'vigi-ipcsp6030'],
];

/**
 * Strips region tags (`(EU)`, `(UN)`, `(US)`) and trailing hardware revisions (`v1.0`, `1.0`)
 * to produce candidate model keys for matching.
 */
function buildCandidateKeys(rawInput: string): string[] {
  const trimmed = rawInput.trim();
  if (!trimmed) return [];

  const noParens = trimmed.replace(/\([^)]*\)/g, ' ').trim();
  const noVersion = noParens.replace(/\s+v?\d+(?:\.\d+)*(?:\/\d+(?:\.\d+)*)?$/i, '').trim();
  const noDashVersion = noParens.replace(/[-_](?:v\d+(?:[-_.]\d+)*|\d+\.\d+)$/i, '').trim();

  const keys = new Set<string>();
  for (const variant of [trimmed, noParens, noVersion, noDashVersion]) {
    const slug = toSlugKey(variant);
    if (slug) {
      keys.add(slug);
      if (slug.startsWith('tl-')) {
        keys.add(slug.slice(3));
      } else {
        keys.add(`tl-${slug}`);
      }
    }
  }
  return Array.from(keys);
}

function resolveDefaultByRole(roleHint: string, model: string): OmadaProductName | undefined {
  const slugs = getProductSlugSet();
  const role = roleHint.trim().toLowerCase();
  const lowerModel = model.toLowerCase();

  let candidate: string | undefined;
  if (role === 'ap' || role === 'eap' || role === 'wireless') {
    if (lowerModel.includes('wall')) candidate = 'ac11-compatible';
    else if (lowerModel.includes('outdoor')) candidate = 'hd620-outdoor';
    else candidate = 'hd620';
  } else if (role === 'gateway' || role === 'router') {
    if (/^g/i.test(model)) candidate = 'g36';
    else candidate = 'gateway';
  } else if (role === 'switch' || role === 'core-switch' || role === 'poe-switch') {
    candidate = /^s\d/i.test(model) ? 's5500-16xf' : 'switch';
  } else if (role === 'oc' || role === 'controller') {
    candidate = 'controller';
  } else if (role === 'olt') {
    candidate = 'chassis-olt';
  } else if (role === 'onu') {
    candidate = 'onu-xn020-g3v';
  } else if (role === 'ipc' || role === 'camera') {
    candidate = 'vigi-ipc';
  } else if (role === 'nvr') {
    candidate = 'vigi-nvr';
  } else if (role === 'solar') {
    candidate = 'vigi-solar';
  } else if (role === 'sight_cast' || role === 'sight-cast') {
    candidate = 'vigi-sight-cast';
  }

  return candidate && slugs.has(candidate) ? (candidate as OmadaProductName) : undefined;
}

/**
 * Resolves a hardware model name, SKU, or legacy slug (e.g. `'ER8411'`, `'SX3016F'`,
 * `'SG3428XMP'`, `'EAP783'`, `'NVR4032H'`, `'DS-P7001-08'`) to a bundled
 * `OMADA_PRODUCTS` slug using Controller 6.4's `G` map, `getVMSModelIconName` rules,
 * and normalized filename matching.
 */
export function resolveOmadaProductSlug(
  modelOrSku: string,
  roleHint?: string,
): OmadaProductName | undefined {
  const raw = (modelOrSku ?? '').trim();
  const slugs = getProductSlugSet();

  if (!raw) {
    return roleHint ? resolveDefaultByRole(roleHint, '') : undefined;
  }

  const candidateKeys = buildCandidateKeys(raw);

  // 1. Direct exact slug match (preserves all existing manifest slugs immediately)
  for (const key of candidateKeys) {
    if (slugs.has(key)) {
      return key as OmadaProductName;
    }
  }

  // 2. Curated & Controller 6.4 G-map aliases
  for (const key of candidateKeys) {
    const alias = CURATED_MODEL_TO_SLUG[key];
    if (alias && slugs.has(alias)) {
      return alias as OmadaProductName;
    }
  }

  // 3. Hardware version suffix matching in OMADA_PRODUCTS (e.g. AP9770 -> ap9770-v1, TL-SG205E -> tl-sg205e-v1-6)
  for (const key of candidateKeys) {
    for (const suffix of ['-v1', '-v1-2', '-v1-3', '-v2', '-v2-2', '-v3', '-v4', '-v5', '-v6']) {
      const withVer = `${key}${suffix}`;
      if (slugs.has(withVer)) {
        return withVer as OmadaProductName;
      }
    }
    const versionPrefix = `${key}-v`;
    for (const candidateSlug of slugs) {
      if (candidateSlug.startsWith(versionPrefix) && /^\d/.test(candidateSlug.slice(versionPrefix.length))) {
        return candidateSlug as OmadaProductName;
      }
    }
  }

  // 4. VIGI / VMS regex resolution (`getVMSModelIconName`)
  for (const [pattern, targetSlug] of VMS_MODEL_RULES) {
    if (pattern.test(raw) && slugs.has(targetSlug)) {
      return targetSlug as OmadaProductName;
    }
  }

  // 5. Explicit roleHint fallback (`getDefaultDeviceIcon`) when provided
  if (roleHint) {
    return resolveDefaultByRole(roleHint, raw);
  }

  return undefined;
}

/**
 * Resolves the cloud fallback URL for hardware models not present in the local
 * bundled asset library (`/api/v2/cmd/devicemodelimg` style CDN endpoint).
 */
export function resolveOmadaOnlineModelUrl(
  modelOrSku: string,
  theme: 'light' | 'dark' = 'light',
  cdnBase: string = OMADA_ASSET_CDN_BASE,
): string {
  const base = (cdnBase || OMADA_ASSET_CDN_BASE).replace(/\/+$/, '');
  const sku = (modelOrSku ?? '').trim() || 'device';
  const resolvedTheme = theme === 'dark' ? 'dark' : 'light';
  return `${base}/model/${encodeURIComponent(sku)}?theme=${resolvedTheme}`;
}
