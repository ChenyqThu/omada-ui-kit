import React from 'react';
import { useOmadaTheme } from '../theme/OmadaProvider';
import {
  AnimatedOmadaIllustration,
  OMADA_ANIMATED_ILLUSTRATIONS,
  hasAnimatedOmadaIllustration,
  type OmadaAnimatedIllustrationName,
} from './animatedIllustrations';
import { OMADA_ILLUSTRATIONS, type OmadaIllustrationName } from './assetsManifest';
import { ThemedAssetImage, resolveThemedAssetEntry } from './ThemedAssetImage';

export {
  OMADA_ANIMATED_ILLUSTRATIONS,
  hasAnimatedOmadaIllustration,
  type OmadaAnimatedIllustrationName,
};

const ILLUSTRATION_URL_MAP = import.meta.glob<string>(
  '../../assets/illustrations/**/*.{svg,png}',
  { eager: true, import: 'default' },
);

let illustrationNamesCache: Set<string> | null = null;

function getIllustrationNames(): Set<string> {
  if (!illustrationNamesCache) {
    illustrationNamesCache = new Set<string>(OMADA_ILLUSTRATIONS.map((entry) => entry.name));
  }
  return illustrationNamesCache;
}

export interface SIllustrationProps {
  name: OmadaIllustrationName;
  /**
   * Renders the built-in Light/Dark semantic vector micro-animation when available
   * (`hasAnimatedOmadaIllustration(name)`). Automatically freezes under
   * `<OmadaProvider motionMode="deterministic">` and `prefers-reduced-motion: reduce`,
   * and falls back to the static illustration when `name` has no animated variant.
   */
  animated?: boolean;
  theme?: 'light' | 'dark' | 'auto';
  width?: number | string;
  height?: number | string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: 'lazy' | 'eager';
  fallback?: React.ReactNode;
}

/**
 * Checks whether an illustration slug exists in the bundled Figma illustration library.
 */
export function hasOmadaIllustration(name: string): boolean {
  return getIllustrationNames().has(name);
}

/**
 * Theme-aware Omada illustration backed by `src/assets/illustrations/{light,dark}/`.
 * Automatically selects the dark variant in Dark Mode when available, and supports
 * opt-in inline vector micro-animations via `animated` on supported slugs.
 */
export const SIllustration: React.FC<SIllustrationProps> = ({
  name,
  animated = false,
  theme = 'auto',
  width = 240,
  height,
  alt,
  className,
  style,
  ...rest
}) => {
  const { resolvedTheme, isDeterministicMotion } = useOmadaTheme();

  if (animated && hasAnimatedOmadaIllustration(name)) {
    const targetTheme = theme === 'auto' ? resolvedTheme : theme;
    const entry = resolveThemedAssetEntry(OMADA_ILLUSTRATIONS, name, targetTheme);
    return (
      <AnimatedOmadaIllustration
        name={name}
        targetTheme={targetTheme}
        motionActive={!isDeterministicMotion}
        width={width}
        height={height}
        intrinsicWidth={entry?.width ?? 240}
        intrinsicHeight={entry?.height ?? 160}
        alt={alt ?? entry?.figmaName ?? name}
        className={className}
        style={style}
      />
    );
  }

  return (
    <ThemedAssetImage
      name={name}
      entries={OMADA_ILLUSTRATIONS}
      urlMap={ILLUSTRATION_URL_MAP}
      urlPrefix="../../assets/illustrations/"
      theme={theme}
      width={width}
      height={height}
      alt={alt}
      className={className}
      style={style}
      {...rest}
    />
  );
};
