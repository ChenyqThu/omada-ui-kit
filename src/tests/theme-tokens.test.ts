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
});
