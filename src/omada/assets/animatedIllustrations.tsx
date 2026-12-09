import React, { useId } from 'react';
import { OMADA_ILLUSTRATIONS, type OmadaIllustrationName } from './assetsManifest';
import { EMPTY_SVG_RECIPES } from './animated/recipesEmpty';
import { FEATURE_SETTINGS_SVG_RECIPES } from './animated/recipesFeatureSettings';
import { GENERAL_LICENSE_SVG_RECIPES } from './animated/recipesGeneralLicense';
import { STATUS_SVG_RECIPES } from './animated/recipesStatus';
import { TOOLS_64_WLAN_SVG_RECIPES } from './animated/recipesTools64Wlan';
import {
  SvgMotionIllustration,
  hasRawIllustrationSvg,
  type SvgMotionRecipe,
} from './animated/svgMotionEngine';

const FLAGSHIP_ANIMATED_SLUGS = new Set<string>([
  'speed-test',
  'deep-packet-inspection',
  'intellirecover-64',
]);

const CURATED_SVG_RECIPES: Record<string, SvgMotionRecipe> = {
  ...TOOLS_64_WLAN_SVG_RECIPES,
  ...STATUS_SVG_RECIPES,
  ...EMPTY_SVG_RECIPES,
  ...FEATURE_SETTINGS_SVG_RECIPES,
  ...GENERAL_LICENSE_SVG_RECIPES,
};

/**
 * All SVG slugs in `OMADA_ILLUSTRATIONS` with built-in Light/Dark semantic vector micro-animations
 * (`<SIllustration animated />`). Raster PNG entries are intentionally excluded.
 */
export const OMADA_ANIMATED_ILLUSTRATIONS: readonly string[] = Array.from(
  new Set(
    OMADA_ILLUSTRATIONS.filter(
      (entry) =>
        entry.format === 'svg' &&
        (FLAGSHIP_ANIMATED_SLUGS.has(entry.name) || hasRawIllustrationSvg(entry.name)),
    ).map((entry) => entry.name),
  ),
);

export type OmadaAnimatedIllustrationName = OmadaIllustrationName;

const ANIMATED_SET = new Set<string>(OMADA_ANIMATED_ILLUSTRATIONS);

/**
 * Checks whether an illustration slug supports `<SIllustration animated />` vector micro-animations.
 */
export function hasAnimatedOmadaIllustration(name: string): name is OmadaAnimatedIllustrationName {
  return ANIMATED_SET.has(name);
}

export interface AnimatedOmadaIllustrationProps {
  name: OmadaAnimatedIllustrationName;
  targetTheme: 'light' | 'dark';
  motionActive: boolean;
  width?: number | string;
  height?: number | string;
  intrinsicWidth: number;
  intrinsicHeight: number;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}

interface SubIllustrationProps {
  uid: string;
  isDark: boolean;
  motionActive: boolean;
  svgProps: React.SVGProps<SVGSVGElement>;
}

const SpeedTestAnimatedSvg: React.FC<SubIllustrationProps> = ({
  uid,
  isDark,
  motionActive,
  svgProps,
}) => {
  const p = `ost-${uid}`;
  const c = isDark
    ? {
        spacer: '#2D3633',
        panelFill: '#242424',
        panelStroke: '#999999',
        panelLineCap: 'square' as const,
        dividerStroke: 'white',
        dividerOpacity: 0.5,
        ledStroke: 'white',
        ledStrokeOpacity: 0.64,
        laptopOuterFill: '#242424',
        laptopInnerFill: '#2D3633',
        laptopInnerStroke: 'white',
        laptopInnerStrokeOpacity: 0.5,
        laptopBarFill: '#454C4A',
        laptopBaseFill: '#242424',
        dot1: '#FF4D62',
        dot2: '#CCA200',
        dot3: '#008055',
        busStroke: '#00A870',
        pulseStroke: '#2EFFB2',
        nodeFill: '#85BF00',
        outerNodeStroke: '#0A5A5A',
        innerNodeStroke: 'white',
        arrowStroke: '#00A870',
        rippleStroke: '#00E195',
      }
    : {
        spacer: '#CADDD6',
        panelFill: 'white',
        panelStroke: '#0A5A5A',
        panelLineCap: undefined,
        dividerStroke: '#999999',
        dividerOpacity: undefined,
        ledStroke: '#636363',
        ledStrokeOpacity: undefined,
        laptopOuterFill: '#E3F1EC',
        laptopInnerFill: 'white',
        laptopInnerStroke: '#636363',
        laptopInnerStrokeOpacity: undefined,
        laptopBarFill: '#EBEEEC',
        laptopBaseFill: undefined,
        dot1: '#EE385C',
        dot2: '#FFCB00',
        dot3: '#00A870',
        busStroke: '#05C178',
        pulseStroke: '#00FFAA',
        nodeFill: '#A6EF00',
        outerNodeStroke: '#0A5A5A',
        innerNodeStroke: '#0A5A5A',
        arrowStroke: '#05C178',
        rippleStroke: '#00E195',
      };

  const css = `
    .${p}-led { animation: ${p}-led-blink 1.9s ease-in-out infinite; }
    .${p}-bar { animation: ${p}-bar-breathe 2.4s ease-in-out infinite; }
    .${p}-flow {
      fill: none;
      stroke: ${c.pulseStroke};
      stroke-width: 2.1;
      stroke-linecap: round;
      stroke-dasharray: 18 102;
      animation: ${p}-bus-flow 3.2s linear infinite;
    }
    .${p}-flow-r { animation-delay: 0.16s; }
    .${p}-halo-out { animation: ${p}-halo-outer 3.2s ease-out infinite; }
    .${p}-halo-out-r { animation: ${p}-halo-outer 3.2s ease-out 0.16s infinite; }
    .${p}-halo-mid { animation: ${p}-halo-center 3.2s ease-out infinite; }
    .${p}-ripple { animation: ${p}-speed-ripple 3.2s ease-out infinite; }
    .${p}-arr-up { animation: ${p}-nudge-up 3.2s ease-in-out infinite; }
    .${p}-arr-left { animation: ${p}-nudge-left 3.2s ease-in-out infinite; }
    .${p}-arr-right { animation: ${p}-nudge-right 3.2s ease-in-out infinite; }
    @keyframes ${p}-led-blink { 0%, 100% { opacity: 1; } 42% { opacity: 0.25; } 60% { opacity: 0.95; } }
    @keyframes ${p}-bar-breathe { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
    @keyframes ${p}-bus-flow { 0% { stroke-dashoffset: 18; opacity: 0; } 6% { opacity: 1; } 64% { opacity: 1; } 74%, 100% { stroke-dashoffset: -102; opacity: 0; } }
    @keyframes ${p}-halo-outer { 0%, 10% { transform: scale(1); opacity: 0; } 14% { transform: scale(1.05); opacity: 0.72; } 40%, 100% { transform: scale(2.15); opacity: 0; } }
    @keyframes ${p}-halo-center { 0%, 44% { transform: scale(1); opacity: 0; } 49% { transform: scale(1.05); opacity: 0.78; } 76%, 100% { transform: scale(2.25); opacity: 0; } }
    @keyframes ${p}-speed-ripple { 0%, 60% { transform: scale(1); opacity: 0; } 65% { transform: scale(1.1); opacity: 0.7; } 96%, 100% { transform: scale(3.5); opacity: 0; } }
    @keyframes ${p}-nudge-up { 0%, 60%, 96%, 100% { transform: translateY(0px); } 74% { transform: translateY(-2.3px); } }
    @keyframes ${p}-nudge-left { 0%, 60%, 96%, 100% { transform: translateX(0px); } 74% { transform: translateX(-2.3px); } }
    @keyframes ${p}-nudge-right { 0%, 60%, 96%, 100% { transform: translateX(0px); } 74% { transform: translateX(2.3px); } }
    @media (prefers-reduced-motion: reduce) { svg * { animation: none !important; } }
  `;

  return (
    <svg viewBox="0 0 244 160" fill="none" xmlns="http://www.w3.org/2000/svg" {...svgProps}>
      {motionActive && <style>{css}</style>}

      {/* Left dual-unit server stack */}
      <rect x="29" y="36.4548" width="66" height="2.64062" fill={c.spacer} />
      <rect x="28" y="39.6079" width="68.0851" height="14.392" fill={c.panelFill} strokeWidth="1.2" strokeLinecap={c.panelLineCap} stroke={c.panelStroke} />
      <path d="M28.6016 49.5642H95.4844" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <path d="M28.6016 50.6814H95.4844" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <rect x="28" y="21.447" width="68.0851" height="14.392" fill={c.panelFill} strokeWidth="1.2" strokeLinecap={c.panelLineCap} stroke={c.panelStroke} />
      <path d="M28.5977 31.408H95.4883" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <path d="M28.5977 32.5173H95.4883" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <rect x="35.1992" y="25.8767" width="11.0707" height="1.10707" fill="#00E195" className={`${p}-bar`} />
      <rect x="78.3711" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '0s' }} />
      <rect x="81.6953" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.55s' }} />
      <rect x="85.0156" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-1.15s' }} />
      <rect x="88.3359" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.3s' }} />
      <rect x="78.3723" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.85s' }} />
      <rect x="81.6935" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-1.45s' }} />
      <rect x="85.0146" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.2s' }} />
      <rect x="88.3358" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-1.0s' }} />

      {/* Right dual-unit server stack */}
      <rect x="149.957" y="36.4548" width="66" height="2.64062" fill={c.spacer} />
      <rect x="148.957" y="39.6079" width="68.0851" height="14.392" fill={c.panelFill} strokeWidth="1.2" strokeLinecap={c.panelLineCap} stroke={c.panelStroke} />
      <path d="M149.559 49.5642H216.441" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <path d="M149.559 50.6814H216.441" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <rect x="148.957" y="21.447" width="68.0851" height="14.392" fill={c.panelFill} strokeWidth="1.2" strokeLinecap={c.panelLineCap} stroke={c.panelStroke} />
      <path d="M149.555 31.408H216.445" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <path d="M149.555 32.5173H216.445" strokeWidth="0.6" stroke={c.dividerStroke} strokeOpacity={c.dividerOpacity} />
      <rect x="156.156" y="25.8767" width="11.0707" height="1.10707" fill="#00E195" className={`${p}-bar`} style={{ animationDelay: '-1.2s' }} />
      <rect x="199.328" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.4s' }} />
      <rect x="202.652" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-1.3s' }} />
      <rect x="205.973" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.75s' }} />
      <rect x="209.293" y="27.5408" width="2.21415" height="2.21415" fill="#00E195" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-1.65s' }} />
      <rect x="199.329" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.15s' }} />
      <rect x="202.651" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.95s' }} />
      <rect x="205.972" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-1.55s' }} />
      <rect x="209.293" y="45.6982" width="2.21415" height="2.21415" fill="#B7EE00" strokeWidth="0.247008" strokeLinecap="square" stroke={c.ledStroke} strokeOpacity={c.ledStrokeOpacity} className={`${p}-led`} style={{ animationDelay: '-0.65s' }} />

      {/* Base T-bus + symmetric converging throughput pulses */}
      <path d="M61 54.5V70.5H183.172V54.5" strokeWidth="1.2" stroke={c.busStroke} />
      <path d="M122 70.5V89.5" strokeWidth="1.2" stroke={c.busStroke} />
      {motionActive && (
        <>
          <path d="M61 54.5V70.5H122V89.5" pathLength={100} className={`${p}-flow`} />
          <path d="M183.172 54.5V70.5H122V89.5" pathLength={100} className={`${p}-flow ${p}-flow-r`} />
          <g transform="translate(61, 70)">
            <circle cx="0" cy="0" r="3.5" fill="none" stroke={c.rippleStroke} strokeWidth="1" className={`${p}-halo-out`} />
          </g>
          <g transform="translate(183, 70)">
            <circle cx="0" cy="0" r="3.5" fill="none" stroke={c.rippleStroke} strokeWidth="1" className={`${p}-halo-out-r`} />
          </g>
          <g transform="translate(122, 70)">
            <circle cx="0" cy="0" r="3.5" fill="none" stroke={c.rippleStroke} strokeWidth="1.05" className={`${p}-halo-mid`} />
          </g>
        </>
      )}
      <circle cx="61" cy="70" r="3.5" fill={c.nodeFill} stroke={c.outerNodeStroke} />
      <circle cx="183" cy="70" r="3.5" fill={c.nodeFill} stroke={c.outerNodeStroke} />
      <circle cx="122" cy="70" r="3.5" fill={c.nodeFill} stroke={c.outerNodeStroke} />

      {/* Laptop + 3-way throughput arrows & ripple */}
      <rect x="85.7823" y="90" width="73.1493" height="49.9393" fill={c.laptopOuterFill} strokeWidth="1.2" strokeLinecap="square" stroke={c.panelStroke} />
      <rect x="89.2963" y="94.2153" width="66.1157" height="45.719" fill={c.laptopInnerFill} strokeWidth="0.6" strokeLinecap="square" stroke={c.laptopInnerStroke} strokeOpacity={c.laptopInnerStrokeOpacity} />
      <rect x="93" y="103" width="59" height="7" fill={c.laptopBarFill} />
      <rect x="79.4492" y="139.94" width="85.1064" height="3.51685" fill={c.laptopBaseFill} strokeWidth="1.2" strokeLinecap="square" stroke={c.panelStroke} />
      <ellipse cx="93.5155" cy="98.4414" rx="1.40672" ry="1.40674" fill={c.dot1} />
      <ellipse cx="97.7375" cy="98.4414" rx="1.40672" ry="1.40674" fill={c.dot2} />
      <ellipse cx="101.956" cy="98.4414" rx="1.40672" ry="1.40674" fill={c.dot3} />

      {motionActive && (
        <g transform="translate(122, 129)">
          <circle cx="0" cy="0" r="3.5" fill="none" stroke={c.rippleStroke} strokeWidth="1.1" className={`${p}-ripple`} />
        </g>
      )}
      <g className={`${p}-arr-up`}>
        <path d="M121.999 125V114" stroke={c.arrowStroke} />
        <path d="M118.07 118.714L121.999 114L125.927 118.714" stroke={c.arrowStroke} />
      </g>
      <g className={`${p}-arr-left`}>
        <path d="M118 129.001L107 129.001" stroke={c.arrowStroke} />
        <path d="M111.714 132.93L107 129.001L111.714 125.073" stroke={c.arrowStroke} />
      </g>
      <g className={`${p}-arr-right`}>
        <path d="M126 129.001L137 129.001" stroke={c.arrowStroke} />
        <path d="M132.286 132.93L137 129.001L132.286 125.073" stroke={c.arrowStroke} />
      </g>
      <circle cx="122" cy="129" r="3.5" fill={c.nodeFill} stroke={c.innerNodeStroke} />
    </svg>
  );
};

const DpiAnimatedSvg: React.FC<SubIllustrationProps> = ({
  uid,
  isDark,
  motionActive,
  svgProps,
}) => {
  const p = `odpi-${uid}`;
  const clipId = `${p}-wave-clip`;
  const c = isDark
    ? {
        dashStroke: 'white',
        dashOpacity: 0.5,
        surfaceFill: '#2D3633',
        cardBg: '#242424',
        mainStroke: '#999999',
        subStroke: 'white',
        subStrokeOpacity: 0.64,
        subStrokeOpacity50: 0.5,
        globeFill: '#85BF00',
        globeLines: 'white',
        globeLinesOpacity: 0.8,
        rjInnerFill: '#495450',
        rjPinsFill: '#5C736A',
        labelFill: '#999999',
        mutedBar: '#586963',
        docBar: '#586963',
        trendStroke: '#242424',
        lensFill: 'white',
        lensOpacity: 0.4,
        checkStroke: '#999999',
        pulseStroke: '#2EFFB2',
      }
    : {
        dashStroke: '#999999',
        dashOpacity: undefined,
        surfaceFill: '#E3F1EC',
        cardBg: 'white',
        mainStroke: '#0A5A5A',
        subStroke: '#636363',
        subStrokeOpacity: undefined,
        subStrokeOpacity50: undefined,
        globeFill: '#A6EF00',
        globeLines: '#2B2B2B',
        globeLinesOpacity: undefined,
        rjInnerFill: '#9BBEBE',
        rjPinsFill: '#759797',
        labelFill: '#0A5A5A',
        mutedBar: '#B7DED0',
        docBar: '#CADED7',
        trendStroke: 'white',
        lensFill: 'white',
        lensOpacity: 0.71,
        checkStroke: '#0A5A5A',
        pulseStroke: '#00E195',
      };

  const css = `
    .${p}-pkt-in { fill: none; stroke: ${c.pulseStroke}; stroke-width: 1.75; stroke-linecap: round; stroke-dasharray: 12 118; animation: ${p}-in-flow 4.0s linear infinite; }
    .${p}-pkt-in-wan { animation-delay: 0.14s; }
    .${p}-pkt-out { fill: none; stroke: ${c.pulseStroke}; stroke-width: 1.75; stroke-linecap: round; stroke-dasharray: 12 118; animation: ${p}-out-flow 4.0s linear infinite; }
    .${p}-pkt-out-mid { fill: none; stroke: ${c.pulseStroke}; stroke-width: 1.75; stroke-linecap: round; stroke-dasharray: 22 118; animation: ${p}-out-flow 4.0s linear 0.08s infinite; }
    .${p}-pkt-out-bot { animation-delay: 0.14s; }
    .${p}-ring { animation: ${p}-engine-ring 4.0s ease-out infinite; }
    .${p}-arr-up { animation: ${p}-duplex-up 2.0s ease-in-out infinite; }
    .${p}-arr-dn { animation: ${p}-duplex-dn 2.0s ease-in-out infinite; }
    .${p}-wave { animation: ${p}-wave-pulse 2.6s ease-in-out infinite; }
    .${p}-trend { animation: ${p}-trend-float 2.0s ease-in-out infinite; }
    .${p}-bar1 { animation: ${p}-bar-grow 2.6s ease-in-out infinite; }
    .${p}-bar2 { animation: ${p}-bar-grow 2.6s ease-in-out -0.85s infinite; }
    .${p}-bar3 { animation: ${p}-bar-grow 2.6s ease-in-out -1.7s infinite; }
    .${p}-mag { animation: ${p}-mag-scan 4.0s ease-in-out infinite; }
    .${p}-chk { stroke-dasharray: 10; animation: ${p}-check-confirm 4.0s ease-in-out infinite; }
    .${p}-badge { animation: ${p}-badge-pulse 4.0s ease-in-out infinite; }
    @keyframes ${p}-in-flow { 0% { stroke-dashoffset: 12; opacity: 0; } 6% { opacity: 1; } 40% { opacity: 1; } 46%, 100% { stroke-dashoffset: -108; opacity: 0; } }
    @keyframes ${p}-out-flow { 0%, 45% { stroke-dashoffset: 16; opacity: 0; } 50% { opacity: 1; } 86% { opacity: 1; } 94%, 100% { stroke-dashoffset: -108; opacity: 0; } }
    @keyframes ${p}-engine-ring { 0%, 40% { transform: scale(1); opacity: 0; } 47% { transform: scale(1.03); opacity: 0.55; } 68%, 100% { transform: scale(1.24); opacity: 0; } }
    @keyframes ${p}-duplex-up { 0%, 100% { transform: translateY(1.5px); } 50% { transform: translateY(-1.5px); } }
    @keyframes ${p}-duplex-dn { 0%, 100% { transform: translateY(-1.5px); } 50% { transform: translateY(1.5px); } }
    @keyframes ${p}-wave-pulse { 0%, 100% { transform: scale(1, 0.88); } 50% { transform: scale(1, 1.06); } }
    @keyframes ${p}-trend-float { 0%, 100% { transform: translateY(0.8px); } 50% { transform: translateY(-1.2px); } }
    @keyframes ${p}-bar-grow { 0%, 100% { transform: scale(1, 0.8); } 50% { transform: scale(1, 1.05); } }
    @keyframes ${p}-mag-scan { 0%, 100% { transform: translate(0px, 0px); } 38% { transform: translate(-10.5px, -1.2px); } 72% { transform: translate(1.6px, 0.5px); } }
    @keyframes ${p}-check-confirm { 0%, 72% { stroke-dashoffset: 0; opacity: 0.9; } 76% { stroke-dashoffset: 10; opacity: 1; } 88%, 100% { stroke-dashoffset: 0; opacity: 1; } }
    @keyframes ${p}-badge-pulse { 0%, 72%, 100% { opacity: 0.9; } 84% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { svg * { animation: none !important; } }
  `;

  return (
    <svg viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg" {...svgProps}>
      {motionActive && <style>{css}</style>}
      <defs>
        <clipPath id={clipId}>
          <rect x="117.053" y="15.6099" width="22.7471" height="17.8225" />
        </clipPath>
      </defs>

      {/* Static 5 gray dashed routing tracks */}
      <path d="M52.8682 52.5496V51.1656M33.6682 30.4061H34.8682M52.8682 48.3977V45.6297M52.8682 42.8618V40.0939M52.8682 37.3259V34.558M52.8682 31.7901L52.8682 30.4061H51.6682M49.2682 30.4061H46.8682M44.4682 30.4061H42.0682M39.6682 30.4061H37.2682" strokeWidth="0.817125" strokeLinecap="square" stroke={c.dashStroke} strokeOpacity={c.dashOpacity} />
      <path d="M52.8682 54.1494V55.5186M33.6682 81.5333H34.8682M52.8682 58.257V60.9954M52.8682 63.7338V66.4722M52.8682 69.2106V71.9489M52.8682 74.6873L52.8682 77.4257M52.8682 80.1641V81.5333H51.6682M49.2682 81.5333H46.8682M44.4682 81.5333H42.0682M39.6682 81.5333H37.2682" strokeWidth="0.817125" strokeLinecap="square" stroke={c.dashStroke} strokeOpacity={c.dashOpacity} />
      <path d="M96.4268 52.521V53.9543M115.627 86.921H114.427M96.4268 56.821V59.6877M96.4268 62.5543V65.421M96.4268 68.2877V71.1543M96.4268 74.021V76.8877M96.4268 79.7543V82.621M96.4268 85.4877V86.921H97.6268M100.027 86.921H102.427M104.827 86.921H107.227M109.627 86.921H112.027" strokeWidth="0.817125" strokeLinecap="square" stroke={c.dashStroke} strokeOpacity={c.dashOpacity} />
      <path d="M96.4268 52.521V51.121M115.627 24.521H114.427M96.4268 48.321V45.521M96.4268 42.721V39.921M96.4268 37.121V34.321M96.4268 31.521V28.721M96.4268 25.921V24.521H97.6268M100.027 24.521H102.427M104.827 24.521H107.227M109.627 24.521H112.027" strokeWidth="0.817125" strokeLinecap="square" stroke={c.dashStroke} strokeOpacity={c.dashOpacity} />
      <path d="M52.8682 53.3496H54.1756M115.627 53.3496H114.319M56.7906 53.3496H59.4055M62.0205 53.3496H64.6354M67.2503 53.3496H69.8653M72.4802 53.3496H75.0952M77.7101 53.3496H80.325M82.94 53.3496H85.5549M88.1699 53.3496H90.7848M93.3997 53.3496H96.0147M98.6296 53.3496H101.245M103.86 53.3496H106.474M109.089 53.3496H111.704" strokeWidth="0.817125" strokeLinecap="square" stroke={c.dashStroke} strokeOpacity={c.dashOpacity} />

      {/* Causal 2-beat packet streams */}
      {motionActive && (
        <>
          <path d="M33.67 30.41H52.87V53.35H60.47" pathLength={100} className={`${p}-pkt-in`} />
          <path d="M33.67 81.53H52.87V53.35H60.47" pathLength={100} className={`${p}-pkt-in ${p}-pkt-in-wan`} />
          <path d="M89.27 53.35H96.43V24.52H115.63" pathLength={100} className={`${p}-pkt-out`} />
          <path d="M89.27 53.35H115.63" pathLength={100} className={`${p}-pkt-out-mid`} />
          <path d="M89.27 53.35H96.43V86.92H115.63" pathLength={100} className={`${p}-pkt-out ${p}-pkt-out-bot`} />
        </>
      )}

      {/* Internet Globe */}
      <circle cx="25.6681" cy="81.7916" r="14.4" fill={c.surfaceFill} strokeWidth="1.2" strokeLinecap="square" stroke={c.mainStroke} />
      <circle cx="25.6642" cy="81.5802" r="8.6427" fill={c.globeFill} />
      <path d="M25.668 72.8286C30.6179 72.8288 34.6309 76.8416 34.6309 81.7915C34.6305 86.7411 30.6177 90.7542 25.668 90.7544C20.7182 90.7544 16.7054 86.7412 16.7051 81.7915C16.7051 76.8415 20.718 72.8286 25.668 72.8286ZM22.8662 82.145C22.8995 84.346 23.2416 86.3163 23.7686 87.7466C24.0465 88.5011 24.3694 89.0862 24.709 89.4761C25.0493 89.8667 25.3744 90.0268 25.668 90.0269C25.9615 90.0269 26.2866 89.8667 26.627 89.4761C26.9665 89.0862 27.2894 88.501 27.5674 87.7466C28.0943 86.3163 28.4364 84.346 28.4697 82.145H22.8662ZM17.4404 82.145C17.6035 85.9974 20.4121 89.1636 24.0967 89.8755C23.7061 89.4012 23.3667 88.7569 23.0869 87.9976C22.5244 86.4707 22.1729 84.4119 22.1396 82.145H17.4404ZM29.1973 82.145C29.1639 84.4119 28.8115 86.4707 28.249 87.9976C27.9692 88.757 27.6299 89.4012 27.2393 89.8755C30.9236 89.1635 33.7315 85.9973 33.8945 82.145H29.1973ZM27.2383 73.7056C27.6294 74.1798 27.9689 74.8244 28.249 75.5845C28.8099 77.107 29.1622 79.1591 29.1973 81.4185H33.8936C33.7222 77.5743 30.9171 74.4161 27.2383 73.7056ZM24.0986 73.7056C20.419 74.4156 17.6128 77.5739 17.4414 81.4185H22.1396C22.1746 79.1591 22.526 77.107 23.0869 75.5845C23.3671 74.8242 23.7073 74.1799 24.0986 73.7056ZM25.668 73.5552C25.3745 73.5553 25.0492 73.7155 24.709 74.106C24.3694 74.4958 24.0466 75.0819 23.7686 75.8364C23.2432 77.2624 22.9012 79.2255 22.8662 81.4185H28.4697C28.4347 79.2254 28.0927 77.2624 27.5674 75.8364C27.2894 75.0819 26.9666 74.4958 26.627 74.106C26.2868 73.7156 25.9614 73.5552 25.668 73.5552Z" fill={c.globeLines} fillOpacity={c.globeLinesOpacity} />

      {/* Central DPI Full-Duplex Engine */}
      {motionActive && (
        <g transform="translate(74.8678, 51.721)">
          <circle cx="0" cy="0" r="14.4" fill="none" stroke={c.pulseStroke} strokeWidth="1.2" className={`${p}-ring`} />
        </g>
      )}
      <circle cx="74.8678" cy="51.721" r="14.4" fill={c.surfaceFill} strokeWidth="1.2" strokeLinecap="square" stroke={c.mainStroke} />
      <path d="M72.8682 59.7209H70.8682V50.5208H67.668L72.8682 43.7209V59.7209Z" fill="#00A870" className={`${p}-arr-up`} />
      <path d="M78.0684 52.9211H81.2676L76.0684 59.7209V43.7209H78.0684V52.9211Z" fill="#00A870" className={`${p}-arr-dn`} />

      {/* LAN Port + Labels */}
      <path d="M12.068 42.1538L12.068 16.9257H39.268V42.1538H12.068Z" fillRule="evenodd" clipRule="evenodd" fill={c.surfaceFill} strokeWidth="1.2" strokeLinecap="square" stroke={c.mainStroke} />
      <path d="M15.2563 20.1965L15.2563 34.5696H19.4966V38.5901L31.8999 38.5901V34.5696H36.0767L36.0767 20.1965L15.2563 20.1965Z" fill={c.rjInnerFill} strokeWidth="0.6" stroke={c.subStroke} strokeOpacity={c.subStrokeOpacity} />
      <path d="M17.0293 20.4973L17.0293 27.6838H18.8008V20.4973L17.0293 20.4973ZM20.1289 20.4973V27.6838H21.9004V20.4973H20.1289ZM23.2305 20.4973V27.6838H25.002V20.4973H23.2305ZM26.3301 20.4973V27.6838H28.1016V20.4973L26.3301 20.4973ZM29.4326 20.4973V27.6838H31.2041L31.2041 20.4973H29.4326ZM32.5342 20.4973V27.6838H34.3057V20.4973H32.5342Z" fill={c.rjPinsFill} />
      <path d="M27.5328 53.7258V47.9658H28.2528L31.2568 52.4658V47.9658H31.9768V53.7258H31.2568L28.2528 49.2218V53.7258H27.5328Z" fill={c.labelFill} />
      <path d="M21.9688 53.7258L23.8968 47.9658H24.8888L26.8168 53.7258H26.0768L24.2728 48.3818H24.4968L22.7088 53.7258H21.9688ZM22.8968 52.3778V51.7098H25.8888V52.3778H22.8968Z" fill={c.labelFill} />
      <path d="M18.3079 53.7258V47.9658H19.0199V53.0498H21.6919V53.7258H18.3079Z" fill={c.labelFill} />
      <path d="M39.8119 107.392C39.5559 107.442 39.3026 107.462 39.0519 107.452C38.8039 107.444 38.5826 107.394 38.3879 107.304C38.1933 107.21 38.0453 107.066 37.9439 106.872C37.8586 106.701 37.8119 106.529 37.8039 106.356C37.7986 106.18 37.7959 105.981 37.7959 105.76V101.872H38.5079V105.728C38.5079 105.904 38.5093 106.054 38.5119 106.18C38.5173 106.305 38.5453 106.413 38.5959 106.504C38.6919 106.674 38.8439 106.774 39.0519 106.804C39.2626 106.833 39.5159 106.825 39.8119 106.78V107.392ZM36.9199 103.66V103.072H39.8119V103.66H36.9199Z" fill={c.labelFill} />
      <path d="M34.5451 107.511C34.1211 107.511 33.7504 107.418 33.4331 107.231C33.1184 107.042 32.8731 106.779 32.6971 106.443C32.5211 106.105 32.4331 105.71 32.4331 105.259C32.4331 104.787 32.5198 104.379 32.6931 104.035C32.8664 103.689 33.1078 103.422 33.4171 103.235C33.7291 103.046 34.0944 102.951 34.5131 102.951C34.9478 102.951 35.3171 103.051 35.6211 103.251C35.9278 103.451 36.1571 103.737 36.3091 104.107C36.4638 104.478 36.5304 104.919 36.5091 105.431H35.7891V105.175C35.7811 104.645 35.6731 104.249 35.4651 103.987C35.2571 103.723 34.9478 103.591 34.5371 103.591C34.0971 103.591 33.7624 103.733 33.5331 104.015C33.3038 104.298 33.1891 104.703 33.1891 105.231C33.1891 105.741 33.3038 106.135 33.5331 106.415C33.7624 106.695 34.0891 106.835 34.5131 106.835C34.7984 106.835 35.0464 106.77 35.2571 106.639C35.4678 106.509 35.6331 106.321 35.7531 106.075L36.4371 106.311C36.2691 106.693 36.0158 106.989 35.6771 107.199C35.3411 107.407 34.9638 107.511 34.5451 107.511ZM32.9491 105.431V104.859H36.1411V105.431H32.9491Z" fill={c.labelFill} />
      <path d="M30.9521 107.391V105.227C30.9521 105.022 30.9334 104.825 30.8961 104.635C30.8614 104.446 30.7987 104.277 30.7081 104.127C30.6201 103.975 30.5001 103.855 30.3481 103.767C30.1987 103.679 30.0094 103.635 29.7801 103.635C29.6014 103.635 29.4387 103.666 29.2921 103.727C29.1481 103.786 29.0241 103.877 28.9201 103.999C28.8161 104.122 28.7347 104.277 28.6761 104.463C28.6201 104.647 28.5921 104.865 28.5921 105.115L28.1241 104.971C28.1241 104.553 28.1987 104.194 28.3481 103.895C28.5001 103.594 28.7121 103.363 28.9841 103.203C29.2587 103.041 29.5814 102.959 29.9521 102.959C30.2321 102.959 30.4707 103.003 30.6681 103.091C30.8654 103.179 31.0294 103.297 31.1601 103.443C31.2907 103.587 31.3934 103.75 31.4681 103.931C31.5427 104.11 31.5947 104.293 31.6241 104.479C31.6561 104.663 31.6721 104.838 31.6721 105.003V107.391H30.9521ZM27.8721 107.391V103.071H28.5121V104.227H28.5921V107.391H27.8721Z" fill={c.labelFill} />
      <path d="M24.8921 107.391V103.071H25.5281V104.115L25.4241 103.979C25.4748 103.846 25.5401 103.723 25.6201 103.611C25.7028 103.499 25.7948 103.407 25.8961 103.335C26.0081 103.245 26.1348 103.175 26.2761 103.127C26.4174 103.079 26.5614 103.051 26.7081 103.043C26.8548 103.033 26.9921 103.042 27.1201 103.071V103.739C26.9708 103.699 26.8068 103.689 26.6281 103.707C26.4494 103.726 26.2841 103.791 26.1321 103.903C25.9934 104.002 25.8854 104.122 25.8081 104.263C25.7334 104.405 25.6814 104.558 25.6521 104.723C25.6228 104.886 25.6081 105.053 25.6081 105.223V107.391H24.8921Z" fill={c.labelFill} />
      <path d="M22.0373 107.511C21.6133 107.511 21.2426 107.418 20.9253 107.231C20.6106 107.042 20.3653 106.779 20.1893 106.443C20.0133 106.105 19.9253 105.71 19.9253 105.259C19.9253 104.787 20.012 104.379 20.1853 104.035C20.3586 103.689 20.6 103.422 20.9093 103.235C21.2213 103.046 21.5866 102.951 22.0053 102.951C22.44 102.951 22.8093 103.051 23.1133 103.251C23.42 103.451 23.6493 103.737 23.8013 104.107C23.956 104.478 24.0226 104.919 24.0013 105.431H23.2813V105.175C23.2733 104.645 23.1653 104.249 22.9573 103.987C22.7493 103.723 22.44 103.591 22.0293 103.591C21.5893 103.591 21.2546 103.733 21.0253 104.015C20.796 104.298 20.6813 104.703 20.6813 105.231C20.6813 105.741 20.796 106.135 21.0253 106.415C21.2546 106.695 21.5813 106.835 22.0053 106.835C22.2906 106.835 22.5386 106.77 22.7493 106.639C22.96 106.509 23.1253 106.321 23.2453 106.075L23.9293 106.311C23.7613 106.693 23.508 106.989 23.1693 107.199C22.8333 107.407 22.456 107.511 22.0373 107.511ZM20.4413 105.431V104.859H23.6333V105.431H20.4413Z" fill={c.labelFill} />
      <path d="M19.4682 107.392C19.2122 107.442 18.9588 107.462 18.7082 107.452C18.4602 107.444 18.2388 107.394 18.0442 107.304C17.8495 107.21 17.7015 107.066 17.6002 106.872C17.5148 106.701 17.4682 106.529 17.4602 106.356C17.4548 106.18 17.4522 105.981 17.4522 105.76V101.872H18.1642V105.728C18.1642 105.904 18.1655 106.054 18.1682 106.18C18.1735 106.305 18.2015 106.413 18.2522 106.504C18.3482 106.674 18.5002 106.774 18.7082 106.804C18.9188 106.833 19.1722 106.825 19.4682 106.78V107.392ZM16.5762 103.66V103.072H19.4682V103.66H16.5762Z" fill={c.labelFill} />
      <path d="M15.2958 107.391V105.227C15.2958 105.022 15.2772 104.825 15.2398 104.635C15.2052 104.446 15.1425 104.277 15.0518 104.127C14.9638 103.975 14.8438 103.855 14.6918 103.767C14.5425 103.679 14.3532 103.635 14.1238 103.635C13.9452 103.635 13.7825 103.666 13.6358 103.727C13.4918 103.786 13.3678 103.877 13.2638 103.999C13.1598 104.122 13.0785 104.277 13.0198 104.463C12.9638 104.647 12.9358 104.865 12.9358 105.115L12.4678 104.971C12.4678 104.553 12.5425 104.194 12.6918 103.895C12.8438 103.594 13.0558 103.363 13.3278 103.203C13.6025 103.041 13.9252 102.959 14.2958 102.959C14.5758 102.959 14.8145 103.003 15.0118 103.091C15.2092 103.179 15.3732 103.297 15.5038 103.443C15.6345 103.587 15.7372 103.75 15.8118 103.931C15.8865 104.11 15.9385 104.293 15.9678 104.479C15.9998 104.663 16.0158 104.838 16.0158 105.003V107.391H15.2958ZM12.2158 107.391V103.071H12.8558V104.227H12.9358V107.391H12.2158Z" fill={c.labelFill} />
      <path d="M10.3079 107.392V101.632H11.0199V107.392H10.3079Z" fill={c.labelFill} />

      {/* Middle Analytics Bar Chart + Scanning Magnifying Glass */}
      <path d="M116.412 52.7788H122.032V62.4141H116.412V52.7788Z" fill={c.surfaceFill} strokeWidth="0.96" strokeLinecap="square" stroke={c.mainStroke} />
      <g transform="translate(119.22, 60.8594)">
        <g className={`${p}-bar1`}>
          <g transform="translate(-119.22, -60.8594)">
            <path d="M117.792 54.1855H120.652V60.8594H117.792V54.1855Z" fill="#A6EF00" strokeWidth="0.492196" strokeLinecap="square" stroke={c.subStroke} strokeOpacity={c.subStrokeOpacity} />
          </g>
        </g>
      </g>
      <path d="M125.1 47.1582H130.721V62.4142H125.1V47.1582Z" fill={c.surfaceFill} strokeWidth="0.96" strokeLinecap="square" stroke={c.mainStroke} />
      <path d="M133.77 42.3406H139.391V62.4142H133.77V42.3406Z" fill={c.surfaceFill} strokeWidth="0.96" strokeLinecap="square" stroke={c.mainStroke} />
      <g transform="translate(127.9, 60.8594)">
        <g className={`${p}-bar2`}>
          <g transform="translate(-127.9, -60.8594)">
            <path d="M126.471 48.5603H129.331V60.8594H126.471V48.5603Z" fill="#A6EF00" strokeWidth="0.492196" strokeLinecap="square" stroke={c.subStroke} strokeOpacity={c.subStrokeOpacity} />
          </g>
        </g>
      </g>
      <g transform="translate(136.58, 60.8594)">
        <g className={`${p}-bar3`}>
          <g transform="translate(-136.58, -60.8594)">
            <path d="M135.151 43.8779H138.011V60.8594H135.151V43.8779Z" fill="#A6EF00" strokeWidth="0.492196" strokeLinecap="square" stroke={c.subStroke} strokeOpacity={c.subStrokeOpacity} />
          </g>
        </g>
      </g>
      <path d="M113.357 62.4141H141.415V64.303H113.357V62.4141Z" fill={c.surfaceFill} strokeWidth="0.96" strokeLinecap="square" stroke={c.mainStroke} />

      {/* Top Traffic Monitor Waveform Card */}
      <path d="M115.276 14H141.578V35.0417H115.276V14Z" fill={c.cardBg} strokeWidth="1.2" strokeLinecap="square" stroke={c.mainStroke} />
      <rect x="117.053" y="15.6099" width="22.7471" height="17.8225" fill={c.surfaceFill} strokeWidth="0.6" strokeLinecap="square" stroke={c.subStroke} strokeOpacity={c.subStrokeOpacity} />
      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(128.4, 33.4322)">
          <g className={`${p}-wave`}>
            <g transform="translate(-128.4, -33.4322)">
              <path d="M122.334 27.7617C120.709 26.4656 118.136 26.9516 117.053 27.3567V33.4322H139.8V29.7869C137.769 30.1919 137.363 28.1668 134.52 27.7617C131.676 27.3567 130.052 29.3819 128.021 29.7869C125.99 30.1919 124.365 29.3819 122.334 27.7617Z" fill="#A6EF00" strokeWidth="0.256" strokeLinecap="square" stroke={c.subStroke} strokeOpacity={c.subStrokeOpacity} />
            </g>
          </g>
        </g>
      </g>
      <rect x="118.44" y="17.7131" width="1.79246" height="1.86667" fill="#05C178" />
      <rect x="118.44" y="21.1799" width="1.79246" height="1.86667" fill="#05C178" />
      <rect x="121.513" y="21.1799" width="7.42592" height="1.86667" fill={c.mutedBar} />
      <rect x="121.513" y="17.7131" width="7.42592" height="1.86667" fill={c.mutedBar} />
      <rect x="130.731" y="17.7131" width="7.68199" height="1.86667" fill={c.mutedBar} />
      <path d="M132.413 23.5003L134.46 20.4805L136.458 23.5003H135.212V26.5232H133.704V23.5003H132.413Z" fill="#00A870" strokeWidth="0.256" strokeLinecap="square" stroke={c.trendStroke} className={`${p}-trend`} />

      {/* Magnifying Glass Scanning Over Bars */}
      <g className={`${p}-mag`}>
        <circle cx="137.395" cy="60.4594" r="8.15426" fill={c.lensFill} fillOpacity={c.lensOpacity} strokeWidth="0.96" strokeLinecap="square" stroke={c.mainStroke} />
        <path d="M131.356 54.9984C134.372 51.6631 139.521 51.4046 142.857 54.4205C146.192 57.4365 146.451 62.5844 143.435 65.9199C140.419 69.2553 135.271 69.5148 131.935 66.4992C128.599 63.4832 128.34 58.334 131.356 54.9984ZM132.746 56.2553C130.424 58.8233 130.624 62.7871 133.192 65.1091C135.76 67.4309 139.724 67.2316 142.046 64.6637C144.368 62.0957 144.168 58.1318 141.6 55.8098C139.032 53.4879 135.068 53.6873 132.746 56.2553Z" fill={c.surfaceFill} strokeWidth="0.551441" strokeLinecap="square" stroke={c.mainStroke} />
        <rect x="144.093" y="68.7278" width="2.94791" height="9.54284" transform="rotate(-47.8802 144.093 68.7278)" fill={c.surfaceFill} stroke={c.mainStroke} strokeWidth="0.96" strokeLinecap="square" />
        <rect x="142.908" y="66.896" width="1.81993" height="2.10733" transform="rotate(-47.8802 142.908 66.896)" fill={c.cardBg} stroke={c.mainStroke} strokeWidth="0.96" strokeLinecap="square" />
      </g>

      {/* Bottom Verified Audit Report Card */}
      <path d="M117.771 79.3916H129.371L140.971 90.9224V109.792H117.771V79.3916Z" fill={c.cardBg} strokeWidth="1.2" strokeLinecap="square" stroke={c.mainStroke} />
      <path d="M119.37 80.9915H128.548L139.37 91.8272V108.191H119.37V80.9915Z" fill={c.surfaceFill} strokeWidth="0.6" stroke={c.dashStroke} strokeOpacity={c.subStrokeOpacity50} />
      <rect x="121.02" y="94.5916" width="16.5178" height="5.2" fill={c.docBar} />
      <rect x="121.02" y="100.906" width="13.0403" height="1.48571" fill={c.docBar} />
      <rect x="121.02" y="103.508" width="13.0403" height="1.48571" fill={c.docBar} />
      <path d="M129.631 90.6438L129.631 79.7407L140.654 90.6438H129.631Z" fill={c.cardBg} strokeWidth="1.2" strokeLinecap="square" strokeLinejoin="bevel" stroke={c.mainStroke} />
      <rect x="121.02" y="82.4536" width="6.47109" height="6.47109" fill="#A6EF00" strokeWidth="0.52" stroke={c.dashStroke} strokeOpacity={c.subStrokeOpacity50} className={`${p}-badge`} />
      <path d="M122.696 86.1496L123.7 87.1612L125.994 84.8613" pathLength={10} strokeWidth="0.9" strokeLinecap="square" stroke={c.checkStroke} className={`${p}-chk`} />
    </svg>
  );
};

const IntelliRecoverAnimatedSvg: React.FC<SubIllustrationProps> = ({
  uid,
  isDark,
  motionActive,
  svgProps,
}) => {
  const p = `oir-${uid}`;
  const maskId = `${p}-cloud-mask`;
  const c = isDark
    ? {
        cardFill: '#242424',
        outerStroke: '#999999',
        innerStroke: 'white',
        innerStrokeOpacity: 0.64,
        circleInnerFill: '#2D3633',
        circleInnerStroke: 'white',
        circleInnerOpacity: 0.4,
        barBase: '#45514D',
        barHi: '#00D68F',
        haloStroke: '#00E195',
      }
    : {
        cardFill: 'white',
        outerStroke: '#0A5A5A',
        innerStroke: '#636363',
        innerStrokeOpacity: undefined,
        circleInnerFill: '#E3F1EC',
        circleInnerStroke: '#999999',
        circleInnerOpacity: undefined,
        barBase: '#DDE9E5',
        barHi: '#00E195',
        haloStroke: '#00A870',
      };

  const css = `
    .${p}-halo { animation: ${p}-heartbeat 2.4s ease-out infinite; }
    .${p}-orbit { animation: ${p}-spin 4.8s linear infinite; }
    .${p}-upload { animation: ${p}-float-up 2.4s ease-in-out infinite; }
    .${p}-bar { animation: ${p}-heal-bar 2.4s ease-in-out infinite; }
    .${p}-bar-d1 { animation-delay: 0.14s; }
    .${p}-bar-d2 { animation-delay: 0.28s; }
    @keyframes ${p}-heartbeat { 0% { transform: scale(1); opacity: 0.45; } 85%, 100% { transform: scale(1.28); opacity: 0; } }
    @keyframes ${p}-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes ${p}-float-up { 0%, 100% { transform: translateY(1.6px); opacity: 0.88; } 50% { transform: translateY(-2.3px); opacity: 1; } }
    @keyframes ${p}-heal-bar { 0%, 14%, 80%, 100% { fill: ${c.barBase}; } 32%, 52% { fill: ${c.barHi}; } }
    @media (prefers-reduced-motion: reduce) { svg * { animation: none !important; } }
  `;

  return (
    <svg viewBox="0 0 300 160" fill="none" xmlns="http://www.w3.org/2000/svg" {...svgProps}>
      {motionActive && <style>{css}</style>}

      {/* Layer 1: Central heartbeat halo */}
      {motionActive && (
        <g transform="translate(148.715, 80.925)">
          <circle cx="0" cy="0" r="41.7" fill="none" stroke={c.haloStroke} strokeWidth="1.2" className={`${p}-halo`} />
        </g>
      )}

      {/* Layer 2: 360° clockwise self-healing orbital arrows tucked behind flanking cards */}
      <g transform="translate(148.715, 80.925)">
        <g className={`${p}-orbit`}>
          <g transform="translate(-148.715, -80.925)">
            <path d="M98.1783 72.0813C98.1783 49.0548 116.845 30.3882 139.871 30.3882" stroke="#00A870" strokeWidth="2.125" />
            <path d="M199.253 89.7693C199.253 112.796 180.586 131.462 157.56 131.462" stroke="#00A870" strokeWidth="2.125" />
            <path d="M139.871 21.5439L151.874 29.7562L139.871 37.9685L139.871 21.5439Z" fill="#00A870" />
            <path d="M158.192 122.619L146.189 130.831L158.192 139.043L158.192 122.619Z" fill="#00A870" />
          </g>
        </g>
      </g>

      {/* Layer 3: Central circle + blue cloud + floating upward sync arrow */}
      <ellipse cx="148.715" cy="80.925" rx="41.6931" ry="41.6931" fill={c.cardFill} stroke={c.outerStroke} strokeWidth="1.2" strokeLinecap="square" />
      <ellipse cx="148.715" cy="80.9255" rx="38.3459" ry="38.3459" fill={c.circleInnerFill} stroke={c.circleInnerStroke} strokeOpacity={c.circleInnerOpacity} strokeWidth="0.6375" />
      {isDark ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M138.163 73.5283C138.957 68.4145 143.38 64.5005 148.716 64.5005C154.052 64.5005 158.475 68.4145 159.269 73.5284C164.034 74.3237 167.667 78.4669 167.667 83.4586C167.667 89.0189 163.16 93.5265 157.599 93.5265H139.832C134.272 93.5265 129.764 89.0189 129.764 83.4586C129.764 78.4667 133.397 74.3233 138.163 73.5283Z"
          fill="#33A0E9"
        />
      ) : (
        <>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="126.764" y="61.5005" width="44" height="35" fill="black">
            <rect fill="white" x="126.764" y="61.5005" width="44" height="35" />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M138.164 73.5283C138.957 68.4145 143.38 64.5005 148.716 64.5005C154.052 64.5005 158.475 68.4145 159.269 73.5284C164.034 74.3237 167.667 78.4669 167.667 83.4586C167.667 89.0189 163.16 93.5265 157.599 93.5265H139.832C134.272 93.5265 129.764 89.0189 129.764 83.4586C129.764 78.4667 133.397 74.3233 138.164 73.5283Z"
            />
          </mask>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M138.164 73.5283C138.957 68.4145 143.38 64.5005 148.716 64.5005C154.052 64.5005 158.475 68.4145 159.269 73.5284C164.034 74.3237 167.667 78.4669 167.667 83.4586C167.667 89.0189 163.16 93.5265 157.599 93.5265H139.832C134.272 93.5265 129.764 89.0189 129.764 83.4586C129.764 78.4667 133.397 74.3233 138.164 73.5283Z"
            fill="#0069CB"
          />
          <path
            d="M138.164 73.5283L138.529 75.7176L140.111 75.4537L140.357 73.8688L138.164 73.5283ZM159.269 73.5284L157.075 73.8689L157.321 75.4537L158.903 75.7176L159.269 73.5284ZM140.357 73.8688C140.985 69.8197 144.491 66.72 148.716 66.72V62.281C142.269 62.281 136.929 67.0092 135.97 73.1878L140.357 73.8688ZM148.716 66.72C152.941 66.72 156.447 69.8197 157.075 73.8689L161.462 73.1879C160.503 67.0093 155.164 62.281 148.716 62.281V66.72ZM158.903 75.7176C162.617 76.3373 165.448 79.5695 165.448 83.4586H169.887C169.887 77.3642 165.452 72.31 159.634 71.3391L158.903 75.7176ZM165.448 83.4586C165.448 87.7931 161.934 91.307 157.599 91.307V95.746C164.385 95.746 169.887 90.2448 169.887 83.4586H165.448ZM157.599 91.307H139.832V95.746H157.599V91.307ZM139.832 91.307C135.498 91.307 131.984 87.7931 131.984 83.4586H127.545C127.545 90.2448 133.046 95.746 139.832 95.746V91.307ZM131.984 83.4586C131.984 79.5694 134.815 76.3371 138.529 75.7176L137.798 71.339C131.98 72.3096 127.545 77.364 127.545 83.4586H131.984Z"
            fill="white"
            mask={`url(#${maskId})`}
          />
        </>
      )}
      <g className={`${p}-upload`}>
        <path d="M147.993 78.8599H150.701V87.7039H147.993V78.8599Z" fill="white" />
        <path d="M143.662 80.391L149.347 72.0815L155.033 80.391H143.662Z" fill="white" />
      </g>

      {/* Layer 4 (Top): Flanking controller cards with self-healing status bar wave */}
      <path d="M173.421 37.9688H236.593V69.5544H173.421V37.9688Z" fill={c.cardFill} stroke={c.outerStroke} strokeWidth="1.2" strokeLinecap="square" />
      <path d="M175.443 39.9492H234.74V67.4288H175.443V39.9492Z" fill={c.cardFill} stroke={c.innerStroke} strokeOpacity={c.innerStrokeOpacity} strokeWidth="0.6375" strokeLinecap="square" />
      <rect x="184.792" y="44.2856" width="40.4297" height="2.52686" fill={c.barBase} className={`${p}-bar`} />
      <rect x="184.792" y="51.8662" width="24.0051" height="2.52686" fill={c.barBase} className={`${p}-bar ${p}-bar-d1`} />
      <rect x="184.792" y="59.4473" width="24.0051" height="2.52686" fill={c.barBase} className={`${p}-bar ${p}-bar-d2`} />

      <path d="M66.5928 93.5596H129.764V125.145H66.5928V93.5596Z" fill={c.cardFill} stroke={c.outerStroke} strokeWidth="1.2" strokeLinecap="square" />
      <path d="M68.6147 95.7432H127.912V123.02H68.6147V95.7432Z" fill={c.cardFill} stroke={c.innerStroke} strokeOpacity={c.innerStrokeOpacity} strokeWidth="0.6375" strokeLinecap="square" />
      <rect x="77.9638" y="99.8765" width="40.4297" height="2.52686" fill={c.barBase} className={`${p}-bar`} />
      <rect x="77.9638" y="107.457" width="24.0051" height="2.52686" fill={c.barBase} className={`${p}-bar ${p}-bar-d1`} />
      <rect x="77.9638" y="115.038" width="24.0051" height="2.52686" fill={c.barBase} className={`${p}-bar ${p}-bar-d2`} />
    </svg>
  );
};

export const AnimatedOmadaIllustration: React.FC<AnimatedOmadaIllustrationProps> = ({
  name,
  targetTheme,
  motionActive,
  width,
  height,
  intrinsicWidth,
  intrinsicHeight,
  alt,
  className,
  style,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  let resolvedWidth = width;
  let resolvedHeight = height;
  if (typeof width === 'number' && height === undefined && intrinsicWidth > 0 && intrinsicHeight > 0) {
    resolvedHeight = Math.round((width * intrinsicHeight) / intrinsicWidth);
  } else if (
    typeof height === 'number' &&
    width === undefined &&
    intrinsicWidth > 0 &&
    intrinsicHeight > 0
  ) {
    resolvedWidth = Math.round((height * intrinsicWidth) / intrinsicHeight);
  } else if (
    width === undefined &&
    height === undefined &&
    intrinsicWidth > 0 &&
    intrinsicHeight > 0
  ) {
    resolvedWidth = intrinsicWidth;
    resolvedHeight = intrinsicHeight;
  }

  const svgProps: React.SVGProps<SVGSVGElement> = {
    role: 'img',
    'aria-label': alt,
    width: resolvedWidth,
    height: resolvedHeight,
    className,
    style: {
      aspectRatio: `${intrinsicWidth} / ${intrinsicHeight}`,
      ...style,
    },
    'data-omada-asset': name,
    'data-asset-theme': targetTheme,
    'data-omada-animated': motionActive ? 'true' : 'false',
  } as React.SVGProps<SVGSVGElement>;

  const isDark = targetTheme === 'dark';

  switch (name) {
    case 'speed-test':
      return (
        <SpeedTestAnimatedSvg
          uid={uid}
          isDark={isDark}
          motionActive={motionActive}
          svgProps={svgProps}
        />
      );
    case 'deep-packet-inspection':
      return (
        <DpiAnimatedSvg
          uid={uid}
          isDark={isDark}
          motionActive={motionActive}
          svgProps={svgProps}
        />
      );
    case 'intellirecover-64':
      return (
        <IntelliRecoverAnimatedSvg
          uid={uid}
          isDark={isDark}
          motionActive={motionActive}
          svgProps={svgProps}
        />
      );
    default:
      return (
        <SvgMotionIllustration
          name={name}
          targetTheme={targetTheme}
          motionActive={motionActive}
          recipe={CURATED_SVG_RECIPES[name]}
          width={width}
          height={height}
          intrinsicWidth={intrinsicWidth}
          intrinsicHeight={intrinsicHeight}
          alt={alt}
          className={className}
          style={style}
        />
      );
  }
};
