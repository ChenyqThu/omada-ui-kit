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
 * Tailored Omada-style micro-animations for `general` (17 SVGs),
 * `license` (3 SVGs), and `open api image` (2 SVGs).
 */
export const GENERAL_LICENSE_SVG_RECIPES: Record<string, SvgMotionRecipe> = {
  // --- general (17 SVGs) ---
  upgrade: {
    keyframes: {
      rocketHover: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      exhaustPulse: '0%,100% { opacity: 0.95; transform: scaleY(1); } 50% { opacity: 0.35; transform: scaleY(0.72); }',
      portholeGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.65; }',
      plumeRing: '0% { opacity: 0.65; transform: scale(0.75); } 100% { opacity: 0; transform: scale(1.45); }',
    },
    targets: [
      { selector: 'path:nth-of-type(5)', animation: '{{kf:rocketHover}} 3.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:rocketHover}} 3.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:rocketHover}} 3.2s ease-in-out infinite' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:rocketHover}} 3.2s ease-in-out infinite, {{kf:portholeGlow}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:rocketHover}} 3.2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:rocketHover}} 3.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:exhaustPulse}} 1.2s ease-in-out 0s infinite', transformOrigin: 'top center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:exhaustPulse}} 1.2s ease-in-out 0.25s infinite', transformOrigin: 'top center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:exhaustPulse}} 1.2s ease-in-out 0.5s infinite', transformOrigin: 'top center', transformBox: 'fill-box' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 50.5,
          cy: 86,
          r: 6,
          stroke: '{{c:pulse}}',
          'stroke-width': 1.1,
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:plumeRing}} 2.2s ease-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
  },

  'intellirecover-2': {
    keyframes: {
      signalBreathe: '0%,100% { opacity: 0.9; } 50% { opacity: 0.42; }',
      boltFlash: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.72; }',
      nodePulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.28); opacity: 0.7; }',
      faultPulse: '0%,100% { opacity: 0.4; } 50% { opacity: 0.14; }',
      linkFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -28; }',
    },
    targets: [
      { selector: 'path[fill="#00A870"]', animation: '{{kf:signalBreathe}} 2.4s ease-in-out infinite' },
      { selector: 'path[fill="#008055"]', animation: '{{kf:signalBreathe}} 2.4s ease-in-out infinite' },
      { selector: 'rect[fill="#00A870"]', animation: '{{kf:signalBreathe}} 2.4s ease-in-out 0.3s infinite' },
      { selector: 'rect[fill="#008055"]', animation: '{{kf:signalBreathe}} 2.4s ease-in-out 0.3s infinite' },
      { selector: 'path[fill="#FFCB00"]', animation: '{{kf:boltFlash}} 2.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path[fill="#B7EE00"]', animation: '{{kf:boltFlash}} 2.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle[fill="#00A870"]', animation: '{{kf:nodePulse}} 2.4s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path[stroke="#EE385C"]', animation: '{{kf:faultPulse}} 2s ease-in-out infinite' },
      { selector: 'path[stroke="#FF4D62"]', animation: '{{kf:faultPulse}} 2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M140 111.54 L221 111.54',
          stroke: '{{c:pulse}}',
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '8 10',
          fill: 'none',
        },
        animation: '{{kf:linkFlow}} 1.6s linear infinite',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M521 59.56 L602 59.56',
          stroke: '{{c:pulse}}',
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '8 10',
          fill: 'none',
        },
        animation: '{{kf:linkFlow}} 1.6s linear infinite',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M521 111.54 L602 111.54',
          stroke: '{{c:pulse}}',
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '8 10',
          fill: 'none',
        },
        animation: '{{kf:linkFlow}} 1.6s linear 0.3s infinite',
      },
    ],
  },

  'ip-source-guard': {
    keyframes: {
      shieldBreathe: '0%,100% { transform: scale(1); } 50% { transform: scale(1.03); }',
      lockGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.62; }',
      scanOrbit: '0% { stroke-dashoffset: 0; opacity: 0.4; } 50% { opacity: 0.85; } 100% { stroke-dashoffset: -28; opacity: 0.4; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:shieldBreathe}} 3.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:shieldBreathe}} 3.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:lockGlow}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:lockGlow}} 2.6s ease-in-out 0.3s infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 49.8,
          cy: 39,
          r: 22,
          stroke: '{{c:pulse}}',
          'stroke-width': 1.1,
          'stroke-dasharray': '4 5',
          fill: 'none',
        },
        animation: '{{kf:scanOrbit}} 4s linear infinite',
      },
    ],
  },

  dai: {
    keyframes: {
      dotPulse: '0%,100% { opacity: 1; } 50% { opacity: 0.38; }',
      rowShimmer: '0%,100% { opacity: 1; transform: scaleX(1); } 50% { opacity: 0.58; transform: scaleX(0.94); }',
    },
    targets: [
      { selector: '[fill="#0069CB"]', animation: '{{kf:dotPulse}} 2s ease-in-out 0s infinite' },
      { selector: '[fill="#05C178"]', animation: '{{kf:dotPulse}} 2s ease-in-out 0.4s infinite' },
      { selector: '[fill="#B7DED0"]', animation: '{{kf:rowShimmer}} 2.8s ease-in-out infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: '[fill="#454C4A"]', animation: '{{kf:rowShimmer}} 2.8s ease-in-out infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
    ],
  },

  'migration-import': {
    keyframes: {
      rowShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.55; }',
      dotBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.4; }',
      arrowNudge: '0%,100% { transform: translateX(0px); } 50% { transform: translateX(2.4px); }',
      flowDash: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -24; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(11)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(12)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.6s infinite' },
      { selector: 'rect:nth-of-type(13)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.9s infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:rowShimmer}} 2.8s ease-in-out 0.2s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:rowShimmer}} 2.8s ease-in-out 0.5s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:dotBlink}} 2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:arrowNudge}} 2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M94 86 L146 86',
          stroke: '{{c:info}}',
          'stroke-width': 1.4,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 3',
          fill: 'none',
        },
        animation: '{{kf:flowDash}} 1.6s linear infinite',
      },
    ],
  },

  'migration-import-2': {
    keyframes: {
      rowShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.55; }',
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.28; }',
      arrowNudge: '0%,100% { transform: translateX(0px); } 50% { transform: translateX(2.2px); }',
      flowDash: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -24; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.6s infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.9s infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:arrowNudge}} 2s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.7s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M106 81 L151 81',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.4,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 3',
          fill: 'none',
        },
        animation: '{{kf:flowDash}} 1.6s linear infinite',
      },
    ],
  },

  'migration-import-3': {
    keyframes: {
      rowShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.55; }',
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.28; }',
      arrowNudge: '0%,100% { transform: translateX(0px); } 50% { transform: translateX(2.2px); }',
      flowDash: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -24; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.35s infinite' },
      { selector: 'ellipse:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.7s infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:arrowNudge}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.6s infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:rowShimmer}} 2.6s ease-in-out 0.9s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M86 81 L138 81',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.4,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 3',
          fill: 'none',
        },
        animation: '{{kf:flowDash}} 1.6s linear infinite',
      },
    ],
  },

  'reboot-schedule': {
    keyframes: {
      signalWave: '0%,100% { opacity: 0.95; transform: scaleY(1); } 50% { opacity: 0.42; transform: scaleY(0.75); }',
      refreshSpin: '0%,60% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
    },
    targets: [
      { selector: 'path:nth-of-type(4)', animation: '{{kf:signalWave}} 2.2s ease-in-out 0s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:signalWave}} 2.2s ease-in-out 0.25s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:signalWave}} 2.2s ease-in-out 0.5s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.15s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.3s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.45s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.6s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:signalWave}} 1.8s ease-in-out 0.75s infinite', transformOrigin: 'bottom center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(13)', animation: '{{kf:refreshSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '223.6px 82.2px', transformBox: 'view-box' },
      { selector: 'path:nth-of-type(14)', animation: '{{kf:refreshSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '223.6px 82.2px', transformBox: 'view-box' },
      { selector: 'path:nth-of-type(15)', animation: '{{kf:refreshSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '223.6px 82.2px', transformBox: 'view-box' },
    ],
  },

  'reboot-schedule-2': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
      refreshSpin: '0%,60% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:ledBlink}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.25s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.5s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.75s infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:refreshSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '223.6px 82.2px', transformBox: 'view-box' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:refreshSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '223.6px 82.2px', transformBox: 'view-box' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:refreshSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '223.6px 82.2px', transformBox: 'view-box' },
    ],
  },

  'add-linkage': {
    keyframes: {
      portPulse: '0%,100% { opacity: 1; } 50% { opacity: 0.35; }',
      badgePop: '0%,100% { transform: scale(1); } 50% { transform: scale(1.1); }',
      cardBreath: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-1.6px); }',
    },
    targets: [
      { selector: 'path:nth-of-type(2)', animation: '{{kf:cardBreath}} 4s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:cardBreath}} 4s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:cardBreath}} 4s ease-in-out 0.4s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:cardBreath}} 4s ease-in-out 0.4s infinite' },
      { selector: 'path:nth-of-type(12)', animation: '{{kf:portPulse}} 2.2s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(13)', animation: '{{kf:portPulse}} 2.2s ease-in-out 0.3s infinite' },
      { selector: 'path:nth-of-type(14)', animation: '{{kf:portPulse}} 2.2s ease-in-out 0.6s infinite' },
      { selector: 'path:nth-of-type(17)', animation: '{{kf:portPulse}} 2.2s ease-in-out 0.2s infinite' },
      { selector: 'path:nth-of-type(18)', animation: '{{kf:portPulse}} 2.2s ease-in-out 0.5s infinite' },
      { selector: 'path:nth-of-type(19)', animation: '{{kf:portPulse}} 2.2s ease-in-out 0.8s infinite' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:badgePop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(20)', animation: '{{kf:badgePop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'add-linkage-2': {
    keyframes: {
      nodeGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.6; }',
      rowShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.58; }',
      plusPop: '0%,100% { transform: scale(1); } 50% { transform: scale(1.09); }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:nodeGlow}} 2.6s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:nodeGlow}} 2.6s ease-in-out 0.4s infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:rowShimmer}} 2.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:rowShimmer}} 2.8s ease-in-out 0.35s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:rowShimmer}} 2.8s ease-in-out 0.7s infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:plusPop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:plusPop}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'introducing-smart-analytics': {
    keyframes: {
      bubbleFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
      barShimmer: '0%,100% { opacity: 1; transform: scaleX(1); } 50% { opacity: 0.58; transform: scaleX(0.93); }',
      sparkPulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.75; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:barShimmer}} 2.8s ease-in-out 0s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:barShimmer}} 2.8s ease-in-out 0.35s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:barShimmer}} 2.8s ease-in-out 0.7s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(1)', animation: '{{kf:bubbleFloat}} 4s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:bubbleFloat}} 4s ease-in-out 0s infinite' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:bubbleFloat}} 4s ease-in-out 0s infinite, {{kf:sparkPulse}} 2.4s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:bubbleFloat}} 4s ease-in-out 0s infinite, {{kf:sparkPulse}} 2.4s ease-in-out 0.2s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(12)', animation: '{{kf:sparkPulse}} 2.6s ease-in-out 0.4s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(15)', animation: '{{kf:sparkPulse}} 2.6s ease-in-out 0.8s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'guard-service-paused': {
    keyframes: {
      toggleGlow: '0%,100% { opacity: 0.95; } 50% { opacity: 0.62; }',
      knobBreathe: '0%,100% { transform: scale(1); } 50% { transform: scale(0.92); }',
      orbSoft: '0%,100% { opacity: 0.9; } 50% { opacity: 0.58; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:toggleGlow}} 3.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:knobBreathe}} 3.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:orbSoft}} 4s ease-in-out 0s infinite' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:orbSoft}} 4s ease-in-out 0.6s infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 245.5,
          cy: 67,
          r: 8.5,
          stroke: '{{c:accent}}',
          'stroke-width': 1,
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:toggleGlow}} 3.6s ease-in-out infinite',
      },
    ],
  },

  'open-omada-app': {
    keyframes: {
      bannerFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-1.8px); }',
      arcPulse: '0%,100% { opacity: 1; } 50% { opacity: 0.45; }',
      switchGlow: '0%,100% { opacity: 1; } 50% { opacity: 0.65; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(11)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite, {{kf:switchGlow}} 2.8s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:bannerFloat}} 4.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:arcPulse}} 2.4s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:arcPulse}} 2.4s ease-in-out 0.25s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:arcPulse}} 2.4s ease-in-out 0.5s infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:arcPulse}} 2.4s ease-in-out 0.75s infinite' },
    ],
  },

  'status-illustration': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.26; }',
      syncSpin: '0%,60% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:ledBlink}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.25s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.5s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.75s infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:syncSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '230px 103px', transformBox: 'view-box' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:syncSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '230px 103px', transformBox: 'view-box' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:syncSpin}} 4.2s cubic-bezier(0.22, 1, 0.36, 1) infinite', transformOrigin: '230px 103px', transformBox: 'view-box' },
    ],
  },

  'status-illustration-2': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.26; }',
      alertPulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.78; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(3)', animation: '{{kf:ledBlink}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:ledBlink}} 2.8s ease-in-out 0.4s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.25s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.5s infinite' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.75s infinite' },
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.2s infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.45s infinite' },
      { selector: 'rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.7s infinite' },
      { selector: 'rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.95s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
  },

  'no-data-2': {
    keyframes: {
      barPulse: '0%,100% { opacity: 1; transform: scaleX(1); } 50% { opacity: 0.7; transform: scaleX(0.95); }',
      pieBreathe: '0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.78; transform: scale(1.04); }',
      scanLine: '0%,100% { opacity: 0.15; transform: translateY(0px); } 50% { opacity: 0.65; transform: translateY(16px); }',
    },
    targets: [
      { selector: 'path:nth-of-type(12)', animation: '{{kf:barPulse}} 4.2s ease-in-out infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(13)', animation: '{{kf:barPulse}} 4.2s ease-in-out 0.6s infinite', transformOrigin: 'left center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(14)', animation: '{{kf:pieBreathe}} 4.6s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'path:nth-of-type(15)', animation: '{{kf:pieBreathe}} 4.6s ease-in-out 0.5s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M124 68 L178 75',
          stroke: '{{c:accent}}',
          'stroke-width': 1.1,
          'stroke-linecap': 'round',
          'stroke-dasharray': '3 3',
          fill: 'none',
        },
        animation: '{{kf:scanLine}} 4.8s ease-in-out infinite',
      },
    ],
  },

  // --- license (3 SVGs) ---
  'free-trial': {
    keyframes: {
      bowFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-1.8px); }',
      beadGlow: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.14); opacity: 0.78; }',
      ribbonShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.65; }',
      sparklePop: '0%,100% { opacity: 0.25; transform: scale(0.75); } 50% { opacity: 0.95; transform: scale(1.2); }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:bowFloat}} 3.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:bowFloat}} 3.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:bowFloat}} 3.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:bowFloat}} 3.6s ease-in-out infinite' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:beadGlow}} 2.6s ease-in-out 0.4s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:beadGlow}} 2.6s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:ribbonShimmer}} 3.2s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:ribbonShimmer}} 3.2s ease-in-out 0.5s infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 34, cy: 40, r: 2, fill: '{{c:pulse}}' },
        animation: '{{kf:sparklePop}} 2.8s ease-in-out 0s infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
      {
        tag: 'circle',
        attrs: { cx: 117, cy: 43, r: 2, fill: '{{c:lime}}' },
        animation: '{{kf:sparklePop}} 2.8s ease-in-out 0.9s infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
  },

  'omada-network-license': {
    keyframes: {
      ledBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
      arcWave: '0%,100% { opacity: 0.95; } 50% { opacity: 0.3; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:ledBlink}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0s infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.2s infinite' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.4s infinite' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:ledBlink}} 1.8s ease-in-out 0.6s infinite' },
      { selector: 'rect:nth-of-type(8)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.15s infinite' },
      { selector: 'rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.35s infinite' },
      { selector: 'rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.55s infinite' },
      { selector: 'rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out 0.75s infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:arcWave}} 2.4s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:arcWave}} 2.4s ease-in-out 0.25s infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:arcWave}} 2.4s ease-in-out 0.5s infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:arcWave}} 2.4s ease-in-out 0.75s infinite' },
    ],
  },

  'omada-surveillance-license': {
    keyframes: {
      irisFocus: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.16); opacity: 0.76; }',
      recBlink: '0%,100% { opacity: 1; } 50% { opacity: 0.25; }',
      ringOrbit: '0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
    },
    targets: [
      { selector: 'circle:nth-of-type(2)', animation: '{{kf:irisFocus}} 2.8s ease-in-out infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:recBlink}} 1.8s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:recBlink}} 1.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 74.1,
          cy: 73,
          r: 15.5,
          stroke: '{{c:pulse}}',
          'stroke-width': 1.1,
          'stroke-dasharray': '8 14',
          'stroke-linecap': 'round',
          fill: 'none',
        },
        animation: '{{kf:ringOrbit}} 6s linear infinite',
        transformOrigin: '74.1px 73px',
        transformBox: 'view-box',
      },
    ],
  },

  // --- open api image (2 SVGs) ---
  'account-level': {
    keyframes: {
      avatarPulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.08); opacity: 0.78; }',
      barShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.58; }',
      ringDash: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -20; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:avatarPulse}} 2.8s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:avatarPulse}} 2.8s ease-in-out 0.5s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:barShimmer}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:barShimmer}} 2.6s ease-in-out 0s infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 41,
          cy: 23.7,
          r: 7.4,
          stroke: '{{c:accent}}',
          'stroke-width': 0.9,
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:ringDash}} 3s linear infinite',
      },
    ],
  },

  'organization-level': {
    keyframes: {
      nodePulse: '0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.1); opacity: 0.76; }',
      barShimmer: '0%,100% { opacity: 1; } 50% { opacity: 0.58; }',
      treeFlow: '0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -16; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:nodePulse}} 2.4s ease-in-out 0s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:nodePulse}} 2.4s ease-in-out 0.35s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(6)', animation: '{{kf:nodePulse}} 2.4s ease-in-out 0.6s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(7)', animation: '{{kf:nodePulse}} 2.4s ease-in-out 0.85s infinite', transformOrigin: 'center', transformBox: 'fill-box' },
      { selector: 'rect:nth-of-type(1)', animation: '{{kf:barShimmer}} 2.6s ease-in-out 0.3s infinite' },
      { selector: 'rect:nth-of-type(2)', animation: '{{kf:barShimmer}} 2.6s ease-in-out 0s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M32 37.5 L32 24.8 L54.8 24.8 L54.8 37.5',
          stroke: '{{c:accent}}',
          'stroke-width': 0.9,
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:treeFlow}} 2s linear infinite',
      },
    ],
  },
};
