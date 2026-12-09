import type { SvgMotionRecipe } from './svgMotionEngine';

/**
 * Tailored micro-motion recipes for all `tools_244*160`, `WLAN Optimization`,
 * and `omada-6.4` SVG illustrations in Light and Dark themes.
 */
export const TOOLS_64_WLAN_SVG_RECIPES: Record<string, SvgMotionRecipe> = {
  'cable-test': {
    keyframes: {
      wirePulse: '0%, 100% { opacity: 0.55; } 50% { opacity: 1; }',
      nodePing: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.14); } 80% { transform: scale(1); }',
      arrUp: '0%, 60%, 100% { transform: translateY(0px); } 75% { transform: translateY(-2px); }',
      arrLeft: '0%, 60%, 100% { transform: translateX(0px); } 75% { transform: translateX(-2px); }',
      arrRight: '0%, 60%, 100% { transform: translateX(0px); } 75% { transform: translateX(2px); }',
      halo: '0%, 15% { transform: scale(1); opacity: 0; } 25% { transform: scale(1.15); opacity: 0.7; } 70%, 100% { transform: scale(2.4); opacity: 0; }',
    },
    targets: [
      {
        selector: 'path:nth-of-type(1), path:nth-of-type(2), path:nth-of-type(3), path:nth-of-type(4), path:nth-of-type(5)',
        animation: '{{kf:wirePulse}} 2.6s ease-in-out infinite',
      },
      {
        selector: 'path:nth-of-type(6), path:nth-of-type(7), path:nth-of-type(8), path:nth-of-type(9), path:nth-of-type(10)',
        animation: '{{kf:wirePulse}} 2.6s ease-in-out -1.3s infinite',
      },
      {
        selector: 'circle:nth-of-type(2)',
        animation: '{{kf:nodePing}} 2.8s ease-in-out infinite',
      },
      {
        selector: 'circle:nth-of-type(3)',
        animation: '{{kf:nodePing}} 2.8s ease-in-out -0.9s infinite',
      },
      {
        selector: 'circle:nth-of-type(4)',
        animation: '{{kf:nodePing}} 2.8s ease-in-out -1.8s infinite',
      },
      {
        selector: 'path:nth-of-type(11), path:nth-of-type(12)',
        animation: '{{kf:arrUp}} 3s ease-in-out infinite',
      },
      {
        selector: 'path:nth-of-type(13), path:nth-of-type(14)',
        animation: '{{kf:arrLeft}} 3s ease-in-out infinite',
      },
      {
        selector: 'path:nth-of-type(15), path:nth-of-type(16)',
        animation: '{{kf:arrRight}} 3s ease-in-out infinite',
      },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 39.917, cy: 56.81, r: 4, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
      {
        tag: 'circle',
        attrs: { cx: 142.617, cy: 24.785, r: 4, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1 },
        animation: '{{kf:halo}} 2.8s ease-out -0.9s infinite',
      },
      {
        tag: 'circle',
        attrs: { cx: 184.58, cy: 135.215, r: 4, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1 },
        animation: '{{kf:halo}} 2.8s ease-out -1.8s infinite',
      },
    ],
  },

  'packet-capture': {
    keyframes: {
      chipPulse: '0%, 100% { transform: scale(1); opacity: 0.9; } 50% { transform: scale(1.08); opacity: 1; }',
      bracketLock: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      barScan: '0%, 100% { opacity: 0.55; transform: scaleX(0.94); } 50% { opacity: 1; transform: scaleX(1); }',
      scanLine: '0%, 100% { transform: translateY(0px); opacity: 0.25; } 50% { transform: translateY(28px); opacity: 0.75; }',
    },
    targets: [
      {
        selector: 'rect:nth-of-type(5)',
        animation: '{{kf:chipPulse}} 2.2s ease-in-out infinite',
      },
      {
        selector: 'path:nth-of-type(5), path:nth-of-type(6), path:nth-of-type(7), path:nth-of-type(8)',
        animation: '{{kf:bracketLock}} 2.8s ease-in-out infinite',
      },
      {
        selector: 'rect:nth-of-type(9)',
        transformOrigin: 'left center',
        animation: '{{kf:barScan}} 2.6s ease-in-out infinite',
      },
      {
        selector: 'rect:nth-of-type(10)',
        transformOrigin: 'left center',
        animation: '{{kf:barScan}} 2.6s ease-in-out -0.6s infinite',
      },
      {
        selector: 'rect:nth-of-type(11)',
        transformOrigin: 'left center',
        animation: '{{kf:barScan}} 2.6s ease-in-out -1.2s infinite',
      },
    ],
    overlays: [
      {
        tag: 'rect',
        attrs: { x: 130, y: 44, width: 58, height: 1.4, rx: 0.7, fill: '{{c:pulse}}' },
        animation: '{{kf:scanLine}} 3s ease-in-out infinite',
      },
    ],
  },

  'network-check': {
    keyframes: {
      globePulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); }',
      nodePing: '0%, 100% { transform: scale(1); opacity: 0.88; } 50% { transform: scale(1.18); opacity: 1; }',
      ringExpand: '0%, 10% { transform: scale(1); opacity: 0; } 22% { transform: scale(1.08); opacity: 0.65; } 78%, 100% { transform: scale(1.75); opacity: 0; }',
    },
    targets: [
      {
        selector: 'circle:nth-of-type(2)',
        animation: '{{kf:globePulse}} 3.2s ease-in-out infinite',
      },
      {
        selector: 'circle:nth-of-type(3)',
        animation: '{{kf:nodePing}} 2.6s ease-in-out infinite',
      },
      {
        selector: 'circle:nth-of-type(4)',
        animation: '{{kf:nodePing}} 2.6s ease-in-out -0.65s infinite',
      },
      {
        selector: 'circle:nth-of-type(5)',
        animation: '{{kf:nodePing}} 2.6s ease-in-out -1.3s infinite',
      },
      {
        selector: 'circle:nth-of-type(6)',
        animation: '{{kf:nodePing}} 2.6s ease-in-out -1.95s infinite',
      },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 123.5, cy: 45.99, r: 15, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:ringExpand}} 3.2s ease-out infinite',
      },
    ],
  },

  terminal: {
    keyframes: {
      lineStep: '0%, 100% { opacity: 0.55; } 35%, 65% { opacity: 1; }',
      cursorBlink: '0%, 45% { opacity: 1; } 50%, 95% { opacity: 0.12; } 100% { opacity: 1; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:lineStep}} 3.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:lineStep}} 3.2s ease-in-out 0.35s infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:lineStep}} 3.2s ease-in-out 0.55s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:lineStep}} 3.2s ease-in-out 0.85s infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:lineStep}} 3.2s ease-in-out 1.05s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:lineStep}} 3.2s ease-in-out 1.35s infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:lineStep}} 3.2s ease-in-out 1.7s infinite' },
    ],
    overlays: [
      {
        tag: 'rect',
        attrs: { x: 96, y: 103, width: 6, height: 1.8, rx: 0.5, fill: '{{c:pulse}}' },
        animation: '{{kf:cursorBlink}} 1.1s step-end infinite',
      },
    ],
  },

  intellirecover: {
    keyframes: {
      arcBreathe: '0%, 100% { opacity: 0.72; } 50% { opacity: 1; }',
      arrowPing: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); }',
      shieldRise: '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.8px); }',
      halo: '0%, 15% { transform: scale(1); opacity: 0; } 25% { transform: scale(1.06); opacity: 0.55; } 80%, 100% { transform: scale(1.38); opacity: 0; }',
    },
    targets: [
      {
        selector: 'path[stroke-width="2.125"]',
        animation: '{{kf:arcBreathe}} 2.8s ease-in-out infinite',
      },
      {
        selector: 'path[fill="#00A870"]',
        animation: '{{kf:arrowPing}} 2.8s ease-in-out infinite',
      },
      {
        selector: 'path[fill="white"][d^="M118.4"], path[fill="white"][d^="M114.069"]',
        animation: '{{kf:shieldRise}} 2.8s ease-in-out infinite',
      },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 119.123, cy: 80.58, r: 24, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1 },
        animation: '{{kf:halo}} 3.2s ease-out infinite',
      },
    ],
  },

  'adaptive-wlan-optimization': {
    keyframes: {
      rfPulse: '0%, 100% { opacity: 0.68; transform: scale(1); } 50% { opacity: 1; transform: scale(1.08); }',
      beamGlow: '0%, 100% { opacity: 0.72; } 50% { opacity: 1; }',
      aiBadge: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      sparkle: '0%, 100% { transform: rotate(0deg) scale(1); } 50% { transform: rotate(12deg) scale(1.12); }',
    },
    targets: [
      { selector: 'path:nth-of-type(3)', animation: '{{kf:rfPulse}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:rfPulse}} 2.8s ease-in-out -0.9s infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:rfPulse}} 2.8s ease-in-out -1.8s infinite' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:beamGlow}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:aiBadge}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:sparkle}} 2.6s ease-in-out infinite' },
    ],
  },

  'wlan-optimization': {
    keyframes: {
      rfPulse: '0%, 100% { opacity: 0.68; transform: scale(1); } 50% { opacity: 1; transform: scale(1.08); }',
      auraBreath: '0%, 100% { opacity: 0.72; transform: scale(0.98); } 50% { opacity: 1; transform: scale(1.03); }',
    },
    targets: [
      { selector: 'path:nth-of-type(3)', animation: '{{kf:rfPulse}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:rfPulse}} 2.8s ease-in-out -0.9s infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:rfPulse}} 2.8s ease-in-out -1.8s infinite' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:auraBreath}} 3s ease-in-out infinite' },
    ],
  },

  'dashboard-olt': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.32; } 65% { opacity: 0.95; }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 35% { opacity: 0.65; } 85%, 100% { transform: scale(2.2); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 11.4, cy: 24.97, r: 2, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 0.8 },
        animation: '{{kf:halo}} 2.4s ease-out infinite',
      },
    ],
  },

  'dashboard-ipc': {
    keyframes: {
      lensPulse: '0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(1.18); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 35% { opacity: 0.65; } 85%, 100% { transform: scale(2.4); opacity: 0; }',
    },
    targets: [
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:lensPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 21.9, cy: 25.5, r: 2.2, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 0.8 },
        animation: '{{kf:halo}} 2.2s ease-out infinite',
      },
    ],
  },

  'dashboard-nvr': {
    keyframes: {
      diskBlink: '0%, 100% { opacity: 1; } 38% { opacity: 0.28; } 60% { opacity: 0.95; }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 35% { opacity: 0.65; } 85%, 100% { transform: scale(2.2); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:diskBlink}} 1.9s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 25.55, cy: 24.97, r: 2, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 0.8 },
        animation: '{{kf:halo}} 2.4s ease-out infinite',
      },
    ],
  },

  'dashboard-vigi': {
    keyframes: {
      waveBlink: '0%, 100% { opacity: 0.35; } 45% { opacity: 1; }',
      nodePulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.16); }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:waveBlink}} 2.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:waveBlink}} 2.2s ease-in-out 0.25s infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:waveBlink}} 2.2s ease-in-out 0.5s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:waveBlink}} 2.2s ease-in-out 0.75s infinite' },
      { selector: 'circle:nth-of-type(1), path:nth-of-type(6)', animation: '{{kf:nodePulse}} 2.4s ease-in-out infinite' },
    ],
  },

  'electricity-lack': {
    keyframes: {
      boltFlicker: '0%, 100% { opacity: 1; transform: scale(1); } 45% { opacity: 0.45; transform: scale(0.95); } 60% { opacity: 1; transform: scale(1.06); }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:boltFlicker}} 2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 202.333, cy: 119.333, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'config-security': {
    keyframes: {
      dotBreathe: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      checkConfirm: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -0.6s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -1.2s infinite' },
      { selector: 'path[fill="#00A870"]', animation: '{{kf:checkConfirm}} 2.8s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(4), ellipse:nth-of-type(5)', animation: '{{kf:dotBreathe}} 3.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 210.165, cy: 84.55, r: 14.5, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'dns-service': {
    keyframes: {
      dotBreathe: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      globeBreath: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.03); }',
      lensScan: '0%, 100% { transform: translate(0px, 0px); } 50% { transform: translate(-2.5px, -2px); }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -0.6s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -1.2s infinite' },
      { selector: 'path:nth-of-type(1)', animation: '{{kf:globeBreath}} 3.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(2), path:nth-of-type(3), path:nth-of-type(4), path:nth-of-type(5)', animation: '{{kf:lensScan}} 3.4s ease-in-out infinite' },
    ],
  },

  'mesh-success': {
    keyframes: {
      nodeGlow: '0%, 100% { opacity: 0.85; transform: scale(1); } 50% { opacity: 1; transform: scale(1.04); }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(6)', animation: '{{kf:nodeGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 193, cy: 113, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'no-ips-ids': {
    keyframes: {
      orbitDash: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -25.12; }',
      nodePing: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.16); }',
      ledBlink: '0%, 100% { opacity: 1; } 50% { opacity: 0.35; }',
      shieldGlow: '0%, 100% { opacity: 0.78; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:orbitDash}} 4s linear infinite' },
      { selector: 'ellipse:nth-of-type(5)', animation: '{{kf:orbitDash}} 4s linear reverse infinite' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:nodePing}} 2.6s ease-in-out infinite' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:nodePing}} 2.6s ease-in-out -0.65s infinite' },
      { selector: 'circle:nth-of-type(3)', animation: '{{kf:nodePing}} 2.6s ease-in-out -1.3s infinite' },
      { selector: 'circle:nth-of-type(4)', animation: '{{kf:nodePing}} 2.6s ease-in-out -1.95s infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(7)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.6s infinite' },
      { selector: 'ellipse:nth-of-type(8)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.2s infinite' },
      { selector: 'path[stroke-width="3.09825"]', animation: '{{kf:shieldGlow}} 2.8s ease-in-out infinite' },
    ],
  },

  'cloud-upload-failed': {
    keyframes: {
      uploadNudge: '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      barStall: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:uploadNudge}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:barStall}} 2.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 207, cy: 119, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'cloud-download-failed': {
    keyframes: {
      downloadNudge: '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(2.4px); }',
      barStall: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:downloadNudge}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:barStall}} 2.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 207, cy: 119, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },
};
