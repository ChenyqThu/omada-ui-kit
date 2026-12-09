import type { SvgMotionRecipe } from './svgMotionEngine';

/**
 * Tailored micro-motion recipes for all 36 `状态插图_300*160` SVG illustrations
 * in Light and Dark themes.
 */
export const STATUS_SVG_RECIPES: Record<string, SvgMotionRecipe> = {
  'download-failed': {
    keyframes: {
      arrowNudge: '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(2.2px); }',
      barStall: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:arrowNudge}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:barStall}} 2.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 207, cy: 119, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'new-version': {
    keyframes: {
      arrowRise: '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      barShimmer: '0%, 100% { opacity: 0.82; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:arrowRise}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:barShimmer}} 2.4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 205.333, cy: 120.333, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'install-failed': {
    keyframes: {
      arrowNudge: '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
      barStall: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:arrowNudge}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5)', animation: '{{kf:barStall}} 2.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 207, cy: 119, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'payment-failed': {
    keyframes: {
      chipGlow: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'circle:nth-of-type(2), circle:nth-of-type(3)', animation: '{{kf:chipGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path[fill="#EE385C"]', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 190.25, cy: 120.42, r: 13.5, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'change-license': {
    keyframes: {
      arcTop: '0%, 100% { transform: translate(0px, 0px); opacity: 0.82; } 50% { transform: translate(1.8px, -1.2px); opacity: 1; }',
      arcBottom: '0%, 100% { transform: translate(0px, 0px); opacity: 0.82; } 50% { transform: translate(-1.8px, 1.2px); opacity: 1; }',
      sealGlow: '0%, 100% { opacity: 0.86; transform: scale(1); } 50% { opacity: 1; transform: scale(1.03); }',
    },
    targets: [
      { selector: 'path:nth-of-type(5), path:nth-of-type(6)', animation: '{{kf:arcTop}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(7), path:nth-of-type(8)', animation: '{{kf:arcBottom}} 2.8s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:sealGlow}} 2.8s ease-in-out infinite' },
    ],
  },

  'change-license-failed': {
    keyframes: {
      barShimmer: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(1), rect:nth-of-type(2)', animation: '{{kf:barShimmer}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 195.333, cy: 129.333, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'install-controller': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.3; } 65% { opacity: 0.95; }',
      barShimmer: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      badgePulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(3)', animation: '{{kf:barShimmer}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(6), rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.5s infinite' },
      { selector: 'rect:nth-of-type(7), rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out -1s infinite' },
      { selector: 'rect:nth-of-type(8), rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.5s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:badgePulse}} 2.6s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 214.856, cy: 110.333, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.6s ease-out infinite',
      },
    ],
  },

  'add-controller': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.3; } 65% { opacity: 0.95; }',
      barShimmer: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(3)', animation: '{{kf:barShimmer}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(6), rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.5s infinite' },
      { selector: 'rect:nth-of-type(7), rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out -1s infinite' },
      { selector: 'rect:nth-of-type(8), rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.5s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 214.333, cy: 110.333, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'add-controller-2': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.3; } 65% { opacity: 0.95; }',
      barShimmer: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(3)', animation: '{{kf:barShimmer}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(6), rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.5s infinite' },
      { selector: 'rect:nth-of-type(7), rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out -1s infinite' },
      { selector: 'rect:nth-of-type(8), rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.5s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 214.333, cy: 110.333, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'add-controller-success': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.3; } 65% { opacity: 0.95; }',
      barShimmer: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(3)', animation: '{{kf:barShimmer}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(6), rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.5s infinite' },
      { selector: 'rect:nth-of-type(7), rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out -1s infinite' },
      { selector: 'rect:nth-of-type(8), rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.5s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 214.333, cy: 110.333, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'add-controller-failed': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.3; } 65% { opacity: 0.95; }',
      barShimmer: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(3)', animation: '{{kf:barShimmer}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(6), rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.5s infinite' },
      { selector: 'rect:nth-of-type(7), rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out -1s infinite' },
      { selector: 'rect:nth-of-type(8), rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.5s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 214.333, cy: 110.333, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'bind-success': {
    keyframes: {
      barGlow: '0%, 100% { opacity: 0.72; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(3), rect:nth-of-type(4)', animation: '{{kf:barGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 208, cy: 116, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'no-permission': {
    keyframes: {
      gearTurn: '0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      {
        selector: 'circle:nth-of-type(1), circle:nth-of-type(2), path:nth-of-type(3), path:nth-of-type(4)',
        transformBox: 'view-box',
        transformOrigin: '88px 49px',
        animation: '{{kf:gearTurn}} 14s linear infinite',
      },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 196.333, cy: 121.333, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'api-key': {
    keyframes: {
      gearTurn: '0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
      ledBlink: '0%, 100% { opacity: 1; } 50% { opacity: 0.35; }',
      keyGlow: '0%, 100% { opacity: 0.78; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); }',
    },
    targets: [
      {
        selector: 'circle[cx="88"], path[d="M72 49H104"], path[d="M88 65L88 33"]',
        transformBox: 'view-box',
        transformOrigin: '88px 49px',
        animation: '{{kf:gearTurn}} 14s linear infinite',
      },
      { selector: 'ellipse[cx="149.999"]', animation: '{{kf:keyGlow}} 2.8s ease-in-out infinite' },
      { selector: 'ellipse[rx="0.52876"]', animation: '{{kf:ledBlink}} 2.2s ease-in-out infinite' },
      { selector: 'rect[fill="#F476FF"]', animation: '{{kf:keyGlow}} 2.6s ease-in-out infinite' },
    ],
  },

  'email-success': {
    keyframes: {
      barGlow: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(3), rect:nth-of-type(4)', animation: '{{kf:barGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 197, cy: 121, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'add-hardware-failed': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.3; } 65% { opacity: 0.95; }',
      barShimmer: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(3)', animation: '{{kf:barShimmer}} 2.4s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(6), rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.5s infinite' },
      { selector: 'rect:nth-of-type(7), rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out -1s infinite' },
      { selector: 'rect:nth-of-type(8), rect:nth-of-type(12)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.5s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 215.09, cy: 104.33, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'map-unavailable': {
    keyframes: {
      pinBob: '0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      shadowPulse: '0%, 100% { transform: scale(1); opacity: 0.2; } 50% { transform: scale(0.88); opacity: 0.12; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(10), ellipse:nth-of-type(2)', animation: '{{kf:pinBob}} 2.8s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:shadowPulse}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 174.333, cy: 124.75, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'auth-account-rate-limit': {
    keyframes: {
      barGlow: '0%, 100% { opacity: 0.72; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(3), rect:nth-of-type(4)', animation: '{{kf:barGlow}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 207, cy: 117.75, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'auth-code-rate-limit': {
    keyframes: {
      otpPulse: '0%, 100% { opacity: 0.75; } 50% { opacity: 1; }',
      warnPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      warnRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:otpPulse}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:otpPulse}} 2.6s ease-in-out -0.6s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:otpPulse}} 2.6s ease-in-out -1.2s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:otpPulse}} 2.6s ease-in-out -1.8s infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:warnPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 234.534, cy: 107.42, r: 14, fill: 'none', stroke: '{{c:warn}}', 'stroke-width': 1.1 },
        animation: '{{kf:warnRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'reset-password-success': {
    keyframes: {
      fieldGlow: '0%, 100% { opacity: 0.75; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'path:nth-of-type(1)', animation: '{{kf:fieldGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:fieldGlow}} 2.8s ease-in-out -0.6s infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:fieldGlow}} 2.8s ease-in-out -1.2s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:fieldGlow}} 2.8s ease-in-out -1.8s infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 234.534, cy: 108.9, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'reset-password-expired': {
    keyframes: {
      handTick: '0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(10deg); }',
      warnPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      warnRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      {
        selector: 'path:nth-of-type(11)',
        transformBox: 'view-box',
        transformOrigin: '80.09px 58.41px',
        animation: '{{kf:handTick}} 3.2s ease-in-out infinite',
      },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:warnPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 223.8, cy: 109.84, r: 14, fill: 'none', stroke: '{{c:warn}}', 'stroke-width': 1.1 },
        animation: '{{kf:warnRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'feedback-failed': {
    keyframes: {
      docGlow: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), path:nth-of-type(4)', animation: '{{kf:docGlow}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 205.333, cy: 130.06, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'request-submitted': {
    keyframes: {
      docGlow: '0%, 100% { opacity: 0.8; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.07); }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), path:nth-of-type(4)', animation: '{{kf:docGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:checkPulse}} 2.6s ease-in-out infinite' },
    ],
  },

  'not-open': {
    keyframes: {
      knobNudge: '0%, 100% { transform: translateX(0px); } 50% { transform: translateX(1.6px); }',
      warnPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      warnRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:knobNudge}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(1)', animation: '{{kf:warnPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 234.534, cy: 104.11, r: 14, fill: 'none', stroke: '{{c:warn}}', 'stroke-width': 1.1 },
        animation: '{{kf:warnRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'require-2fa': {
    keyframes: {
      dotBreathe: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -0.6s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -1.2s infinite' },
      { selector: 'path[fill="#00A870"]', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 210.165, cy: 84.55, r: 14.5, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  'disable-2fa': {
    keyframes: {
      dotBreathe: '0%, 100% { opacity: 0.65; } 50% { opacity: 1; }',
      knobNudge: '0%, 100% { transform: translateX(0px); } 50% { transform: translateX(1.6px); }',
      avatarGlow: '0%, 100% { opacity: 0.85; } 50% { opacity: 1; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -0.6s infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:dotBreathe}} 2.6s ease-in-out -1.2s infinite' },
      { selector: 'circle:nth-of-type(1)', animation: '{{kf:knobNudge}} 2.8s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(4), ellipse:nth-of-type(5)', animation: '{{kf:avatarGlow}} 3s ease-in-out infinite' },
    ],
  },

  'eap-mesh-add-success': {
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

  license: {
    keyframes: {
      barGlow: '0%, 100% { opacity: 0.78; } 50% { opacity: 1; }',
      warnPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      warnRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(3), rect:nth-of-type(4)', animation: '{{kf:barGlow}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:warnPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 195, cy: 126, r: 14, fill: 'none', stroke: '{{c:warn}}', 'stroke-width': 1.1 },
        animation: '{{kf:warnRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'page-not-found-expired': {
    keyframes: {
      handTick: '0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(12deg); }',
      warnPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      warnRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      {
        selector: 'path:nth-of-type(3)',
        transformBox: 'view-box',
        transformOrigin: '205.29px 115.61px',
        animation: '{{kf:handTick}} 3.2s ease-in-out infinite',
      },
      { selector: 'path:nth-of-type(1)', animation: '{{kf:warnPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 206.333, cy: 39.33, r: 14, fill: 'none', stroke: '{{c:warn}}', 'stroke-width': 1.1 },
        animation: '{{kf:warnRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'insufficient-poe-power': {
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

  'app-version-too-low': {
    keyframes: {
      barGlow: '0%, 100% { opacity: 0.72; } 50% { opacity: 1; }',
      warnPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      warnRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(6)', animation: '{{kf:barGlow}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:warnPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 187.333, cy: 128.333, r: 14, fill: 'none', stroke: '{{c:warn}}', 'stroke-width': 1.1 },
        animation: '{{kf:warnRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'add-device': {
    keyframes: {
      ledBlink: '0%, 100% { opacity: 1; } 45% { opacity: 0.3; } 65% { opacity: 0.95; }',
      wavePulse: '0%, 100% { opacity: 0.45; } 50% { opacity: 1; }',
      badgePulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(4), rect:nth-of-type(8)', animation: '{{kf:ledBlink}} 2s ease-in-out infinite' },
      { selector: 'rect:nth-of-type(5), rect:nth-of-type(9)', animation: '{{kf:ledBlink}} 2s ease-in-out -0.5s infinite' },
      { selector: 'rect:nth-of-type(6), rect:nth-of-type(10)', animation: '{{kf:ledBlink}} 2s ease-in-out -1s infinite' },
      { selector: 'rect:nth-of-type(7), rect:nth-of-type(11)', animation: '{{kf:ledBlink}} 2s ease-in-out -1.5s infinite' },
      {
        selector: 'path[d^="M96.4982"], path[d^="M91.4961"], path[d^="M88.6487"], path[d^="M89.171"], path[d^="M92.4392"]',
        animation: '{{kf:wavePulse}} 2.4s ease-in-out infinite',
      },
      { selector: 'path[d^="M217.333"]', animation: '{{kf:badgePulse}} 2.6s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 217.333, cy: 104.33, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.6s ease-out infinite',
      },
    ],
  },

  'add-new-organization': {
    keyframes: {
      orgGlow: '0%, 100% { opacity: 0.8; } 50% { opacity: 1; }',
      badgePulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(2), rect:nth-of-type(7)', animation: '{{kf:orgGlow}} 2.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(4)', animation: '{{kf:badgePulse}} 2.6s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 205.333, cy: 129.33, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.6s ease-out infinite',
      },
    ],
  },

  'file-download-failed': {
    keyframes: {
      docPulse: '0%, 100% { opacity: 0.82; } 50% { opacity: 1; }',
      alertPulse: '0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); }',
      alertRing: '0%, 15% { transform: scale(1); opacity: 0; } 25% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:docPulse}} 2.4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:alertPulse}} 2.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 196.333, cy: 129.33, r: 14, fill: 'none', stroke: '{{c:danger}}', 'stroke-width': 1.1 },
        animation: '{{kf:alertRing}} 2.4s ease-out infinite',
      },
    ],
  },

  'file-download-success': {
    keyframes: {
      docPulse: '0%, 100% { opacity: 0.85; } 50% { opacity: 1; }',
      checkPulse: '0%, 100% { transform: scale(1); } 45% { transform: scale(1.06); }',
      halo: '0%, 20% { transform: scale(1); opacity: 0; } 30% { opacity: 0.65; } 85%, 100% { transform: scale(1.55); opacity: 0; }',
    },
    targets: [
      { selector: 'rect:nth-of-type(4)', animation: '{{kf:docPulse}} 2.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:checkPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: { cx: 196.333, cy: 129, r: 14, fill: 'none', stroke: '{{c:pulse}}', 'stroke-width': 1.1 },
        animation: '{{kf:halo}} 2.8s ease-out infinite',
      },
    ],
  },

  '300-160': {
    keyframes: {
      gearTurn: '0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }',
      keyGlow: '0%, 100% { opacity: 0.78; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); }',
    },
    targets: [
      {
        selector: 'circle:nth-of-type(1), circle:nth-of-type(2), path:nth-of-type(3), path:nth-of-type(4)',
        transformBox: 'view-box',
        transformOrigin: '88px 49px',
        animation: '{{kf:gearTurn}} 14s linear infinite',
      },
      { selector: 'ellipse:nth-of-type(1), rect:nth-of-type(7)', animation: '{{kf:keyGlow}} 2.8s ease-in-out infinite' },
    ],
  },
};
