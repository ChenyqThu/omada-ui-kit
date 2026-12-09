/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  OMADA_ANIMATED_ILLUSTRATIONS,
  OMADA_BRAND_ASSETS,
  OMADA_CLIENTS,
  OMADA_ICONS,
  OMADA_ILLUSTRATIONS,
  OMADA_PRODUCTS,
  OmadaProvider,
  SBrandAsset,
  SEmpty,
  SIcon,
  SIllustration,
  hasAnimatedOmadaIllustration,
  hasOmadaIcon,
  hasOmadaIllustration,
  hasOmadaProductImage,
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

  it('meets expected Figma asset inventory thresholds with both light and dark variants', () => {
    expect(OMADA_ICONS.length).toBeGreaterThanOrEqual(590);
    expect(OMADA_ILLUSTRATIONS.length).toBeGreaterThanOrEqual(210);
    expect(OMADA_CLIENTS.length).toBeGreaterThanOrEqual(245);
    expect(OMADA_PRODUCTS.length).toBeGreaterThanOrEqual(108);
    expect(OMADA_BRAND_ASSETS.length).toBeGreaterThanOrEqual(75);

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

  it('exposes theme-reactive inline animated SVGs for OMADA_ANIMATED_ILLUSTRATIONS via <SIllustration animated />', () => {
    expect(OMADA_ANIMATED_ILLUSTRATIONS).toEqual([
      'speed-test',
      'deep-packet-inspection',
      'intellirecover-64',
    ]);
    expect(hasAnimatedOmadaIllustration('no-data')).toBe(false);

    for (const slug of OMADA_ANIMATED_ILLUSTRATIONS) {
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
  });

  it('produces unique mask/clipPath IDs across multiple mounted animated illustrations, freezes in deterministic motion mode, and falls back to static img for non-animated slugs', () => {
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
          React.createElement(SIllustration, { name: 'no-data', animated: true }),
        ),
      }),
    );

    const maskIds = Array.from(container.querySelectorAll('mask')).map((el) => el.id);
    const clipIds = Array.from(container.querySelectorAll('clipPath')).map((el) => el.id);
    expect(maskIds.length).toBe(2);
    expect(new Set(maskIds).size).toBe(2);
    expect(clipIds.length).toBe(2);
    expect(new Set(clipIds).size).toBe(2);

    const fallbackImg = container.querySelector('img[data-omada-asset="no-data"]');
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
