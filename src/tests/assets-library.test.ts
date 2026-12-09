/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  GENERIC_TOPOLOGY_ICON_NAMES,
  OMADA_ANIMATED_ILLUSTRATIONS,
  OMADA_ASSET_CDN_BASE,
  OMADA_BRAND_ASSETS,
  OMADA_CLIENTS,
  OMADA_GENERIC_TOPOLOGY_ICONS,
  OMADA_ICONS,
  OMADA_ILLUSTRATIONS,
  OMADA_PRODUCTS,
  OmadaProvider,
  SBrandAsset,
  SEmpty,
  SIcon,
  SIllustration,
  SProductImage,
  getGenericTopologyIconMeta,
  getGenericTopologyIconSvg,
  getGenericTopologyIconUrl,
  hasAnimatedOmadaIllustration,
  hasOmadaIcon,
  hasOmadaIllustration,
  hasOmadaProductImage,
  resolveOmadaOnlineModelUrl,
  resolveOmadaProductSlug,
} from '@/omada';
import { resolveRuntimeAssetUrl } from '@/omada/assets/ThemedAssetImage';
import { resolveStandaloneScriptBase } from '@/lib/standalone';

const ASSETS_ROOT = path.resolve(import.meta.dirname, '..', 'assets');
const assetGlobal = globalThis as { __OMADA_ASSET_BASE__?: string };

describe('Omada Figma Asset Library', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete assetGlobal.__OMADA_ASSET_BASE__;
  });

  afterEach(() => {
    cleanup();
    delete assetGlobal.__OMADA_ASSET_BASE__;
  });

  it('meets expected Figma & Omada 6.4 asset inventory thresholds with both light and dark variants', () => {
    expect(OMADA_ICONS.length).toBeGreaterThanOrEqual(590);
    expect(OMADA_ILLUSTRATIONS.length).toBeGreaterThanOrEqual(320);
    expect(OMADA_CLIENTS.length).toBeGreaterThanOrEqual(310);
    expect(OMADA_PRODUCTS.length).toBeGreaterThanOrEqual(1100);
    expect(new Set(OMADA_PRODUCTS.map((entry) => entry.name)).size).toBeGreaterThanOrEqual(580);
    expect(OMADA_BRAND_ASSETS.length).toBeGreaterThanOrEqual(75);
    expect(Object.keys(OMADA_GENERIC_TOPOLOGY_ICONS)).toHaveLength(18);
    expect(GENERIC_TOPOLOGY_ICON_NAMES).toHaveLength(18);

    const illThemes = new Set(OMADA_ILLUSTRATIONS.map((entry) => entry.theme));
    expect(illThemes.has('light')).toBe(true);
    expect(illThemes.has('dark')).toBe(true);

    expect(hasOmadaIcon('app-category-ai')).toBe(true);
    expect(hasOmadaIcon('member-zoe')).toBe(true);
    expect(hasOmadaIcon('member-phoenix')).toBe(true);
    expect(hasOmadaIllustration('no-data')).toBe(true);
    expect(hasOmadaProductImage('er8411')).toBe(true);
  });

  it('has zero duplicate keys across all asset manifests', () => {
    const iconNames = OMADA_ICONS.map((entry) => entry.name);
    expect(new Set(iconNames).size).toBe(iconNames.length);

    for (const group of [
      OMADA_ILLUSTRATIONS,
      OMADA_CLIENTS,
      OMADA_PRODUCTS,
      OMADA_BRAND_ASSETS,
    ]) {
      const keys = group.map((entry) => `${entry.name}::${entry.theme}`);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('resolves every manifest entry to an existing non-empty asset file on disk', () => {
    for (const icon of OMADA_ICONS) {
      const fullPath = path.join(ASSETS_ROOT, 'icons', icon.relPath);
      expect(fs.existsSync(fullPath), `Missing icon file: ${fullPath}`).toBe(true);
      expect(fs.statSync(fullPath).size, `Empty icon file: ${fullPath}`).toBeGreaterThan(0);
    }

    const themedGroups = [
      { dir: 'illustrations', entries: OMADA_ILLUSTRATIONS },
      { dir: 'clients', entries: OMADA_CLIENTS },
      { dir: 'products', entries: OMADA_PRODUCTS },
      { dir: 'brand', entries: OMADA_BRAND_ASSETS },
    ] as const;

    for (const { dir, entries } of themedGroups) {
      for (const entry of entries) {
        const fullPath = path.join(ASSETS_ROOT, dir, entry.relPath);
        expect(fs.existsSync(fullPath), `Missing ${dir} file: ${fullPath}`).toBe(true);
        expect(fs.statSync(fullPath).size, `Empty ${dir} file: ${fullPath}`).toBeGreaterThan(0);
      }
    }

    for (const genericName of GENERIC_TOPOLOGY_ICON_NAMES) {
      const fullPath = path.join(ASSETS_ROOT, 'generic', `${genericName}.svg`);
      expect(fs.existsSync(fullPath), `Missing generic icon file: ${fullPath}`).toBe(true);
      expect(fs.statSync(fullPath).size, `Empty generic icon file: ${fullPath}`).toBeGreaterThan(0);
      expect(getGenericTopologyIconMeta(genericName).name).toBe(genericName);
      expect(getGenericTopologyIconSvg(genericName)).toContain('<svg');
      expect(getGenericTopologyIconUrl(genericName)).toBeTruthy();
    }
  });

  it('resolves Controller 6.4 product SKUs via resolveOmadaProductSlug and renders online CDN fallback for unknown models', () => {
    expect(OMADA_ASSET_CDN_BASE).toBe('https://assets.omada.ink');
    expect(resolveOmadaProductSlug('ER8411')).toBe('er8411');
    expect(resolveOmadaProductSlug('SX3016F')).toBe('sx3016f');
    expect(resolveOmadaProductSlug('SG3428XMP')).toBe('sg3428xmp');
    expect(resolveOmadaProductSlug('EAP783')).toBe('eap783');
    expect(resolveOmadaProductSlug('EAP775-Outdoor')).toBe('eap775-outdoor-v1');
    expect(resolveOmadaProductSlug('NVR4032H')).toBe('vigi-nvr4032');
    expect(resolveOmadaProductSlug('DS-P7001-08')).toBe('ds-p7001-08');
    expect(resolveOmadaProductSlug('EAP9999-X')).toBeUndefined();
    expect(resolveOmadaOnlineModelUrl('EAP9999-X', 'light')).toBe(
      'https://assets.omada.ink/model/EAP9999-X?theme=light',
    );
    expect(resolveOmadaOnlineModelUrl('EAP9999-X', 'dark')).toBe(
      'https://assets.omada.ink/model/EAP9999-X?theme=dark',
    );

    const { container: localBox, unmount: unmountLocal } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        children: React.createElement(SProductImage, { model: 'ER8411', size: 40 }),
      }),
    );
    const localImg = localBox.querySelector('img[data-omada-asset="er8411"]');
    expect(localImg).not.toBeNull();
    expect(localImg).not.toHaveAttribute('data-omada-online-asset');
    unmountLocal();

    const { container: lightOnline, unmount: unmountOnlineLight } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        children: React.createElement(SProductImage, {
          model: 'EAP9999-X',
          onlineFallback: true,
          size: 40,
        }),
      }),
    );
    const onlineLightImg = lightOnline.querySelector('img[data-omada-online-asset="true"]');
    expect(onlineLightImg).not.toBeNull();
    expect(onlineLightImg).toHaveAttribute(
      'src',
      'https://assets.omada.ink/model/EAP9999-X?theme=light',
    );
    expect(onlineLightImg).toHaveAttribute('data-asset-theme', 'light');
    unmountOnlineLight();

    const { container: darkOnline } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'dark',
        children: React.createElement(SProductImage, {
          model: 'EAP9999-X',
          onlineFallback: true,
          size: 40,
        }),
      }),
    );
    const onlineDarkImg = darkOnline.querySelector('img[data-omada-online-asset="true"]');
    expect(onlineDarkImg).not.toBeNull();
    expect(onlineDarkImg).toHaveAttribute(
      'src',
      'https://assets.omada.ink/model/EAP9999-X?theme=dark',
    );
    expect(onlineDarkImg).toHaveAttribute('data-asset-theme', 'dark');
  });

  it('renders monochrome <SIcon> inline SVG inheriting currentColor', () => {
    const { container } = render(
      React.createElement(SIcon, { name: 'app-category-ai', size: 20 }),
    );
    const wrapper = container.querySelector('[data-omada-icon="app-category-ai"]');
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveAttribute('data-monochrome', 'true');
    const svg = wrapper?.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(wrapper?.innerHTML).toContain('currentColor');
  });

  it('switches <SIllustration name="no-data" /> automatically between light and dark themes', () => {
    const { unmount } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        children: React.createElement(SIllustration, { name: 'no-data' }),
      }),
    );
    const lightImg = screen.getByRole('img');
    const lightSrc = lightImg.getAttribute('src');
    expect(lightImg).toHaveAttribute('data-omada-asset', 'no-data');
    expect(lightImg).toHaveAttribute('data-asset-theme', 'light');
    expect(lightSrc).toBeTruthy();
    unmount();

    render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'dark',
        children: React.createElement(SIllustration, { name: 'no-data' }),
      }),
    );
    const darkImg = screen.getByRole('img');
    const darkSrc = darkImg.getAttribute('src');
    expect(darkImg).toHaveAttribute('data-omada-asset', 'no-data');
    expect(darkImg).toHaveAttribute('data-asset-theme', 'dark');
    expect(darkSrc).toBeTruthy();
    expect(darkSrc).not.toBe(lightSrc);
  });

  it('exposes theme-reactive inline animated SVGs for all SVG slugs in OMADA_ANIMATED_ILLUSTRATIONS via <SIllustration animated />', () => {
    const svgSlugs = Array.from(
      new Set(
        OMADA_ILLUSTRATIONS.filter((entry) => entry.format === 'svg').map((entry) => entry.name),
      ),
    );
    const pngSlugs = Array.from(
      new Set(
        OMADA_ILLUSTRATIONS.filter((entry) => entry.format === 'png').map((entry) => entry.name),
      ),
    );

    expect(OMADA_ANIMATED_ILLUSTRATIONS).toEqual(svgSlugs);
    expect(OMADA_ANIMATED_ILLUSTRATIONS.length).toBeGreaterThanOrEqual(169);
    for (const pngSlug of pngSlugs) {
      expect(hasAnimatedOmadaIllustration(pngSlug)).toBe(false);
    }

    const flagshipSlugs = ['speed-test', 'deep-packet-inspection', 'intellirecover-64'] as const;
    for (const slug of flagshipSlugs) {
      expect(hasAnimatedOmadaIllustration(slug)).toBe(true);
      expect(hasOmadaIllustration(slug)).toBe(true);
      const themes = new Set(
        OMADA_ILLUSTRATIONS.filter((e) => e.name === slug).map((e) => e.theme),
      );
      expect(themes.has('light')).toBe(true);
      expect(themes.has('dark')).toBe(true);

      const { container: lightBox, unmount: unmountLight } = render(
        React.createElement(OmadaProvider, {
          defaultThemeMode: 'light',
          children: React.createElement(SIllustration, { name: slug, animated: true, width: 180 }),
        }),
      );
      const lightSvg = lightBox.querySelector('svg[role="img"]');
      expect(lightSvg, `Missing light animated svg for ${slug}`).not.toBeNull();
      expect(lightSvg).toHaveAttribute('data-omada-asset', slug);
      expect(lightSvg).toHaveAttribute('data-asset-theme', 'light');
      expect(lightSvg).toHaveAttribute('data-omada-animated', 'true');
      expect(lightSvg?.getAttribute('width')).toBe('180');
      expect(Number(lightSvg?.getAttribute('height'))).toBeGreaterThan(80);
      expect(lightSvg?.querySelector('style')?.textContent).toContain('@keyframes');
      unmountLight();

      const { container: darkBox, unmount: unmountDark } = render(
        React.createElement(OmadaProvider, {
          defaultThemeMode: 'dark',
          children: React.createElement(SIllustration, { name: slug, animated: true, height: 100 }),
        }),
      );
      const darkSvg = darkBox.querySelector('svg[role="img"]');
      expect(darkSvg, `Missing dark animated svg for ${slug}`).not.toBeNull();
      expect(darkSvg).toHaveAttribute('data-omada-asset', slug);
      expect(darkSvg).toHaveAttribute('data-asset-theme', 'dark');
      expect(darkSvg).toHaveAttribute('data-omada-animated', 'true');
      expect(darkSvg?.getAttribute('height')).toBe('100');
      expect(Number(darkSvg?.getAttribute('width'))).toBeGreaterThan(100);
      expect(darkSvg?.innerHTML).toContain('#242424');
      unmountDark();
    }

    for (const slug of OMADA_ANIMATED_ILLUSTRATIONS) {
      expect(hasAnimatedOmadaIllustration(slug)).toBe(true);
    }

    // Batch-render all 170+ animated SVG slugs inside one <OmadaProvider> per mode:
    // Live Light (two mounted instances per slug verify <defs> IDs never collide)
    const { container: allLightBox, unmount: unmountAllLight } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        syncDocumentTheme: false,
        children: React.createElement(
          'div',
          null,
          OMADA_ANIMATED_ILLUSTRATIONS.map((slug) =>
            React.createElement(
              'div',
              { key: slug, 'data-slug-group': slug },
              React.createElement(SIllustration, {
                name: slug as never,
                animated: true,
                width: 180,
              }),
              React.createElement(SIllustration, {
                name: slug as never,
                animated: true,
                width: 180,
              }),
            ),
          ),
        ),
      }),
    );
    const allLightDefsIds = Array.from(
      allLightBox.querySelectorAll(
        'defs [id], mask[id], clipPath[id], linearGradient[id], radialGradient[id], filter[id], pattern[id]',
      ),
    ).map((el) => el.id);
    expect(new Set(allLightDefsIds).size).toBe(allLightDefsIds.length);
    for (const slug of OMADA_ANIMATED_ILLUSTRATIONS) {
      const svgs = allLightBox.querySelectorAll(
        `[data-slug-group="${slug}"] svg[role="img"]`,
      );
      expect(svgs, `Missing light animated svgs for ${slug}`).toHaveLength(2);
      expect(svgs[0]).toHaveAttribute('data-omada-asset', slug);
      expect(svgs[0]).toHaveAttribute('data-asset-theme', 'light');
      expect(svgs[0]).toHaveAttribute('data-omada-animated', 'true');
      expect(svgs[0].querySelector('style')?.textContent).toContain('@keyframes');
    }
    unmountAllLight();

    // Live Dark
    const { container: allDarkBox, unmount: unmountAllDark } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'dark',
        syncDocumentTheme: false,
        children: React.createElement(
          'div',
          null,
          OMADA_ANIMATED_ILLUSTRATIONS.map((slug) =>
            React.createElement(SIllustration, {
              key: slug,
              name: slug as never,
              animated: true,
              height: 100,
            }),
          ),
        ),
      }),
    );
    for (const slug of OMADA_ANIMATED_ILLUSTRATIONS) {
      const darkSvg = allDarkBox.querySelector(
        `svg[role="img"][data-omada-asset="${slug}"]`,
      );
      expect(darkSvg, `Missing dark animated svg for ${slug}`).not.toBeNull();
      expect(darkSvg).toHaveAttribute('data-asset-theme', 'dark');
      expect(darkSvg).toHaveAttribute('data-omada-animated', 'true');
      expect(darkSvg?.querySelector('style')?.textContent).toContain('@keyframes');
    }
    unmountAllDark();

    // Deterministic motionMode freezes cleanly with style === null
    const { container: allDetBox, unmount: unmountAllDet } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        motionMode: 'deterministic',
        syncDocumentTheme: false,
        children: React.createElement(
          'div',
          null,
          OMADA_ANIMATED_ILLUSTRATIONS.map((slug) =>
            React.createElement(SIllustration, {
              key: slug,
              name: slug as never,
              animated: true,
            }),
          ),
        ),
      }),
    );
    for (const slug of OMADA_ANIMATED_ILLUSTRATIONS) {
      const detSvg = allDetBox.querySelector(
        `svg[role="img"][data-omada-asset="${slug}"]`,
      );
      expect(detSvg, `Missing deterministic svg for ${slug}`).not.toBeNull();
      expect(detSvg).toHaveAttribute('data-omada-animated', 'false');
      expect(detSvg?.querySelector('style')).toBeNull();
    }
    unmountAllDet();
  }, 30_000);

  it('produces unique mask/clipPath IDs across multiple mounted animated illustrations, freezes in deterministic motion mode, and falls back to static img for raster PNG slugs', () => {
    const { container, unmount } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        children: React.createElement(
          'div',
          null,
          React.createElement(SIllustration, { name: 'intellirecover-64', animated: true }),
          React.createElement(SIllustration, { name: 'intellirecover-64', animated: true }),
          React.createElement(SIllustration, { name: 'deep-packet-inspection', animated: true }),
          React.createElement(SIllustration, { name: 'deep-packet-inspection', animated: true }),
          React.createElement(SIllustration, { name: 'firmware-upgrade', animated: true }),
        ),
      }),
    );

    const maskIds = Array.from(container.querySelectorAll('mask')).map((el) => el.id);
    const clipIds = Array.from(container.querySelectorAll('clipPath')).map((el) => el.id);
    expect(maskIds.length).toBe(2);
    expect(new Set(maskIds).size).toBe(2);
    expect(clipIds.length).toBe(2);
    expect(new Set(clipIds).size).toBe(2);

    const fallbackImg = container.querySelector('img[data-omada-asset="firmware-upgrade"]');
    expect(fallbackImg).not.toBeNull();
    unmount();

    const { container: detBox } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        motionMode: 'deterministic',
        syncDocumentTheme: false,
        children: React.createElement(SIllustration, {
          name: 'speed-test',
          animated: true,
          theme: 'dark',
        }),
      }),
    );
    const detSvg = detBox.querySelector('svg[role="img"]');
    expect(detSvg).not.toBeNull();
    expect(detSvg).toHaveAttribute('data-asset-theme', 'dark');
    expect(detSvg).toHaveAttribute('data-omada-animated', 'false');
    expect(detSvg?.querySelector('style')).toBeNull();
  });

  it('renders the default no-data illustration inside <SEmpty /> unless illustration={false}', () => {
    const { unmount } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        children: React.createElement(SEmpty, { title: 'Empty Table' }),
      }),
    );
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('data-omada-asset', 'no-data');
    unmount();

    render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        children: React.createElement(SEmpty, { title: 'Minimal Empty', illustration: false }),
      }),
    );
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('Minimal Empty')).toBeInTheDocument();
  });

  it('switches <SBrandAsset name="oauth-google" /> automatically between light and dark themes', () => {
    const { unmount } = render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'light',
        children: React.createElement(SBrandAsset, { name: 'oauth-google' }),
      }),
    );
    const lightImg = screen.getByRole('img');
    const lightSrc = lightImg.getAttribute('src');
    expect(lightImg).toHaveAttribute('data-omada-asset', 'oauth-google');
    expect(lightImg).toHaveAttribute('data-asset-theme', 'light');
    expect(lightSrc).toBeTruthy();
    unmount();

    render(
      React.createElement(OmadaProvider, {
        defaultThemeMode: 'dark',
        children: React.createElement(SBrandAsset, { name: 'oauth-google' }),
      }),
    );
    const darkImg = screen.getByRole('img');
    const darkSrc = darkImg.getAttribute('src');
    expect(darkImg).toHaveAttribute('data-omada-asset', 'oauth-google');
    expect(darkImg).toHaveAttribute('data-asset-theme', 'dark');
    expect(darkSrc).toBeTruthy();
    expect(darkSrc).not.toBe(lightSrc);
  });

  it('resolves standalone __OMADA_ASSET_BASE__ from script src or falls back to pinned jsDelivr CDN when inlined', () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dirname, '..', '..', 'package.json'), 'utf8'),
    ) as { version: string };
    const expectedCdnBase = `https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@${pkg.version}/dist/`;
    const origCurrentScript = Object.getOwnPropertyDescriptor(document, 'currentScript');

    try {
      // 1. Direct currentScript with src attribute
      const cdnScript = document.createElement('script');
      cdnScript.setAttribute('src', 'https://mirror.example.com/omada/dist/standalone.js');
      Object.defineProperty(document, 'currentScript', {
        configurable: true,
        get: () => cdnScript,
      });
      expect(resolveStandaloneScriptBase()).toBe('https://mirror.example.com/omada/dist/');

      // 2. Fallback to DOM <script src=".../standalone.js"> when currentScript is null
      Object.defineProperty(document, 'currentScript', {
        configurable: true,
        get: () => null,
      });
      const domScript = document.createElement('script');
      domScript.setAttribute('src', 'https://static.example.org/ui/standalone.js?v=0.4.1');
      document.head.appendChild(domScript);
      expect(resolveStandaloneScriptBase()).toBe('https://static.example.org/ui/');
      domScript.remove();

      // 3. Inline <script> (plus @babel/standalone tag in <head>) falls back to pinned jsDelivr CDN, never window.location.href
      const inlineScript = document.createElement('script');
      inlineScript.textContent = '/* inlined standalone bundle */';
      const babelScript = document.createElement('script');
      babelScript.setAttribute(
        'src',
        'https://cdn.jsdelivr.net/npm/@babel/standalone@7.28.4/babel.min.js',
      );
      document.head.appendChild(babelScript);
      Object.defineProperty(document, 'currentScript', {
        configurable: true,
        get: () => inlineScript,
      });

      const inlineFallbackBase = resolveStandaloneScriptBase();
      expect(inlineFallbackBase).toBe(expectedCdnBase);
      assetGlobal.__OMADA_ASSET_BASE__ = inlineFallbackBase;
      expect(resolveRuntimeAssetUrl('assets/products/light/eap650.png')).toBe(
        `${expectedCdnBase}assets/products/light/eap650.png`,
      );
      babelScript.remove();

      // 4. Empty or whitespace src="" / src="   " and blob:/data: script URLs fall back to jsDelivr CDN, never window.location.href
      for (const edgeSrc of ['', '   ', 'blob:https://example.com/1234', 'data:text/javascript,1']) {
        const edgeScript = document.createElement('script');
        edgeScript.setAttribute('src', edgeSrc);
        Object.defineProperty(document, 'currentScript', {
          configurable: true,
          get: () => edgeScript,
        });
        expect(resolveStandaloneScriptBase()).toBe(expectedCdnBase);
      }

      // 5. Explicit __OMADA_ASSET_BASE__ without trailing slash or using root-relative / relative paths resolves cleanly
      assetGlobal.__OMADA_ASSET_BASE__ = 'https://my-cdn.example.com/omada/dist';
      expect(resolveRuntimeAssetUrl('assets/products/light/eap650.png')).toBe(
        'https://my-cdn.example.com/omada/dist/assets/products/light/eap650.png',
      );
      assetGlobal.__OMADA_ASSET_BASE__ = '/vendor/omada/dist';
      expect(resolveRuntimeAssetUrl('assets/products/light/eap650.png')).toBe(
        '/vendor/omada/dist/assets/products/light/eap650.png',
      );
      assetGlobal.__OMADA_ASSET_BASE__ = '../dist';
      expect(resolveRuntimeAssetUrl('assets/products/light/eap650.png')).toBe(
        '../dist/assets/products/light/eap650.png',
      );
    } finally {
      if (origCurrentScript) {
        Object.defineProperty(document, 'currentScript', origCurrentScript);
      } else {
        delete (document as { currentScript?: unknown }).currentScript;
      }
    }
  });
});
