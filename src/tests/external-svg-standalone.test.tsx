import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OmadaProvider, SIllustration } from '@/omada';
import {
  EXTERNAL_RAW_SVG_PREFIX,
  ILLUSTRATION_RAW_SVG_MAP,
  SvgMotionIllustration,
  resetExternalSvgCacheForTests,
  sanitizeExternalSvgMarkup,
} from '@/omada/assets/animated/svgMotionEngine';

const SAMPLE_DIRTY_SVG = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" onload="alert(1)">
  <script>window.__xss = true;</script>
  <foreignObject width="20" height="20"><div>hack</div></foreignObject>
  <style>@import url("https://evil.test/x.css"); .ok { fill: #00A870; }</style>
  <g>
    <rect x="2" y="2" width="10" height="10" onclick="alert(2)" />
    <a href="javascript:alert(3)"><circle cx="20" cy="20" r="6" /></a>
    <image href="https://evil.test/track.png" width="5" height="5" onerror="alert(4)" />
    <animate attributeName="opacity" onbegin="alert(5)" />
  </g>
</svg>`;

const CLEAN_LIGHT_SVG = `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><circle cx="30" cy="40" r="12" fill="#00A870" /></svg>`;

describe('External Standalone SVG Loader & Sanitizer', () => {
  const lightKey = '../../../assets/illustrations/light/speed-test.svg';
  const darkKey = '../../../assets/illustrations/dark/speed-test.svg';
  let origLight: string;
  let origDark: string;
  const origBase = (globalThis as { __OMADA_ASSET_BASE__?: string }).__OMADA_ASSET_BASE__;

  beforeEach(() => {
    origLight = ILLUSTRATION_RAW_SVG_MAP[lightKey];
    origDark = ILLUSTRATION_RAW_SVG_MAP[darkKey];
    resetExternalSvgCacheForTests();
    (globalThis as { __OMADA_ASSET_BASE__?: string }).__OMADA_ASSET_BASE__ =
      'https://assets.example.test/omada/';
  });

  afterEach(() => {
    cleanup();
    ILLUSTRATION_RAW_SVG_MAP[lightKey] = origLight;
    ILLUSTRATION_RAW_SVG_MAP[darkKey] = origDark;
    (globalThis as { __OMADA_ASSET_BASE__?: string }).__OMADA_ASSET_BASE__ = origBase;
    resetExternalSvgCacheForTests();
    vi.restoreAllMocks();
  });

  it('sanitizes untrusted SVG markup by stripping script, foreignObject, SMIL, on* events, and unsafe URLs', () => {
    const cleaned = sanitizeExternalSvgMarkup(SAMPLE_DIRTY_SVG);
    expect(cleaned).not.toBeNull();
    expect(cleaned).toContain('<svg');
    expect(cleaned).toContain('<rect');
    expect(cleaned).not.toMatch(/<script/i);
    expect(cleaned).not.toMatch(/<foreignObject/i);
    expect(cleaned).not.toMatch(/<animate/i);
    expect(cleaned).not.toMatch(/\bonload=/i);
    expect(cleaned).not.toMatch(/\bonclick=/i);
    expect(cleaned).not.toMatch(/\bonerror=/i);
    expect(cleaned).not.toMatch(/javascript:/i);
    expect(cleaned).not.toMatch(/@import/i);
    expect(cleaned).not.toContain('https://evil.test/track.png');
  });

  it('deduplicates concurrent fetches, falls back cleanly on 404 negative cache, and prevents stale theme frames', async () => {
    ILLUSTRATION_RAW_SVG_MAP[lightKey] =
      `${EXTERNAL_RAW_SVG_PREFIX}assets/illustrations/light/speed-test.svg`;
    ILLUSTRATION_RAW_SVG_MAP[darkKey] =
      `${EXTERNAL_RAW_SVG_PREFIX}assets/illustrations/dark/speed-test.svg`;

    let resolveLight!: (res: Response) => void;
    let resolveDark!: (res: Response) => void;
    const fetchMock = vi.fn((url: string | URL) => {
      const s = String(url);
      if (s.includes('/light/')) {
        return new Promise<Response>((r) => {
          resolveLight = r;
        });
      }
      if (s.includes('/dark/')) {
        return new Promise<Response>((r) => {
          resolveDark = r;
        });
      }
      return Promise.resolve(new Response('not found', { status: 404 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    // Mount two concurrent Light instances -> single fetch call + immediate <img> fallback
    const { rerender } = render(
      <>
        <SvgMotionIllustration
          name="speed-test"
          targetTheme="light"
          motionActive
          intrinsicWidth={120}
          intrinsicHeight={80}
          alt="Speed Light 1"
        />
        <SvgMotionIllustration
          name="speed-test"
          targetTheme="light"
          motionActive
          intrinsicWidth={120}
          intrinsicHeight={80}
          alt="Speed Light 2"
        />
      </>,
    );

    expect(screen.getByAltText('Speed Light 1').tagName).toBe('IMG');
    expect(screen.getByAltText('Speed Light 2').tagName).toBe('IMG');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveLight(new Response(CLEAN_LIGHT_SVG, { status: 200 }));
    });

    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'Speed Light 1' }).tagName).toBe('svg');
      expect(screen.getByRole('img', { name: 'Speed Light 2' }).tagName).toBe('svg');
    });

    // Switch Light -> Dark while dark fetch is still pending: MUST render dark <img> fallback, never stale light <svg>
    rerender(
      <SvgMotionIllustration
        name="speed-test"
        targetTheme="dark"
        motionActive
        intrinsicWidth={120}
        intrinsicHeight={80}
        alt="Speed Switched"
      />,
    );

    const switchedFallback = screen.getByAltText('Speed Switched');
    expect(switchedFallback.tagName).toBe('IMG');
    expect(switchedFallback).toHaveAttribute('data-asset-theme', 'dark');
    expect(switchedFallback.getAttribute('src')).toContain('/dark/speed-test.svg');

    // Negative cache test on 404 dark response: remounting should not re-fetch
    await act(async () => {
      resolveDark(new Response('Not Found', { status: 404 }));
    });

    const callsAfter404 = fetchMock.mock.calls.length;
    rerender(
      <SvgMotionIllustration
        key="remount-after-404"
        name="speed-test"
        targetTheme="dark"
        motionActive
        intrinsicWidth={120}
        intrinsicHeight={80}
        alt="Speed After 404"
      />,
    );
    expect(fetchMock.mock.calls.length).toBe(callsAfter404);
    expect(screen.getByAltText('Speed After 404').tagName).toBe('IMG');
  });

  it('skips fetch cleanly for file:// standalone URLs and resolves non-animated SIllustration Proxy assets', () => {
    ILLUSTRATION_RAW_SVG_MAP[lightKey] = `${EXTERNAL_RAW_SVG_PREFIX}file:///tmp/speed-test.svg`;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(
      <OmadaProvider defaultThemeMode="light">
        <SvgMotionIllustration
          name="speed-test"
          targetTheme="light"
          motionActive
          intrinsicWidth={120}
          intrinsicHeight={80}
          alt="File Scheme SVG"
        />
        <SIllustration name="no-data" alt="Inline Builtin" />
      </OmadaProvider>,
    );

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByAltText('File Scheme SVG').tagName).toBe('IMG');
    expect(screen.getByAltText('Inline Builtin')).toHaveAttribute(
      'src',
      expect.stringMatching(/^data:image\/svg\+xml/),
    );
  });
});
