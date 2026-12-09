import type {
  FlowSegment,
  TopologyPaletteColors,
  TopologyPaletteSpec,
  TopologyTrafficPalette,
} from './topologyTypes';

export const TRAFFIC_FLOW_SPEED_PX_PER_SEC = 28.8;

/**
 * Wide-lightness 04 / 06 / 08 palettes aligned with Omada Topology v4.3.0 & UniFi 11.1.61.
 */
export const TOPOLOGY_TRAFFIC_PALETTES: Record<
  TopologyTrafficPalette,
  TopologyPaletteSpec
> = {
  'omada-emerald': {
    label: 'Omada Emerald',
    rxLabel: 'Downlink (Rx)',
    txLabel: 'Uplink (Tx)',
    light: {
      rx: ['#8EE6C3', '#00A870', '#005C3D'],
      tx: ['#85C5FF', '#0069CB', '#003D7A'],
      warn: ['#FFD19E', '#FF8C27', '#B54700'],
      bg: '#FFFFFF',
    },
    dark: {
      rx: ['#006B47', '#24C08A', '#A8F5D8'],
      tx: ['#0E56A8', '#4C9BE8', '#BCE0FF'],
      warn: ['#9E4700', '#FF9A44', '#FFD6AD'],
      bg: '#1A1A1A',
    },
  },
  'unifi-cyber': {
    label: 'UniFi Cyber',
    rxLabel: 'Downlink (Blue)',
    txLabel: 'Uplink (Violet)',
    light: {
      rx: ['#66ADFF', '#006FFF', '#0049A8'],
      tx: ['#C69BF0', '#9E54E6', '#663592'],
      warn: ['#FFD19E', '#FF8C27', '#B54700'],
      bg: '#FFFFFF',
    },
    dark: {
      rx: ['#0E69D8', '#4799FF', '#B3D6FF'],
      tx: ['#7D36BA', '#B27BE0', '#D3B8E8'],
      warn: ['#9E4700', '#FF9A44', '#FFD6AD'],
      bg: '#1A1A1A',
    },
  },
  'thermal-load': {
    label: 'Thermal Load',
    rxLabel: 'Normal (<55%)',
    txLabel: 'Elevated',
    light: {
      rx: ['#8EE6C3', '#00A870', '#005C3D'],
      tx: ['#85D7E8', '#0E8C8C', '#064E54'],
      warn: ['#FFC499', '#F97316', '#B91C1C'],
      bg: '#FFFFFF',
    },
    dark: {
      rx: ['#006B47', '#24C08A', '#A8F5D8'],
      tx: ['#0B5E63', '#22B3B3', '#A8F0F0'],
      warn: ['#A63A14', '#FF8C27', '#FFD0B0'],
      bg: '#1A1A1A',
    },
  },
  'brand-accent': {
    label: 'Brand Accent',
    rxLabel: 'Primary Brand Flow',
    txLabel: 'Secondary Flow',
    light: {
      rx: ['#88DFD6', '#0A7171', '#044242'],
      tx: ['#B4AEFA', '#4F46E5', '#2B238A'],
      warn: ['#FFD19E', '#FF8C27', '#B54700'],
      bg: '#FFFFFF',
    },
    dark: {
      rx: ['#0A5A5A', '#38C6B8', '#AEF2EA'],
      tx: ['#3F36A8', '#818CF8', '#D6D4FF'],
      warn: ['#9E4700', '#FF9A44', '#FFD6AD'],
      bg: '#1A1A1A',
    },
  },
};

export function hexToRgb01(hex: string): [number, number, number] {
  let clean = String(hex || '#00A870')
    .trim()
    .replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  const n = parseInt(clean, 16);
  if (!Number.isFinite(n)) return [0, 0.66, 0.44];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgb01ToHex(rgb: [number, number, number]): string {
  const c = (v: number): string => {
    const n = Math.max(0, Math.min(255, Math.round(v * 255)));
    return (n < 16 ? '0' : '') + n.toString(16);
  };
  return `#${c(rgb[0])}${c(rgb[1])}${c(rgb[2])}`;
}

export function mixHex(a: string, b: string, t: number): string {
  const ra = hexToRgb01(a);
  const rb = hexToRgb01(b);
  return rgb01ToHex([
    ra[0] + (rb[0] - ra[0]) * t,
    ra[1] + (rb[1] - ra[1]) * t,
    ra[2] + (rb[2] - ra[2]) * t,
  ]);
}

export function resolvePaletteColors(
  paletteId: TopologyTrafficPalette,
  isDark: boolean,
  rootEl?: HTMLElement | null,
): TopologyPaletteColors {
  const def = TOPOLOGY_TRAFFIC_PALETTES[paletteId] || TOPOLOGY_TRAFFIC_PALETTES['omada-emerald'];
  const set = isDark ? def.dark : def.light;
  let rx: [string, string, string] = [...set.rx] as [string, string, string];
  let tx: [string, string, string] = [...set.tx] as [string, string, string];
  const warn: [string, string, string] = [...set.warn] as [string, string, string];
  let bg = set.bg;

  if (typeof window !== 'undefined' && rootEl && typeof window.getComputedStyle === 'function') {
    const st = window.getComputedStyle(rootEl);
    if (paletteId === 'brand-accent') {
      const b1 = st.getPropertyValue('--omada-brand').trim();
      const info = st.getPropertyValue('--omada-color-info').trim();
      if (/^#[0-9a-f]{3,6}$/i.test(b1)) {
        rx = isDark
          ? [mixHex(b1, '#08100E', 0.48), b1, mixHex(b1, '#FFFFFF', 0.56)]
          : [mixHex(b1, '#FFFFFF', 0.56), b1, mixHex(b1, '#08100E', 0.42)];
      }
      if (/^#[0-9a-f]{3,6}$/i.test(info)) {
        tx = isDark
          ? [mixHex(info, '#08101A', 0.48), info, mixHex(info, '#FFFFFF', 0.54)]
          : [mixHex(info, '#FFFFFF', 0.56), info, mixHex(info, '#08101A', 0.42)];
      }
    }
    const surface = st.getPropertyValue('--omada-bg-surface').trim();
    if (/^#[0-9a-f]{3,6}$/i.test(surface)) {
      bg = surface;
    }
  }

  return {
    id: paletteId,
    label: def.label,
    rxLabel: def.rxLabel,
    txLabel: def.txLabel,
    rx,
    tx,
    warn,
    bg,
  };
}

export function formatRate(mbps: number): string {
  const v = Number(mbps) || 0;
  if (v <= 0) return '0 Mbps';
  if (v >= 1000) return `${(v / 1000).toFixed(v >= 10000 ? 1 : 2)} Gbps`;
  if (v >= 10) return `${Math.round(v)} Mbps`;
  return `${v.toFixed(1)} Mbps`;
}

/**
 * Maps total throughput (Mbps) to exact multiples of the 4.0px SDF particle pitch:
 * `<= 0 -> 0`, `< 10 -> 8`, `10..5000 -> 12`, `> 5000 -> 16`.
 */
export function stripWidthForMbps(totalMbps: number): number {
  if (totalMbps <= 0) return 0;
  if (totalMbps < 10) return 8;
  if (totalMbps <= 5000) return 12;
  return 16;
}

export function hashString01(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

const PATH_CMD_RE =
  /([ML])\s*(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)|Q\s*(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/gi;

function quadApproxLen(
  p0: { x: number; y: number },
  c: { x: number; y: number },
  p1: { x: number; y: number },
): number {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= 6; i += 1) {
    const t = i / 6;
    const mt = 1 - t;
    const pt = {
      x: mt * mt * p0.x + 2 * mt * t * c.x + t * t * p1.x,
      y: mt * mt * p0.y + 2 * mt * t * c.y + t * t * p1.y,
    };
    len += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  return len;
}

type PathCmd =
  | { type: 'M' | 'L'; end: { x: number; y: number } }
  | { type: 'Q'; control: { x: number; y: number }; end: { x: number; y: number } };

/**
 * Decomposes an `M/L/Q` orthogonal SVG path into rectilinear SDF flow segments,
 * reading adjacent `Q` control points `(qx, qy)` (`zeroBetweenQ`-compatible) and assigning
 * `squareCorners: [TL, TR, BL, BR]` so 90° elbows have zero overlap/moiré.
 */
export function decomposePath(pathStr: string, widthPx: number): FlowSegment[] {
  const cmds: PathCmd[] = [];
  PATH_CMD_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = PATH_CMD_RE.exec(pathStr)) !== null) {
    if (m[1]) {
      cmds.push({
        type: m[1].toUpperCase() as 'M' | 'L',
        end: { x: parseFloat(m[2]), y: parseFloat(m[3]) },
      });
    } else {
      cmds.push({
        type: 'Q',
        control: { x: parseFloat(m[4]), y: parseFloat(m[5]) },
        end: { x: parseFloat(m[6]), y: parseFloat(m[7]) },
      });
    }
  }

  const halfW = widthPx * 0.5;
  const rawSegs: FlowSegment[] = [];
  let cur: { x: number; y: number } | null = null;
  let accum = 0;

  for (let i = 0; i < cmds.length; i += 1) {
    const c = cmds[i];
    if (c.type === 'M') {
      cur = c.end;
      continue;
    }
    if (!cur) {
      cur = c.end;
      continue;
    }
    if (c.type === 'Q') {
      accum += quadApproxLen(cur, c.control, c.end);
      cur = c.end;
      continue;
    }

    const prevCmd = cmds[i - 1];
    const nextCmd = cmds[i + 1];
    const hasPrevQ = Boolean(prevCmd && prevCmd.type === 'Q');
    const hasNextQ = Boolean(nextCmd && nextCmd.type === 'Q');
    const dx = c.end.x - cur.x;
    const dy = c.end.y - cur.y;
    const zeroBetweenQ = Math.hypot(dx, dy) <= 0.001 && hasPrevQ && hasNextQ;
    const refDx =
      zeroBetweenQ && prevCmd.type === 'Q' ? cur.x - prevCmd.control.x : dx;
    const refDy =
      zeroBetweenQ && prevCmd.type === 'Q' ? cur.y - prevCmd.control.y : dy;
    const isHoriz = Math.abs(refDx) >= Math.abs(refDy);
    const len = isHoriz ? Math.abs(dx) : Math.abs(dy);
    if (len <= 0.001 && (!zeroBetweenQ || Math.hypot(refDx, refDy) <= 0.001)) {
      cur = c.end;
      continue;
    }

    const sgn: 1 | -1 = (isHoriz ? refDx : refDy) >= 0 ? 1 : -1;
    const dirX = isHoriz ? sgn : 0;
    const dirY = isHoriz ? 0 : sgn;
    const crStart =
      hasPrevQ && prevCmd.type === 'Q'
        ? isHoriz
          ? Math.abs(cur.x - prevCmd.control.x)
          : Math.abs(cur.y - prevCmd.control.y)
        : 0;
    const crEnd =
      hasNextQ && nextCmd.type === 'Q'
        ? isHoriz
          ? Math.abs(nextCmd.control.x - c.end.x)
          : Math.abs(nextCmd.control.y - c.end.y)
        : 0;

    const extStart = hasPrevQ
      ? isHoriz
        ? crStart + halfW
        : crStart - halfW + 0.25
      : 0;
    const extEnd = hasNextQ
      ? isHoriz
        ? crEnd + halfW
        : crEnd - halfW + 0.25
      : 0;
    const segLen = len + extStart + extEnd;
    if (segLen < 0.5) {
      cur = c.end;
      continue;
    }

    const sx = cur.x - dirX * extStart;
    const sy = cur.y - dirY * extStart;
    const ex = c.end.x + dirX * extEnd;
    const ey = c.end.y + dirY * extEnd;

    rawSegs.push({
      cx: (sx + ex) * 0.5,
      cy: (sy + ey) * 0.5,
      length: segLen,
      width: widthPx,
      angle: isHoriz ? 0 : Math.PI * 0.5,
      direction: sgn,
      isHorizontal: isHoriz,
      phaseOffset: accum - extStart,
      squareCorners: [0, 0, 0, 0],
    });
    accum += len;
    cur = c.end;
  }

  for (let j = 0; j < rawSegs.length; j += 1) {
    const seg = rawSegs[j];
    const prevSeg = j > 0 ? rawSegs[j - 1] : null;
    const nextSeg = j < rawSegs.length - 1 ? rawSegs[j + 1] : null;
    if (!seg.isHorizontal) {
      seg.squareCorners = [1, 1, 1, 1];
      continue;
    }
    const startOnLeft = seg.direction > 0;
    const sTop = startOnLeft ? 0 : 1;
    const sBot = startOnLeft ? 2 : 3;
    if (!prevSeg || prevSeg.isHorizontal) {
      seg.squareCorners[sTop] = 1;
      seg.squareCorners[sBot] = 1;
    } else if (prevSeg.direction > 0) {
      seg.squareCorners[sTop] = 1;
    } else {
      seg.squareCorners[sBot] = 1;
    }

    const endOnRight = seg.direction > 0;
    const eTop = endOnRight ? 1 : 0;
    const eBot = endOnRight ? 3 : 2;
    if (!nextSeg || nextSeg.isHorizontal) {
      seg.squareCorners[eTop] = 1;
      seg.squareCorners[eBot] = 1;
    } else if (nextSeg.direction > 0) {
      seg.squareCorners[eBot] = 1;
    } else {
      seg.squareCorners[eTop] = 1;
    }
  }

  return rawSegs;
}

const VERT_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aQuadPos;
layout(location = 1) in vec4 aTransform;
layout(location = 2) in vec4 aAnim;
layout(location = 3) in vec4 aFlags;
layout(location = 4) in vec4 aSquare;
uniform vec2 uViewport;
uniform vec3 uCam;
uniform float uPad;
out vec2 vUv;
out float vLength;
out float vWidth;
out float vSeed;
out float vPhase;
out float vRxRatio;
out vec3 vMeta;
out vec4 vSquare;
void main() {
  float len = aTransform.z + uPad * 2.0;
  float wid = aTransform.w + uPad * 2.0;
  vec2 local = aQuadPos * vec2(len, wid);
  float ca = cos(aAnim.x);
  float sa = sin(aAnim.x);
  vec2 world = aTransform.xy + vec2(local.x * ca - local.y * sa, local.x * sa + local.y * ca);
  vec2 screen = world * uCam.z + uCam.xy;
  vec2 ndc = vec2((screen.x / uViewport.x) * 2.0 - 1.0, 1.0 - (screen.y / uViewport.y) * 2.0);
  gl_Position = vec4(ndc, aFlags.w, 1.0);
  vUv = aQuadPos + 0.5;
  vLength = aTransform.z;
  vWidth = aTransform.w;
  vSeed = aAnim.y;
  vPhase = aAnim.z;
  vRxRatio = aAnim.w;
  vMeta = aFlags.xyz;
  vSquare = aSquare;
}`;

const FRAG_BODY_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
in float vLength;
in float vWidth;
in float vSeed;
in float vPhase;
in float vRxRatio;
in vec3 vMeta;
in vec4 vSquare;
uniform vec3 uRx0; uniform vec3 uRx1; uniform vec3 uRx2;
uniform vec3 uTx0; uniform vec3 uTx1; uniform vec3 uTx2;
uniform vec3 uWarn0; uniform vec3 uWarn1; uniform vec3 uWarn2;
uniform vec3 uBg;
uniform float uDistance;
uniform float uDetailLevel;
uniform float uCellSize;
uniform float uCellRadius;
uniform float uOpacity;
out vec4 fragColor;
float roundedBoxSdf(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  float halfLen = vLength * 0.5;
  float halfWid = vWidth * 0.5;
  vec2 pt = vec2((vUv.x - 0.5) * vLength, (vUv.y - 0.5) * vWidth);
  bool isLeft = pt.x < 0.0;
  bool isTop = pt.y < 0.0;
  float sq = isTop ? (isLeft ? vSquare.x : vSquare.y) : (isLeft ? vSquare.z : vSquare.w);
  bool isSourceSide = vMeta.x > 0.0 ? isLeft : !isLeft;
  float cornerRadius = (vMeta.y > 0.5 && isSourceSide) ? min(halfLen, vWidth * 0.2) : (sq > 0.5 ? 0.0 : min(halfLen, vWidth * 0.5));
  float stripDist = roundedBoxSdf(pt, vec2(halfLen, halfWid), cornerRadius);
  if (stripDist > 0.6) discard;
  float stripAa = max(fwidth(stripDist), 0.001);
  float stripMask = 1.0 - smoothstep(-stripAa, stripAa, stripDist);
  float segDist = vMeta.x > 0.0 ? (pt.x + halfLen) : (halfLen - pt.x);
  float sourceFade = vMeta.y > 0.5 ? smoothstep(0.0, 24.0, segDist) : 1.0;
  float pitch = 4.0;
  float cellSize = uCellSize;
  float movingAlong = segDist + vPhase - uDistance;
  vec2 gridPt = vec2(movingAlong, pt.y + halfWid);
  vec2 cellIdx = floor(gridPt / pitch);
  vec2 inCell = mod(gridPt, pitch) - pitch * 0.5;
  float cellDist = roundedBoxSdf(inCell, vec2(cellSize * 0.5), uCellRadius);
  float cellAa = max(fwidth(cellDist), 0.001);
  float cellMask = 1.0 - smoothstep(-cellAa, cellAa, cellDist);
  float shadeH = hash21(cellIdx + vec2(vSeed, cellIdx.y * 3.17));
  bool useRx = hash21(cellIdx + vec2(vSeed * 1.91, 7.0)) < vRxRatio;
  vec3 c0 = useRx ? uRx0 : uTx0;
  vec3 c1 = useRx ? uRx1 : uTx1;
  vec3 c2 = useRx ? uRx2 : uTx2;
  if (vMeta.z > 0.5) { c0 = uWarn0; c1 = uWarn1; c2 = uWarn2; }
  vec3 shadeColor = shadeH < 0.333 ? c0 : (shadeH < 0.666 ? c1 : c2);
  vec3 detailColor = mix(c1, shadeColor, uDetailLevel);
  vec3 aggColor = vMeta.z > 0.5 ? uWarn1 : mix(uTx1, uRx1, vRxRatio);
  vec3 trafficColor = mix(aggColor, detailColor, uDetailLevel);
  float aggCov = (cellSize * cellSize) / (pitch * pitch);
  float cov = mix(aggCov, cellMask, uDetailLevel);
  vec3 glowTint = vMeta.z > 0.5 ? uWarn1 : (vRxRatio >= 0.5 ? uRx1 : uTx1);
  vec3 stripBg = mix(uBg, glowTint, 0.08);
  vec3 finalCol = mix(stripBg, trafficColor, cov * uOpacity);
  fragColor = vec4(finalCol, stripMask * sourceFade);
}`;

const FRAG_GLOW_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
in float vLength;
in float vWidth;
in float vRxRatio;
in vec3 vMeta;
in vec4 vSquare;
uniform vec3 uRx1; uniform vec3 uTx1; uniform vec3 uWarn1;
uniform float uPad;
out vec4 fragColor;
float roundedBoxSdf(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  float rLen = vLength + uPad * 2.0;
  float rWid = vWidth + uPad * 2.0;
  vec2 pt = vec2((vUv.x - 0.5) * rLen, (vUv.y - 0.5) * rWid);
  float halfLen = vLength * 0.5;
  float halfWid = vWidth * 0.5;
  bool isLeft = pt.x < 0.0;
  bool isTop = pt.y < 0.0;
  float sq = isTop ? (isLeft ? vSquare.x : vSquare.y) : (isLeft ? vSquare.z : vSquare.w);
  bool isSourceSide = vMeta.x > 0.0 ? isLeft : !isLeft;
  float cornerRadius = (vMeta.y > 0.5 && isSourceSide) ? min(halfLen, vWidth * 0.2) : (sq > 0.5 ? 0.0 : min(halfLen, vWidth * 0.5));
  float dist = roundedBoxSdf(pt, vec2(halfLen, halfWid), cornerRadius);
  float aa = max(fwidth(dist), 0.001);
  float outside = smoothstep(-aa, aa, dist);
  float falloff = 1.0 - smoothstep(0.0, uPad, max(dist, 0.0));
  float srcDist = vMeta.x > 0.0 ? (pt.x + halfLen) : (halfLen - pt.x);
  float tgtDist = vMeta.x > 0.0 ? (halfLen - pt.x) : (pt.x + halfLen);
  float endClamp = smoothstep(-aa, aa, srcDist) * smoothstep(-aa, aa, tgtDist);
  float sourceFade = vMeta.y > 0.5 ? smoothstep(0.0, 24.0, srcDist) : 1.0;
  float alpha = outside * falloff * endClamp * sourceFade * 0.08;
  if (alpha <= 0.002) discard;
  vec3 glowCol = vMeta.z > 0.5 ? uWarn1 : (vRxRatio >= 0.5 ? uRx1 : uTx1);
  fragColor = vec4(glowCol, alpha);
}`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  src: string,
): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export interface TrafficRenderState {
  width: number;
  height: number;
  panX: number;
  panY: number;
  zoom: number;
  distance: number;
  enabled: boolean;
  palette: TopologyPaletteColors;
}

export interface TrafficRendererHandle {
  backend: 'WebGL2' | 'Canvas2D';
  setInstances: (segs: FlowSegment[]) => void;
  render: (state: TrafficRenderState) => void;
  dispose: () => void;
}

/**
 * Creates a WebGL2 (`#version 300 es`) Instanced SDF micro-packet traffic renderer
 * with automatic HiDPI Canvas 2D fallback.
 */
export function createTrafficRenderer(canvas: HTMLCanvasElement): TrafficRendererHandle {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      depth: true,
      antialias: true,
      premultipliedAlpha: true,
    });
  } catch {
    gl = null;
  }

  const bodyProg = gl ? createProgram(gl, VERT_SRC, FRAG_BODY_SRC) : null;
  const glowProg = gl ? createProgram(gl, VERT_SRC, FRAG_GLOW_SRC) : null;
  const useWebGL = Boolean(gl && bodyProg && glowProg);
  const ctx2d = !useWebGL ? canvas.getContext('2d') : null;

  let vao: WebGLVertexArrayObject | null = null;
  let quadVbo: WebGLBuffer | null = null;
  let instVbo: WebGLBuffer | null = null;
  let instanceCount = 0;
  let segmentsCache: FlowSegment[] = [];
  const FLOATS_PER_INST = 16;

  if (useWebGL && gl) {
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    quadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
      ]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    instVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, instVbo);
    const stride = FLOATS_PER_INST * 4;
    for (let loc = 1; loc <= 4; loc += 1) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, stride, (loc - 1) * 16);
      gl.vertexAttribDivisor(loc, 1);
    }
    gl.bindVertexArray(null);
  }

  const setInstances = (segs: FlowSegment[]) => {
    segmentsCache = (segs || [])
      .map((s) => {
        const seed = s.seed ?? 0;
        const priority =
          s.width * 0.015 +
          (s.isHorizontal ? 0.005 : 0.002) +
          (seed % 1000) * 0.000001;
        return { ...s, priority };
      })
      .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

    instanceCount = segmentsCache.length;
    if (!useWebGL || !gl || instanceCount === 0) return;

    const buf = new Float32Array(instanceCount * FLOATS_PER_INST);
    for (let i = 0; i < instanceCount; i += 1) {
      const s = segmentsCache[i];
      const off = i * FLOATS_PER_INST;
      const ndcDepth = 0.6 - (s.priority ?? 0);

      buf[off + 0] = s.cx;
      buf[off + 1] = s.cy;
      buf[off + 2] = s.length;
      buf[off + 3] = s.width;
      buf[off + 4] = s.angle;
      buf[off + 5] = s.seed ?? 0;
      buf[off + 6] = s.phaseOffset;
      buf[off + 7] = s.rxRatio ?? 0.5;
      buf[off + 8] = s.direction;
      buf[off + 9] = s.softSourceCap ? 1 : 0;
      buf[off + 10] = s.heatSlot ? 1 : 0;
      buf[off + 11] = ndcDepth;
      buf[off + 12] = s.squareCorners[0];
      buf[off + 13] = s.squareCorners[1];
      buf[off + 14] = s.squareCorners[2];
      buf[off + 15] = s.squareCorners[3];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, instVbo);
    gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW);
  };

  const render = (state: TrafficRenderState) => {
    const vw = state.width;
    const vh = state.height;
    const dpr = Math.min(2, (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1);
    const pw = Math.max(1, Math.round(vw * dpr));
    const ph = Math.max(1, Math.round(vh * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    if (!state.enabled || instanceCount === 0) {
      if (useWebGL && gl) {
        gl.viewport(0, 0, pw, ph);
        gl.clearColor(0, 0, 0, 0);
        gl.clearDepth(1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, pw, ph);
      }
      return;
    }

    const pal = state.palette;
    const t = Math.max(0, Math.min(1, (4 * state.zoom * dpr - 2.25) / 1.25));
    const detailLevel = t * t * (3 - 2 * t);

    if (useWebGL && gl && bodyProg && glowProg) {
      gl.viewport(0, 0, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA,
      );
      gl.bindVertexArray(vao);

      const rx0 = hexToRgb01(pal.rx[0]);
      const rx1 = hexToRgb01(pal.rx[1]);
      const rx2 = hexToRgb01(pal.rx[2]);
      const tx0 = hexToRgb01(pal.tx[0]);
      const tx1 = hexToRgb01(pal.tx[1]);
      const tx2 = hexToRgb01(pal.tx[2]);
      const w0 = hexToRgb01(pal.warn[0]);
      const w1 = hexToRgb01(pal.warn[1]);
      const w2 = hexToRgb01(pal.warn[2]);
      const bg = hexToRgb01(pal.bg);

      // Pass 1: Depth-gated Outer Glow (two-step stencil-free equality gate)
      gl.useProgram(glowProg);
      gl.uniform2f(gl.getUniformLocation(glowProg, 'uViewport'), vw, vh);
      gl.uniform3f(
        gl.getUniformLocation(glowProg, 'uCam'),
        state.panX,
        state.panY,
        state.zoom,
      );
      gl.uniform1f(gl.getUniformLocation(glowProg, 'uPad'), 5.0);
      gl.uniform3fv(gl.getUniformLocation(glowProg, 'uRx1'), rx1);
      gl.uniform3fv(gl.getUniformLocation(glowProg, 'uTx1'), tx1);
      gl.uniform3fv(gl.getUniformLocation(glowProg, 'uWarn1'), w1);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthMask(true);
      gl.colorMask(false, false, false, false);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, instanceCount);
      gl.colorMask(true, true, true, true);
      gl.depthFunc(gl.EQUAL);
      gl.depthMask(false);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, instanceCount);

      // Pass 2: Depth-Tested Crisp SDF Micro-Packet Body (must enable depthMask BEFORE clear!)
      gl.depthMask(true);
      gl.clearDepth(1.0);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.depthFunc(gl.LEQUAL);
      gl.useProgram(bodyProg);
      gl.uniform2f(gl.getUniformLocation(bodyProg, 'uViewport'), vw, vh);
      gl.uniform3f(
        gl.getUniformLocation(bodyProg, 'uCam'),
        state.panX,
        state.panY,
        state.zoom,
      );
      gl.uniform1f(gl.getUniformLocation(bodyProg, 'uPad'), 0.0);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uRx0'), rx0);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uRx1'), rx1);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uRx2'), rx2);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uTx0'), tx0);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uTx1'), tx1);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uTx2'), tx2);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uWarn0'), w0);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uWarn1'), w1);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uWarn2'), w2);
      gl.uniform3fv(gl.getUniformLocation(bodyProg, 'uBg'), bg);
      gl.uniform1f(gl.getUniformLocation(bodyProg, 'uDistance'), state.distance);
      gl.uniform1f(gl.getUniformLocation(bodyProg, 'uDetailLevel'), detailLevel);
      gl.uniform1f(gl.getUniformLocation(bodyProg, 'uCellSize'), 3.0);
      gl.uniform1f(gl.getUniformLocation(bodyProg, 'uCellRadius'), 0.8);
      gl.uniform1f(gl.getUniformLocation(bodyProg, 'uOpacity'), 0.9);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, instanceCount);
      gl.bindVertexArray(null);
      return;
    }

    if (!ctx2d) return;
    ctx2d.save();
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.clearRect(0, 0, vw, vh);
    ctx2d.translate(state.panX, state.panY);
    ctx2d.scale(state.zoom, state.zoom);

    const pitch = 4;
    for (let i = 0; i < segmentsCache.length; i += 1) {
      const seg = segmentsCache[i];
      const cols = seg.heatSlot ? pal.warn : pal.rx;
      const txCols = seg.heatSlot ? pal.warn : pal.tx;
      const rxRatio = seg.rxRatio ?? 0.5;
      const seed = seg.seed ?? 0;

      ctx2d.save();
      ctx2d.translate(seg.cx, seg.cy);
      ctx2d.rotate(seg.angle);
      const hl = seg.length * 0.5;
      const hw = seg.width * 0.5;
      const sq = seg.squareCorners || [1, 1, 1, 1];
      const rMax = Math.min(hl, hw);
      const rTL = sq[0] > 0.5 ? 0 : rMax;
      const rTR = sq[1] > 0.5 ? 0 : rMax;
      const rBL = sq[2] > 0.5 ? 0 : rMax;
      const rBR = sq[3] > 0.5 ? 0 : rMax;
      if (typeof ctx2d.roundRect === 'function') {
        ctx2d.beginPath();
        ctx2d.roundRect(-hl, -hw, seg.length, seg.width, [rTL, rTR, rBR, rBL]);
        ctx2d.clip();
      }

      ctx2d.fillStyle = mixHex(pal.bg, rxRatio >= 0.5 ? cols[1] : txCols[1], 0.08);
      ctx2d.globalAlpha = 1.0;
      ctx2d.fillRect(-hl, -hw, seg.length, seg.width);

      ctx2d.globalAlpha = 0.9;
      const rows = Math.max(2, Math.round(seg.width / pitch));
      const dir = seg.direction;
      const startOff = (((state.distance - seg.phaseOffset) % pitch) + pitch) % pitch;
      for (let x = -hl + startOff; x < hl - 2; x += pitch) {
        for (let r = 0; r < rows; r += 1) {
          const segDist = dir > 0 ? x + hl : hl - x;
          const cIdx = Math.floor((segDist + seg.phaseOffset - state.distance) / pitch);
          const h =
            Math.abs(Math.sin(cIdx * 12.9898 + r * 78.233 + seed * 43.1) * 43758.5453) % 1;
          const useRx =
            Math.abs(Math.sin(cIdx * 93.989 + r * 17.13 + seed * 19.7) * 23421.63) % 1 <
            rxRatio;
          const ramp = useRx ? cols : txCols;
          ctx2d.fillStyle = h < 0.333 ? ramp[0] : h < 0.666 ? ramp[1] : ramp[2];
          ctx2d.fillRect(x, -hw + r * pitch + 0.5, 3.0, 3.0);
        }
      }
      ctx2d.restore();
    }
    ctx2d.restore();
  };

  return {
    backend: useWebGL ? 'WebGL2' : 'Canvas2D',
    setInstances,
    render,
    dispose: () => {
      if (useWebGL && gl) {
        if (bodyProg) gl.deleteProgram(bodyProg);
        if (glowProg) gl.deleteProgram(glowProg);
        if (quadVbo) gl.deleteBuffer(quadVbo);
        if (instVbo) gl.deleteBuffer(instVbo);
        if (vao) gl.deleteVertexArray(vao);
      }
    },
  };
}
