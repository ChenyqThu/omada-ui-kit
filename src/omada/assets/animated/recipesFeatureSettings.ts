export interface SvgMotionTargetRule {
  selector: string;
  animation: string;
  transformOrigin?: string;
  transformBox?: 'fill-box' | 'view-box';
  cssProps?: Record<string, string | number>;
}

export interface SvgMotionOverlayPrimitive {
  tag: 'path' | 'circle' | 'rect' | 'g';
  attrs?: Record<string, string | number>;
  animation?: string;
  transformOrigin?: string;
  transformBox?: 'fill-box' | 'view-box';
  cssProps?: Record<string, string | number>;
  children?: SvgMotionOverlayPrimitive[];
}

export interface SvgMotionRecipe {
  keyframes: Record<string, string>;
  targets: SvgMotionTargetRule[];
  overlays?: SvgMotionOverlayPrimitive[];
  palette?: { light?: Record<string, string>; dark?: Record<string, string> };
}

/**
 * Tailored Omada-style micro-animations for `功能插图_300*160` (19 SVGs)
 * and `settings页面-功能介绍插图_160*120` (11 SVGs).
 */
export const FEATURE_SETTINGS_SVG_RECIPES: Record<string, SvgMotionRecipe> = {
  // --- 功能插图_300*160 (19 SVGs) ---
  'vpn-sever-client': {
    keyframes: {
      nodePulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.22); opacity: 0.78; }',
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.28; }',
      shieldGlow: '0%,100% { transform: scale(1); opacity: 0.95; } 50% { transform: scale(1.08); opacity: 0.72; }',
      tunnelFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -28; }',
      arrowBounce: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(1.8px); }',
    },
    targets: [
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:nodePulse}} 2.6s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(3)', animation: '{{kf:nodePulse}} 2.6s ease-in-out 0.35s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:nodePulse}} 2.6s ease-in-out 0.7s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(4)', animation: '{{kf:nodePulse}} 2.6s ease-in-out 1.05s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:ledBlink}} 2s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(5)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.7s infinite' },
      { selector: 'circle:nth-of-type(6)', animation: '{{kf:shieldGlow}} 3.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:arrowBounce}} 2.4s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M153 93.4 L183 93.4',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.6,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 3',
          fill: 'none',
        },
        animation: '{{kf:tunnelFlow}} 1.6s linear infinite',
      },
    ],
  },

  'vpn-client': {
    keyframes: {
      barPulse: '0%,100% { opacity: 1; } 50% { opacity: 0.52; }',
      checkPop: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.08); opacity: 0.85; }',
      tunnelFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -28; }',
      dotTravel: '0% { transform: translateX(0px); opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } 100% { transform: translateX(62px); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:barPulse}} 2.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:barPulse}} 2.8s ease-in-out 0.25s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:barPulse}} 2.8s ease-in-out 0.5s infinite' },
      { selector: 'rect:nth-of-type(12)', animation: '{{kf:barPulse}} 2.8s ease-in-out 0.35s infinite' },
      { selector: 'rect:nth-of-type(13)', animation: '{{kf:barPulse}} 2.8s ease-in-out 0.65s infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:checkPop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:barPulse}} 2.2s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:barPulse}} 2.2s ease-in-out 0.4s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M86 112 L151 112',
          stroke: '{{c:accent}}',
          'stroke-width': 1.4,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 3',
          fill: 'none',
        },
        animation: '{{kf:tunnelFlow}} 1.8s linear infinite',
      },
      {
        tag: 'circle',
        attrs: { cx: 88, cy: 112, r: 2.2, fill: '{{c:pulse}}' },
        animation: '{{kf:dotTravel}} 2.2s ease-in-out infinite',
      },
    ],
  },

  'site-to-site-vpn': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
      shieldBreathe: '0%,100% { transform: scale(1); opacity: 0.95; } 50% { transform: scale(1.08); opacity: 0.72; }',
      tunnelFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -32; }',
      arrowBounce: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(1.6px); }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 2s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(7)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(8)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.7s infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:shieldBreathe}} 3s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:shieldBreathe}} 3s ease-in-out 0.6s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(13)', animation: '{{kf:shieldBreathe}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(16)', animation: '{{kf:arrowBounce}} 2.4s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M141 101 C170 92 188 64 214 52',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.5,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 3.5',
          fill: 'none',
        },
        animation: '{{kf:tunnelFlow}} 2s linear infinite',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M141 116 L214 120',
          stroke: '{{c:accent}}',
          'stroke-width': 1.5,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 3.5',
          fill: 'none',
        },
        animation: '{{kf:tunnelFlow}} 2s linear 0.4s infinite',
      },
    ],
  },

  'threat-management': {
    keyframes: {
      nodePulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.22); opacity: 0.75; }',
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.3; }',
      shieldGlow: '0%,100% { transform: scale(1); opacity: 0.96; } 50% { transform: scale(1.09); opacity: 0.7; }',
      radarSweep: '0% { opacity: 0.75; transform: scale(0.7); } 100% { opacity: 0; transform: scale(1.65); }',
    },
    targets: [
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:nodePulse}} 2.5s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(3)', animation: '{{kf:nodePulse}} 2.5s ease-in-out 0.35s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:nodePulse}} 2.5s ease-in-out 0.7s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(4)', animation: '{{kf:nodePulse}} 2.5s ease-in-out 1.05s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:ledBlink}} 2s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(5)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.7s infinite' },
      { selector: 'path[fill="#A6EF00"]', animation: '{{kf:shieldGlow}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path[stroke="#00A870"]', animation: '{{kf:shieldGlow}} 3s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 195,
          cy: 47.8,
          r: 18,
          stroke: '{{c:pulse}}',
          'stroke-width': 1.2,
          'stroke-dasharray': '4 3',
          fill: 'none',
        },
        animation: '{{kf:radarSweep}} 2.8s ease-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
  },

  'dynamic-dns-service': {
    keyframes: {
      cloudFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      dnsPulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.07); opacity: 0.8; }',
      dotGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.38; }',
      syncFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -24; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:dnsPulse}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:cloudFloat}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:cloudFloat}} 3.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:dotGlow}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M158 76 L178 76',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.5,
          'stroke-linecap': 'round',
          'stroke-dasharray': '3.5 3',
          fill: 'none',
        },
        animation: '{{kf:syncFlow}} 1.6s linear infinite',
      },
    ],
  },

  'extend-mode': {
    keyframes: {
      signalWave: '0%,100% { opacity: 0.95; transform: scaleY(1); } 50% { opacity: 0.4; transform: scaleY(0.75); }',
      badgeBreathe: '0%,100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      checkPop: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.82; }',
    },
    targets: [
      { selector: 'path:nth-of-type(4)', animation: '{{kf:signalWave}} 2.2s ease-in-out 0s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:signalWave}} 2.2s ease-in-out 0.25s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:signalWave}} 2.2s ease-in-out 0.5s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.15s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.3s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.45s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.6s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.75s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:badgeBreathe}} 3.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(15)', animation: '{{kf:checkPop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'privacy-experience': {
    keyframes: {
      checkGlow: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.08); opacity: 0.78; }',
      barShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.58; }',
      lockPulse: '0%,100% { opacity: 0.95; } 50% { opacity: 0.6; }',
    },
    targets: [
      { selector: 'path:nth-of-type(5)', animation: '{{kf:checkGlow}} 2.8s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:checkGlow}} 2.8s ease-in-out 0.6s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:barShimmer}} 2.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:barShimmer}} 2.8s ease-in-out 0.2s infinite' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:barShimmer}} 2.8s ease-in-out 0.6s infinite' },
      { selector: 'path:nth-of-type(12)', animation: '{{kf:lockPulse}} 3.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(14)', animation: '{{kf:lockPulse}} 3.2s ease-in-out infinite' },
    ],
  },

  'bind-list': {
    keyframes: {
      dashMarch: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -24; }',
      linkPulse: '0%,100% { transform: scale(1); } 50% { transform: scale(1.09); }',
      keyGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.6; }',
      packetFly: '0% { transform: translateX(0px); opacity: 0; } 18% { opacity: 1; } 82% { opacity: 1; } 100% { transform: translateX(88px); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(7)', animation: '{{kf:dashMarch}} 1.8s linear infinite' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:linkPulse}} 2.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:keyGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:keyGlow}} 2.8s ease-in-out 0.3s infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 100, cy: 80, r: 2.3, fill: '{{c:pulse}}' },
        animation: '{{kf:packetFly}} 2.4s ease-in-out infinite',
      },
    ],
  },

  'controller-migration': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
      arrowNudgeRight: '0%,100% { transform: translateX(0px); } 50% { transform: translateX(2.5px); }',
      arrowNudgeLeft: '0%,100% { transform: translateX(0px); } 50% { transform: translateX(-2.5px); }',
      arcFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -30; }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:arrowNudgeRight}} 2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:arrowNudgeLeft}} 2s ease-in-out 1s infinite' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:ledBlink}} 3s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:ledBlink}} 3s ease-in-out 0.8s infinite' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.25s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.5s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.75s infinite' },
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.4s infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.65s infinite' },
      { selector: 'rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.9s infinite' },
      { selector: 'rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 1.15s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M69 85 C69 65.67 85.12 50 105 50',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          'stroke-dasharray': '5 5',
          fill: 'none',
        },
        animation: '{{kf:arcFlow}} 1.6s linear infinite',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M234 77 C234 97.43 217.44 114 197 114',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          'stroke-dasharray': '5 5',
          fill: 'none',
        },
        animation: '{{kf:arcFlow}} 1.6s linear infinite',
      },
    ],
  },

  'site-imigration': {
    keyframes: {
      shieldPulse: '0%,100% { transform: scale(1); opacity: 0.95; } 50% { transform: scale(1.08); opacity: 0.72; }',
      arrowNudge: '0%,100% { transform: translateX(0px); } 50% { transform: translateX(2px); }',
      arcFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -26; }',
    },
    targets: [
      { selector: 'path:nth-of-type(4)', animation: '{{kf:shieldPulse}} 3s ease-in-out 0.5s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:shieldPulse}} 3s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:arrowNudge}} 2.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(12)', animation: '{{kf:arrowNudge}} 2.2s ease-in-out 1.1s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M139.25 66.46 C149 52 167 45 182 47',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.6,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 4',
          fill: 'none',
        },
        animation: '{{kf:arcFlow}} 1.8s linear infinite',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M188.25 81.29 C177 96 160 103 145 101',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.6,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 4',
          fill: 'none',
        },
        animation: '{{kf:arcFlow}} 1.8s linear infinite',
      },
    ],
  },

  migration: {
    keyframes: {
      cloudFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2.2px); }',
      arrowNudge: '0%,100% { transform: translateX(0px); } 50% { transform: translateX(2.4px); }',
      arcFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -30; }',
    },
    targets: [
      { selector: 'path:nth-of-type(7)', animation: '{{kf:cloudFloat}} 4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:cloudFloat}} 4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:arrowNudge}} 2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:arrowNudge}} 2s ease-in-out 1s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M67 86 C67 66.67 83.12 51 103 51',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          'stroke-dasharray': '5 5',
          fill: 'none',
        },
        animation: '{{kf:arcFlow}} 1.6s linear infinite',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M232 79 C232 99.43 215.44 116 195 116',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          'stroke-dasharray': '5 5',
          fill: 'none',
        },
        animation: '{{kf:arcFlow}} 1.6s linear infinite',
      },
    ],
  },

  'download-file': {
    keyframes: {
      badgePulse: '0%,100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      arrowDrop: '0%,100% { transform: translateY(-1.5px); opacity: 0.75; } 50% { transform: translateY(2px); opacity: 1; }',
      progressSweep: '0% { transform: scaleX(0.35); opacity: 0.45; } 50% { transform: scaleX(1); opacity: 0.9; } 100% { transform: scaleX(0.35); opacity: 0.45; }',
    },
    targets: [
      { selector: 'rect[fill="#A6EF00"]', animation: '{{kf:badgePulse}} 3s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path[fill="#0069CB"]', animation: '{{kf:badgePulse}} 2.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path[fill="#33A0E9"]', animation: '{{kf:badgePulse}} 2.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
    overlays: [
      {
        tag: 'rect',
        attrs: { x: 118.7, y: 100.5, width: 50.6, height: 5.7, rx: 1, fill: '{{c:accent}}' },
        animation: '{{kf:progressSweep}} 2.8s ease-in-out infinite',
        transformOrigin: 'left center',
        transformBox: 'fill-box',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M196.3 121 L196.3 132 M192.5 128.5 L196.3 132.5 L200.1 128.5',
          stroke: '#FFFFFF',
          'stroke-width': 1.5,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          fill: 'none',
        },
        animation: '{{kf:arrowDrop}} 1.8s ease-in-out infinite',
      },
    ],
  },

  feedback: {
    keyframes: {
      cursorClick: '0%,100% { transform: translate(0px, 0px) scale(1); } 45% { transform: translate(-2px, -2px) scale(1); } 55% { transform: translate(-2px, -2px) scale(0.92); } 65% { transform: translate(-2px, -2px) scale(1); }',
      lineType: '0%,100% { transform: scaleX(1); opacity: 1; } 50% { transform: scaleX(0.84); opacity: 0.72; }',
      checkPulse: '0%,100% { transform: scale(1); } 50% { transform: scale(1.09); }',
      pillGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.65; }',
    },
    targets: [
      { selector: 'path:nth-of-type(4)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:pillGlow}} 2.8s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:lineType}} 2.6s ease-in-out 0s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:lineType}} 2.6s ease-in-out 0.4s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:cursorClick}} 3.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:cursorClick}} 3.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:pillGlow}} 2.6s ease-in-out infinite' },
    ],
  },

  general: {
    keyframes: {
      bulbGlow: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.08); opacity: 0.76; }',
      linePulse: '0%,100% { opacity: 1; transform: scaleX(1); } 50% { opacity: 0.55; transform: scaleX(0.92); }',
      badgePop: '0%,100% { transform: scale(1); } 50% { transform: scale(1.08); }',
    },
    targets: [
      { selector: 'path:nth-of-type(4)', animation: '{{kf:badgePop}} 3s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:badgePop}} 3s ease-in-out 0.4s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(13)', animation: '{{kf:bulbGlow}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:bulbGlow}} 2.8s ease-in-out 0.2s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:linePulse}} 2.6s ease-in-out 0s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:linePulse}} 2.6s ease-in-out 0.35s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:linePulse}} 2.6s ease-in-out 0.7s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
    ],
  },

  intellirecovertm: {
    keyframes: {
      arcPulse: '0%,100% { opacity: 1; } 50% { opacity: 0.45; }',
      orbitSpin: '0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
      coreFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
    },
    targets: [
      { selector: 'path[stroke="#00A870"]', animation: '{{kf:arcPulse}} 2.6s ease-in-out infinite' },
      { selector: 'path[fill="#00A870"]', animation: '{{kf:arcPulse}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:coreFloat}} 3.8s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:coreFloat}} 3.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 148.7,
          cy: 80.9,
          r: 46,
          stroke: '{{c:pulse}}',
          'stroke-width': 1.2,
          'stroke-dasharray': '14 26',
          'stroke-linecap': 'round',
          fill: 'none',
        },
        animation: '{{kf:orbitSpin}} 6s linear infinite',
        transformOrigin: '148.7px 80.9px',
        transformBox: 'view-box',
      },
    ],
  },

  email1: {
    keyframes: {
      letterLift: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      barShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.62; }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite, {{kf:barShimmer}} 2.6s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite, {{kf:barShimmer}} 2.6s ease-in-out 0.35s infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite, {{kf:barShimmer}} 2.6s ease-in-out 0.7s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
    ],
  },

  'email-1': {
    keyframes: {
      letterLift: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      barShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.62; }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite, {{kf:barShimmer}} 2.6s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite, {{kf:barShimmer}} 2.6s ease-in-out 0.35s infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite, {{kf:barShimmer}} 2.6s ease-in-out 0.7s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:letterLift}} 3.8s ease-in-out infinite' },
    ],
  },

  'illus-26455-6871': {
    keyframes: {
      digitPop: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.16); opacity: 0.7; }',
      checkPulse: '0%,100% { transform: scale(1); } 50% { transform: scale(1.09); }',
      lockGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.68; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:lockGlow}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:lockGlow}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0.25s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0.5s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0.75s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(12)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'illus-26455-9697': {
    keyframes: {
      digitPop: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.16); opacity: 0.7; }',
      checkPulse: '0%,100% { transform: scale(1); } 50% { transform: scale(1.09); }',
      lockGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.68; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:lockGlow}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:lockGlow}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0.25s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0.5s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:digitPop}} 2.4s ease-in-out 0.75s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(12)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  // --- settings页面-功能介绍插图_160*120 (11 SVGs) ---
  'switch-qos': {
    keyframes: {
      queuePulse: '0%,100% { transform: scaleX(1); opacity: 1; } 50% { transform: scaleX(0.88); opacity: 0.65; }',
      dotBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.4; }',
      badgePop: '0%,100% { transform: scale(1); } 50% { transform: scale(1.07); }',
    },
    targets: [
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:dotBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:dotBlink}} 1.8s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(11)', animation: '{{kf:dotBlink}} 1.8s ease-in-out 0.6s infinite' },
      { selector: 'rect:nth-of-type(12)', animation: '{{kf:queuePulse}} 2.2s ease-in-out 0s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(14)', animation: '{{kf:queuePulse}} 2.4s ease-in-out 0.3s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(15)', animation: '{{kf:queuePulse}} 2.4s ease-in-out 0.55s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(13)', animation: '{{kf:queuePulse}} 2.8s ease-in-out 0.7s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(1)', animation: '{{kf:badgePop}} 3s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'gateway-qos': {
    keyframes: {
      queuePulse: '0%,100% { transform: scaleX(1); opacity: 1; } 50% { transform: scaleX(0.88); opacity: 0.65; }',
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:ledBlink}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.7s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:ledBlink}} 1.7s ease-in-out 0.2s infinite' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:ledBlink}} 1.7s ease-in-out 0.4s infinite' },
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 1.7s ease-in-out 0.6s infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 1.9s ease-in-out 0.1s infinite' },
      { selector: 'rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 1.9s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 1.9s ease-in-out 0.5s infinite' },
      { selector: 'rect:nth-of-type(13)', animation: '{{kf:ledBlink}} 1.9s ease-in-out 0.7s infinite' },
      { selector: 'rect:nth-of-type(19)', animation: '{{kf:queuePulse}} 2.2s ease-in-out 0s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(21)', animation: '{{kf:queuePulse}} 2.4s ease-in-out 0.3s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(22)', animation: '{{kf:queuePulse}} 2.4s ease-in-out 0.55s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(20)', animation: '{{kf:queuePulse}} 2.8s ease-in-out 0.7s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
    ],
  },

  dhcp: {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.28; }',
      busFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -20; }',
      leasePop: '0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.65; transform: scale(1.06); }',
      packetDrop: '0% { transform: translateY(0px); opacity: 0; } 25% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translateY(22px); opacity: 0; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:ledBlink}} 1.9s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:ledBlink}} 1.9s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:ledBlink}} 1.9s ease-in-out 0.7s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:leasePop}} 2.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:busFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:busFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:busFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(14)', animation: '{{kf:leasePop}} 2.4s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(19)', animation: '{{kf:leasePop}} 2.4s ease-in-out 0.4s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(25)', animation: '{{kf:leasePop}} 2.4s ease-in-out 0.8s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 80, cy: 55, r: 1.7, fill: '{{c:pulse}}' },
        animation: '{{kf:packetDrop}} 2.2s ease-in-out infinite',
      },
    ],
  },

  'remote-access': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.28; }',
      dashFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -18; }',
      globeBreathe: '0%,100% { transform: scale(1); } 50% { transform: scale(1.07); }',
      beaconPulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.4; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.7s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:globeBreathe}} 3s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(3)', animation: '{{kf:beaconPulse}} 2.4s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'remote-access-2': {
    keyframes: {
      reticlePulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.14); opacity: 0.72; }',
      signalTap: '0%,100% { opacity: 1; } 50% { opacity: 0.45; }',
      badgePop: '0%,100% { transform: scale(1); } 50% { transform: scale(1.08); }',
    },
    targets: [
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:reticlePulse}} 2.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:signalTap}} 2.2s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:signalTap}} 2.2s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:signalTap}} 2.2s ease-in-out 0.15s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:signalTap}} 2.2s ease-in-out 0.45s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:signalTap}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:badgePop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'content-filtering': {
    keyframes: {
      badgeFloatA: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
      badgeFloatB: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(2px); }',
      dotPulse: '0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.88); }',
      checkPop: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.09); opacity: 0.82; }',
    },
    targets: [
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:badgeFloatA}} 3.6s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(1)', animation: '{{kf:badgeFloatA}} 3.6s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:badgeFloatA}} 3.6s ease-in-out 0s infinite' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:badgeFloatB}} 3.8s ease-in-out 0.4s infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:badgeFloatB}} 3.8s ease-in-out 0.4s infinite' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:badgeFloatB}} 3.8s ease-in-out 0.4s infinite' },
      { selector: 'circle:nth-of-type(3)', animation: '{{kf:badgeFloatA}} 3.4s ease-in-out 0.8s infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:badgeFloatA}} 3.4s ease-in-out 0.8s infinite' },
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:badgeFloatA}} 3.4s ease-in-out 0.8s infinite' },
      { selector: 'circle:nth-of-type(4)', animation: '{{kf:dotPulse}} 2.2s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(5)', animation: '{{kf:dotPulse}} 2.2s ease-in-out 0.35s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(6)', animation: '{{kf:dotPulse}} 2.2s ease-in-out 0.7s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:checkPop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'account-manage': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
      dashFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -18; }',
      globeBreathe: '0%,100% { transform: scale(1); } 50% { transform: scale(1.07); }',
    },
    targets: [
      { selector: 'path:nth-of-type(9)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'circle:nth-of-type(4)', animation: '{{kf:globeBreathe}} 3s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.2s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.4s infinite' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.2s infinite' },
      { selector: 'ellipse:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.4s infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.6s infinite' },
      { selector: 'ellipse:nth-of-type(7)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.4s infinite' },
      { selector: 'ellipse:nth-of-type(8)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.6s infinite' },
      { selector: 'ellipse:nth-of-type(9)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.8s infinite' },
    ],
  },

  'api-key-2': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
      dashFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -18; }',
      keyGlow: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.72; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:dashFlow}} 1.8s linear infinite' },
      { selector: 'ellipse:nth-of-type(13)', animation: '{{kf:keyGlow}} 2.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(15)', animation: '{{kf:keyGlow}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.2s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.4s infinite' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.15s infinite' },
      { selector: 'ellipse:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.55s infinite' },
      { selector: 'ellipse:nth-of-type(7)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.3s infinite' },
      { selector: 'ellipse:nth-of-type(8)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.5s infinite' },
      { selector: 'ellipse:nth-of-type(9)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.7s infinite' },
      { selector: 'ellipse:nth-of-type(10)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.45s infinite' },
      { selector: 'ellipse:nth-of-type(11)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.65s infinite' },
      { selector: 'ellipse:nth-of-type(12)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.85s infinite' },
    ],
  },

  'voice-mail': {
    keyframes: {
      cardLift: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
      reelPulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.08); opacity: 0.7; }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:reelPulse}} 2.4s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:reelPulse}} 2.4s ease-in-out 0.5s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'intellirecover-3': {
    keyframes: {
      arcPulse: '0%,100% { opacity: 1; } 50% { opacity: 0.45; }',
      orbitSpin: '0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
      arrowLift: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-1.8px); }',
    },
    targets: [
      { selector: 'path[stroke="#00A870"]', animation: '{{kf:arcPulse}} 2.6s ease-in-out infinite' },
      { selector: 'path[fill="#00A870"]', animation: '{{kf:arcPulse}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:arrowLift}} 2.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:arrowLift}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 77.5,
          cy: 60.4,
          r: 41,
          stroke: '{{c:pulse}}',
          'stroke-width': 1.1,
          'stroke-dasharray': '12 22',
          'stroke-linecap': 'round',
          fill: 'none',
        },
        animation: '{{kf:orbitSpin}} 5.5s linear infinite',
        transformOrigin: '77.5px 60.4px',
        transformBox: 'view-box',
      },
    ],
  },

  variant13: {
    keyframes: {
      cardLift: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
      reelPulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.08); opacity: 0.7; }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:cardLift}} 3.6s ease-in-out infinite' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:reelPulse}} 2.4s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:reelPulse}} 2.4s ease-in-out 0.5s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },
};
