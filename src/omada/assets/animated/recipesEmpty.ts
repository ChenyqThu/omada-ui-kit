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
 * Calm, subtle Omada-style empty-state vector micro-animations (`空状态_300*160`).
 */
export const EMPTY_SVG_RECIPES: Record<string, SvgMotionRecipe> = {
  'no-data': {
    keyframes: {
      barPulse: '0%,100% { opacity: 1; transform: scaleX(1); } 50% { opacity: 0.7; transform: scaleX(0.95); }',
      pieBreathe: '0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.78; transform: scale(1.04); }',
      scanLine: '0%,100% { opacity: 0.15; transform: translateY(0px); } 50% { opacity: 0.65; transform: translateY(16px); }',
    },
    targets: [
      {
        selector: 'path[fill="#05C178"]',
        animation: '{{kf:barPulse}} 4.2s ease-in-out infinite',
        transformOrigin: 'left center',
        transformBox: 'fill-box',
      },
      {
        selector: 'path[fill="#00A870"]',
        animation: '{{kf:barPulse}} 4.2s ease-in-out infinite',
        transformOrigin: 'left center',
        transformBox: 'fill-box',
      },
      {
        selector: 'path[fill="#B8EF00"]',
        animation: '{{kf:barPulse}} 4.2s ease-in-out 0.6s infinite',
        transformOrigin: 'left center',
        transformBox: 'fill-box',
      },
      {
        selector: 'path[stroke="#00A870"]',
        animation: '{{kf:pieBreathe}} 4.6s ease-in-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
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

  'no-search': {
    keyframes: {
      lensFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2.2px); }',
      shadowBreathe: '0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.78; transform: scale(0.95); }',
      reticleDash: '0% { stroke-dashoffset: 0; opacity: 0.45; } 50% { opacity: 0.9; } 100% { stroke-dashoffset: -28; opacity: 0.45; }',
    },
    targets: [
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:lensFloat}} 4.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:lensFloat}} 4.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(3)', animation: '{{kf:lensFloat}} 4.6s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(4)', animation: '{{kf:lensFloat}} 4.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(1)', animation: '{{kf:lensFloat}} 4.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(2)', animation: '{{kf:lensFloat}} 4.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(3)', animation: '{{kf:lensFloat}} 4.6s ease-in-out infinite' },
      {
        selector: 'ellipse:nth-of-type(5)',
        animation: '{{kf:shadowBreathe}} 4.6s ease-in-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M135 64.5 A22.5 9.2 0 1 1 179.5 64.5',
          stroke: '{{c:accent}}',
          'stroke-width': 1.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '4 4',
          fill: 'none',
        },
        animation: '{{kf:reticleDash}} 3.6s linear infinite, {{kf:lensFloat}} 4.6s ease-in-out infinite',
      },
    ],
  },

  'no-devices': {
    keyframes: {
      ledSoft: '0%,100% { opacity: 0.95; } 50% { opacity: 0.48; }',
      portPulse: '0%,100% { opacity: 0.92; } 50% { opacity: 0.35; }',
      wavePulse: '0% { opacity: 0; transform: scale(0.9); } 35% { opacity: 0.72; } 100% { opacity: 0; transform: scale(1.18); }',
    },
    targets: [
      { selector: 'path[fill="#00E195"]', animation: '{{kf:ledSoft}} 3.6s ease-in-out infinite' },
      { selector: 'path[fill="#A6EF00"]', animation: '{{kf:portPulse}} 2.8s ease-in-out infinite' },
      { selector: 'path[fill="#85BF00"]', animation: '{{kf:portPulse}} 2.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 88.8,
          cy: 84.5,
          r: 13,
          stroke: '{{c:pulse}}',
          'stroke-width': 1.1,
          'stroke-dasharray': '3 3',
          fill: 'none',
        },
        animation: '{{kf:wavePulse}} 3.8s ease-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
  },

  'no-aps': {
    keyframes: {
      arcBreathe: '0%,100% { opacity: 0.88; } 50% { opacity: 0.32; }',
      beaconRing: '0% { opacity: 0; transform: scale(0.86); } 40% { opacity: 0.7; } 100% { opacity: 0; transform: scale(1.15); }',
    },
    targets: [
      { selector: 'path:nth-of-type(6)', animation: '{{kf:arcBreathe}} 3.4s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:arcBreathe}} 3.4s ease-in-out 0.28s infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:arcBreathe}} 3.4s ease-in-out 0.56s infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:arcBreathe}} 3.4s ease-in-out 0.84s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M121 71 C116 76 116 83 121 88',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.3,
          'stroke-linecap': 'round',
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:beaconRing}} 3.4s ease-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
  },

  'no-switches': {
    keyframes: {
      stripGlow: '0%,100% { opacity: 0.95; } 50% { opacity: 0.52; }',
      portBlink: '0%,100% { opacity: 0.92; } 50% { opacity: 0.28; }',
      linkScan: '0% { stroke-dashoffset: 0; opacity: 0.25; } 50% { opacity: 0.8; } 100% { stroke-dashoffset: -20; opacity: 0.25; }',
    },
    targets: [
      { selector: 'path[fill="#00E195"]', animation: '{{kf:stripGlow}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:portBlink}} 2.6s ease-in-out 0s infinite' },
      { selector: 'path:nth-of-type(11)', animation: '{{kf:portBlink}} 2.6s ease-in-out 0.35s infinite' },
      { selector: 'path:nth-of-type(14)', animation: '{{kf:portBlink}} 2.6s ease-in-out 0.7s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M116 94 L142 98.3',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '3 3',
          fill: 'none',
        },
        animation: '{{kf:linkScan}} 3.2s linear infinite',
      },
    ],
  },

  'no-controllers': {
    keyframes: {
      cloudFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2px); }',
      ledSoft: '0%,100% { opacity: 0.95; } 50% { opacity: 0.45; }',
      portSoft: '0%,100% { opacity: 0.85; } 50% { opacity: 0.38; }',
    },
    targets: [
      { selector: 'path:nth-of-type(56)', animation: '{{kf:cloudFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(57)', animation: '{{kf:cloudFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(58)', animation: '{{kf:cloudFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(59)', animation: '{{kf:cloudFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(60)', animation: '{{kf:cloudFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(61)', animation: '{{kf:cloudFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path[fill="#00E195"]', animation: '{{kf:ledSoft}} 3.6s ease-in-out infinite' },
      { selector: 'ellipse[fill="#B8EF00"]', animation: '{{kf:ledSoft}} 2.4s ease-in-out infinite' },
      { selector: 'path[fill="#E57DFA"]', animation: '{{kf:portSoft}} 3.2s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M141 85 L141 96',
          stroke: '{{c:accent}}',
          'stroke-width': 1.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:ledSoft}} 3.2s ease-in-out infinite',
      },
    ],
  },

  'no-clients': {
    keyframes: {
      phoneFloat: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-1.8px); }',
      barBreathe: '0%,100% { opacity: 0.95; } 50% { opacity: 0.55; }',
      signalDash: '0% { stroke-dashoffset: 0; opacity: 0.35; } 50% { opacity: 0.85; } 100% { stroke-dashoffset: -18; opacity: 0.35; }',
    },
    targets: [
      { selector: 'path:nth-of-type(12)', animation: '{{kf:barBreathe}} 3.6s ease-in-out infinite' },
      { selector: 'path:nth-of-type(13)', animation: '{{kf:barBreathe}} 3.6s ease-in-out 0.6s infinite' },
      { selector: 'path:nth-of-type(14)', animation: '{{kf:phoneFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(16)', animation: '{{kf:phoneFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(17)', animation: '{{kf:phoneFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(18)', animation: '{{kf:phoneFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(19)', animation: '{{kf:phoneFloat}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(21)', animation: '{{kf:phoneFloat}} 4.8s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M172 78 C178 75 184 75 189 78',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.15,
          'stroke-linecap': 'round',
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:signalDash}} 3.4s linear infinite',
      },
    ],
  },

  'no-sites': {
    keyframes: {
      pinHover: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-2.4px); }',
      ripplePulse: '0%,100% { opacity: 0.25; transform: scale(1); } 50% { opacity: 0.08; transform: scale(1.22); }',
      ringExpand: '0% { opacity: 0.65; transform: scale(0.75); } 100% { opacity: 0; transform: scale(1.65); }',
    },
    targets: [
      { selector: 'path:nth-of-type(10)', animation: '{{kf:pinHover}} 4.4s ease-in-out infinite' },
      { selector: 'ellipse:nth-of-type(2)', animation: '{{kf:pinHover}} 4.4s ease-in-out infinite' },
      {
        selector: 'ellipse:nth-of-type(1)',
        animation: '{{kf:ripplePulse}} 4.4s ease-in-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 151,
          cy: 100.5,
          r: 10,
          stroke: '{{c:accent}}',
          'stroke-width': 1,
          'stroke-dasharray': '3 2.5',
          fill: 'none',
        },
        animation: '{{kf:ringExpand}} 4.4s ease-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
  },

  'no-sim-card': {
    keyframes: {
      chipBreathe: '0%,100% { opacity: 1; } 50% { opacity: 0.72; }',
      signalScan: '0% { stroke-dashoffset: 0; opacity: 0.3; } 50% { opacity: 0.85; } 100% { stroke-dashoffset: -22; opacity: 0.3; }',
    },
    targets: [
      { selector: 'path:nth-of-type(4)', animation: '{{kf:chipBreathe}} 4.4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(5)', animation: '{{kf:chipBreathe}} 4.4s ease-in-out 0.3s infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:chipBreathe}} 4.4s ease-in-out 0.6s infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M134 52 L168 56.2',
          stroke: '{{c:accent}}',
          'stroke-width': 1.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '3 3',
          fill: 'none',
        },
        animation: '{{kf:signalScan}} 3.6s linear infinite',
      },
    ],
  },

  'no-license': {
    keyframes: {
      barSoft: '0%,100% { opacity: 0.95; } 50% { opacity: 0.58; }',
      sealPulse: '0%,100% { opacity: 0.92; transform: scale(1); } 50% { opacity: 0.65; transform: scale(0.97); }',
      dashTrace: '0% { stroke-dashoffset: 0; opacity: 0.3; } 50% { opacity: 0.75; } 100% { stroke-dashoffset: -24; opacity: 0.3; }',
    },
    targets: [
      { selector: 'path:nth-of-type(6)', animation: '{{kf:barSoft}} 4.2s ease-in-out infinite' },
      {
        selector: 'path:nth-of-type(9)',
        animation: '{{kf:sealPulse}} 4.6s ease-in-out infinite',
        transformOrigin: 'center',
        transformBox: 'fill-box',
      },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M119.5 79.5 L142 82.5',
          stroke: '{{c:accent}}',
          'stroke-width': 1.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '3 3',
          fill: 'none',
        },
        animation: '{{kf:dashTrace}} 3.8s linear infinite',
      },
    ],
  },

  'no-usb': {
    keyframes: {
      portGlow: '0%,100% { opacity: 0.95; } 50% { opacity: 0.42; }',
      dongleNudge: '0%,100% { transform: translate(0px, 0px); } 50% { transform: translate(2.5px, -1.2px); }',
      usbPulse: '0%,100% { opacity: 0.55; } 50% { opacity: 1; }',
    },
    targets: [
      { selector: 'path:nth-of-type(5)', animation: '{{kf:portGlow}} 3.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:portGlow}} 3.2s ease-in-out 0.45s infinite' },
      { selector: 'path:nth-of-type(7)', animation: '{{kf:dongleNudge}} 4.4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(8)', animation: '{{kf:dongleNudge}} 4.4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(9)', animation: '{{kf:dongleNudge}} 4.4s ease-in-out infinite' },
      { selector: 'path:nth-of-type(10)', animation: '{{kf:usbPulse}} 4s ease-in-out infinite' },
    ],
  },

  'no-bridge': {
    keyframes: {
      towerBreathe: '0%,100% { opacity: 0.95; } 50% { opacity: 0.72; }',
      bridgeWave: '0% { stroke-dashoffset: 0; opacity: 0.25; } 50% { opacity: 0.85; } 100% { stroke-dashoffset: -24; opacity: 0.25; }',
    },
    targets: [
      { selector: 'path:nth-of-type(5)', animation: '{{kf:towerBreathe}} 3.6s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'path',
        attrs: {
          d: 'M133 44 C139 40 146 40 152 44',
          stroke: '{{c:pulse}}',
          'stroke-width': 1.2,
          'stroke-linecap': 'round',
          'stroke-dasharray': '2.5 2.5',
          fill: 'none',
        },
        animation: '{{kf:bridgeWave}} 3.4s linear infinite',
      },
      {
        tag: 'path',
        attrs: {
          d: 'M136 48 C140 45.5 145 45.5 149 48',
          stroke: '{{c:accent}}',
          'stroke-width': 1.1,
          'stroke-linecap': 'round',
          'stroke-dasharray': '2 2.5',
          fill: 'none',
        },
        animation: '{{kf:bridgeWave}} 3.4s linear 0.4s infinite',
      },
    ],
  },

  'no-gateway-fusion': {
    keyframes: {
      unitHover: '0%,100% { transform: translateY(0px); } 50% { transform: translateY(-1.8px); }',
      ledSoft: '0%,100% { opacity: 0.95; } 50% { opacity: 0.45; }',
      portSoft: '0%,100% { opacity: 0.85; } 50% { opacity: 0.35; }',
    },
    targets: [
      { selector: 'path:nth-of-type(56)', animation: '{{kf:unitHover}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(57)', animation: '{{kf:unitHover}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(58)', animation: '{{kf:unitHover}} 4.8s ease-in-out infinite' },
      { selector: 'path:nth-of-type(59)', animation: '{{kf:unitHover}} 4.8s ease-in-out infinite' },
      { selector: 'path[fill="#00E195"]', animation: '{{kf:ledSoft}} 3.6s ease-in-out infinite' },
      { selector: 'ellipse[fill="#B8EF00"]', animation: '{{kf:ledSoft}} 2.6s ease-in-out infinite' },
      { selector: 'path[fill="#E57DFA"]', animation: '{{kf:portSoft}} 3.2s ease-in-out infinite' },
    ],
  },

  account: {
    keyframes: {
      tieBreathe: '0%,100% { opacity: 1; } 50% { opacity: 0.76; }',
      haloSpin: '0% { stroke-dashoffset: 0; opacity: 0.35; } 50% { opacity: 0.72; } 100% { stroke-dashoffset: -30; opacity: 0.35; }',
      shadowSoft: '0%,100% { opacity: 1; } 50% { opacity: 0.82; }',
    },
    targets: [
      { selector: 'path:nth-of-type(5)', animation: '{{kf:tieBreathe}} 4.2s ease-in-out infinite' },
      { selector: 'path:nth-of-type(6)', animation: '{{kf:tieBreathe}} 4.2s ease-in-out 0.3s infinite' },
      { selector: 'ellipse:nth-of-type(1)', animation: '{{kf:shadowSoft}} 4.6s ease-in-out infinite' },
    ],
    overlays: [
      {
        tag: 'circle',
        attrs: {
          cx: 149,
          cy: 56,
          r: 36,
          stroke: '{{c:accent}}',
          'stroke-width': 0.9,
          'stroke-dasharray': '4 5',
          fill: 'none',
        },
        animation: '{{kf:haloSpin}} 6s linear infinite',
      },
    ],
  },
};
