import React from 'react';
import { useOmadaTheme } from '../theme/OmadaProvider';
import { OMADA_PRODUCTS, type OmadaProductName } from './assetsManifest';
import {
  resolveOmadaOnlineModelUrl,
  resolveOmadaProductSlug,
} from './deviceModelMap';
import { ThemedAssetImage } from './ThemedAssetImage';

const PRODUCT_URL_MAP = import.meta.glob<string>('../../assets/products/**/*.{svg,png}', {
  eager: true,
  import: 'default',
});

let productNamesCache: Set<string> | null = null;

function getProductNames(): Set<string> {
  if (!productNamesCache) {
    productNamesCache = new Set<string>(OMADA_PRODUCTS.map((entry) => entry.name));
  }
  return productNamesCache;
}

export interface SProductImageProps {
  name?: OmadaProductName | (string & {});
  /** Optional hardware model/SKU (e.g. `'ER8411'`, `'SX3016F'`, `'NVR4032H'`). */
  model?: string;
  /** Optional device role hint used when resolving unknown model strings. */
  roleHint?: string;
  /**
   * Controls online CDN fallback (`/model/{sku}?theme={theme}`) when no local bundled
   * product image matches `name` or `model`. Pass `false` to disable, or a custom CDN base URL.
   */
  onlineFallback?: boolean | string;
  size?: number | string;
  theme?: 'light' | 'dark' | 'auto';
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: 'lazy' | 'eager';
  fallback?: React.ReactNode;
}

/**
 * Checks whether a hardware product slug exists in the bundled product library.
 */
export function hasOmadaProductImage(name: string): boolean {
  return getProductNames().has(name);
}

/**
 * Theme-aware Omada hardware product thumbnail backed by `src/assets/products/{light,dark}/`,
 * with automatic Controller 6.4 SKU/model resolution and optional online CDN fallback.
 */
export const SProductImage: React.FC<SProductImageProps> = ({
  name,
  model,
  roleHint,
  onlineFallback = true,
  size = 36,
  theme = 'auto',
  alt,
  className = '',
  style,
  loading = 'lazy',
  fallback,
}) => {
  const { resolvedTheme } = useOmadaTheme();
  const targetTheme = theme === 'auto' ? resolvedTheme : theme;
  const rawIdentifier = (model || name || '').trim();
  const [onlineError, setOnlineError] = React.useState(false);

  React.useEffect(() => {
    setOnlineError(false);
  }, [rawIdentifier, targetTheme, onlineFallback]);

  const mergedClassName = `object-contain ${className}`.trim();

  // 1. Direct local slug match or Controller 6.4 model/SKU resolution
  let resolvedLocalSlug: string | undefined;
  if (name && getProductNames().has(name)) {
    resolvedLocalSlug = name;
  } else if (rawIdentifier) {
    resolvedLocalSlug = resolveOmadaProductSlug(rawIdentifier, roleHint);
  }

  if (resolvedLocalSlug && getProductNames().has(resolvedLocalSlug)) {
    return (
      <ThemedAssetImage
        name={resolvedLocalSlug}
        entries={OMADA_PRODUCTS}
        urlMap={PRODUCT_URL_MAP}
        urlPrefix="../../assets/products/"
        theme={theme}
        width={size}
        height={size}
        alt={alt}
        className={mergedClassName}
        style={style}
        loading={loading}
        fallback={fallback}
      />
    );
  }

  // 2. Online CDN fallback when no local asset matches
  if (onlineFallback === false || !rawIdentifier) {
    return <>{fallback ?? null}</>;
  }

  if (onlineError) {
    if (fallback !== undefined) {
      return <>{fallback}</>;
    }
    return (
      <ThemedAssetImage
        name="other"
        entries={OMADA_PRODUCTS}
        urlMap={PRODUCT_URL_MAP}
        urlPrefix="../../assets/products/"
        theme={theme}
        width={size}
        height={size}
        alt={alt ?? rawIdentifier}
        className={mergedClassName}
        style={style}
        loading={loading}
      />
    );
  }

  const cdnBase = typeof onlineFallback === 'string' ? onlineFallback : undefined;
  const onlineSrc = resolveOmadaOnlineModelUrl(rawIdentifier, targetTheme, cdnBase);

  return (
    <img
      src={onlineSrc}
      alt={alt ?? (rawIdentifier || 'Omada Device')}
      width={size}
      height={size}
      loading={loading}
      data-omada-asset={rawIdentifier}
      data-asset-theme={targetTheme}
      data-omada-online-asset="true"
      className={mergedClassName}
      style={style}
      onError={() => setOnlineError(true)}
    />
  );
};
