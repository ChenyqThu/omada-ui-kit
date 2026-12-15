import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildOmadaAntdTheme,
  omadaChartPalette,
  omadaLayout,
  omadaPortColors,
  omadaRadius,
  omadaSemanticTokens,
} from '@/omada';

describe('Omada Design Tokens', () => {
  it('has identical token keys between light and dark semantic sets', () => {
    const lightKeys = Object.keys(omadaSemanticTokens.light).sort();
    const darkKeys = Object.keys(omadaSemanticTokens.dark).sort();
    expect(darkKeys).toEqual(lightKeys);
  });

  it('uses Omada Emerald Green #00A870 and calibrated v6.4 semantic tokens with no placeholders', () => {
    expect(omadaSemanticTokens.light.brand).toBe('#00A870');
    expect(omadaSemanticTokens.dark.brandText).toBe('#00A870');
    expect(omadaSemanticTokens.light.brandGradient).toContain('27deg');
    expect(omadaSemanticTokens.dark.brandGradient).toContain('27deg');
    expect(omadaSemanticTokens.dark.topBarBg).toBe('#2C2C2C');
    expect(omadaSemanticTokens.light.chartTooltipBg).toBe('#FFFFFF');
    expect(omadaSemanticTokens.dark.chartTooltipBg).toBe('#333333');
    expect(omadaRadius.tag).toBe(3);
    expect(omadaLayout.formRowHeight).toBe(32);

    for (const mode of ['light', 'dark'] as const) {
      for (const value of Object.values(omadaSemanticTokens[mode])) {
        expect(value).not.toBe('');
        expect(value.toLowerCase()).not.toContain('string value');
      }
    }
  });

  it('defines all 11 physical port speed colors and 20 categorical chart colors in both modes', () => {
    expect(Object.keys(omadaPortColors.light)).toHaveLength(11);
    expect(Object.keys(omadaPortColors.dark)).toHaveLength(11);
    expect(omadaChartPalette.light).toHaveLength(20);
    expect(omadaChartPalette.dark).toHaveLength(20);
  });

  it('builds valid Ant Design 6 theme configurations for light, dark, and deterministic motion modes', () => {
    const lightTheme = buildOmadaAntdTheme('light');
    const darkTheme = buildOmadaAntdTheme('dark');
    const deterministicTheme = buildOmadaAntdTheme('light', { motionMode: 'deterministic' });

    expect(lightTheme.token?.colorPrimary).toBe('#00A870');
    expect(lightTheme.token?.controlHeight).toBe(32);
    expect(lightTheme.token?.borderRadius).toBe(4);
    expect(darkTheme.token?.colorPrimary).toBe('#008055');
    expect(darkTheme.token?.colorBgBase).toBe('#1A1A1A');
    expect(deterministicTheme.token?.motion).toBe(false);
    expect(deterministicTheme.token?.motionDurationMid).toBe('0s');
  });

  it('keeps Light/Dark --omada-* tokens synced across tokens.css and tokens.scoped.css and maintains >=4.5:1 errorText contrast', () => {
    const rootDir = path.resolve(import.meta.dirname, '..', '..');
    const tokensCss = fs.readFileSync(path.join(rootDir, 'src/styles/tokens.css'), 'utf8');
    const scopedCss = fs.readFileSync(path.join(rootDir, 'src/styles/tokens.scoped.css'), 'utf8');

    const extractSectionTokens = (css: string, startMarker: string, endMarker?: string) => {
      const startIdx = css.indexOf(startMarker);
      expect(startIdx).toBeGreaterThan(-1);
      const endIdx = endMarker ? css.indexOf(endMarker, startIdx) : css.length;
      const slice = css.slice(startIdx, endIdx > -1 ? endIdx : css.length);
      return Array.from(slice.matchAll(/--omada-[a-z0-9-]+(?=\s*:)/g)).map((m) => m[0]);
    };

    const lightGlobal = extractSectionTokens(tokensCss, ':root {', '\n}\n');
    const darkGlobal = extractSectionTokens(tokensCss, '\n[data-theme="dark"]', '\n}\n');
    const lightScoped = extractSectionTokens(scopedCss, '.omada-scope', '\n}\n');
    const darkScoped = extractSectionTokens(scopedCss, '.omada-scope[data-theme="dark"]', '\n}\n');

    const invariantBaseTokens = new Set([
      '--omada-font-sans',
      '--omada-font-mono',
      '--omada-radius-tag',
      '--omada-radius-sm',
      '--omada-radius-md',
      '--omada-radius-lg',
      '--omada-form-row-height',
      '--omada-form-row-gap',
    ]);
    const lightThemeOnly = lightGlobal.filter((k) => !invariantBaseTokens.has(k));
    const scopedLightThemeOnly = lightScoped.filter((k) => !invariantBaseTokens.has(k));

    expect(Array.from(new Set(lightThemeOnly)).sort()).toEqual(Array.from(new Set(darkGlobal)).sort());
    expect(Array.from(new Set(scopedLightThemeOnly)).sort()).toEqual(Array.from(new Set(darkScoped)).sort());
    expect(Array.from(new Set(lightGlobal)).sort()).toEqual(Array.from(new Set(lightScoped)).sort());
    expect(Array.from(new Set(darkGlobal)).sort()).toEqual(Array.from(new Set(darkScoped)).sort());

    expect(tokensCss).toContain('--omada-badge-dark-text');
    expect(tokensCss).toContain('--omada-color-error-text');
    expect(omadaSemanticTokens.light.badgeDarkText).toBe('#1F1F1F');
    expect(omadaSemanticTokens.dark.badgeDarkText).toBe('#1F1F1F');

    const parseRgb = (color: string): [number, number, number, number] => {
      const trimmed = color.trim();
      if (trimmed.startsWith('#')) {
        const hex = trimmed.slice(1);
        return [
          parseInt(hex.slice(0, 2), 16),
          parseInt(hex.slice(2, 4), 16),
          parseInt(hex.slice(4, 6), 16),
          1,
        ];
      }
      const m = /^rgba?\(([^)]+)\)$/i.exec(trimmed)!;
      const parts = m[1].split(',').map((s) => Number(s.trim()));
      return [parts[0], parts[1], parts[2], parts[3] ?? 1];
    };
    const compositeOver = (
      fg: [number, number, number, number],
      bg: [number, number, number],
    ): [number, number, number] => [
      fg[0] * fg[3] + bg[0] * (1 - fg[3]),
      fg[1] * fg[3] + bg[1] * (1 - fg[3]),
      fg[2] * fg[3] + bg[2] * (1 - fg[3]),
    ];
    const luminance = ([r, g, b]: [number, number, number]) => {
      const norm = [r, g, b].map((c) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * norm[0] + 0.7152 * norm[1] + 0.0722 * norm[2];
    };
    const contrast = (c1: [number, number, number], c2: [number, number, number]) => {
      const l1 = luminance(c1);
      const l2 = luminance(c2);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };

    for (const mode of ['light', 'dark'] as const) {
      const t = omadaSemanticTokens[mode];
      const surface = parseRgb(t.bgSurface).slice(0, 3) as [number, number, number];
      const pillBg = compositeOver(parseRgb(t.errorBg), surface);
      const pillText = parseRgb(t.errorText).slice(0, 3) as [number, number, number];
      expect(contrast(pillText, pillBg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
