import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  AiIntelliRecoverScene,
  AiRfOptimizationScene,
  DevicePortInspectorScene,
  OMADA_SCENE_MANIFEST,
  OltPonManagementScene,
  OmadaProvider,
  SLineChart,
  SiteHealthHeroScene,
  TopologyBlastRadiusScene,
  VigiOpenApiEcosystemScene,
  Wifi7MloConfigScene,
  ZoneAclPolicyScene,
  useOmadaTheme,
} from '@/omada';

const MotionProbe: React.FC = () => {
  const { motionMode, isDeterministicMotion } = useOmadaTheme();
  return (
    <div data-testid="motion-probe" data-mode={motionMode} data-det={String(isDeterministicMotion)}>
      {motionMode}
    </div>
  );
};

describe('Deterministic Motion Mode & Controlled v6.4 Scenes (@chenyqthu/omada-ui-kit/scenes)', () => {
  afterEach(() => {
    cleanup();
    delete document.documentElement.dataset.omadaMotion;
  });

  it('activates deterministic motion via motionMode="deterministic" and disableTransitions alias', () => {
    const { unmount } = render(
      <OmadaProvider defaultThemeMode="light" motionMode="deterministic" syncDocumentTheme={false}>
        <MotionProbe />
        <SLineChart
          height={160}
          xData={['00:00', '12:00', '24:00']}
          series={[{ name: 'WAN', data: [1.2, 4.8, 3.6] }]}
        />
      </OmadaProvider>,
    );

    const probe = screen.getByTestId('motion-probe');
    expect(probe).toHaveAttribute('data-mode', 'deterministic');
    expect(probe).toHaveAttribute('data-det', 'true');
    expect(probe.closest('[data-omada-motion="deterministic"]')).not.toBeNull();
    unmount();

    render(
      <OmadaProvider defaultThemeMode="dark" disableTransitions>
        <MotionProbe />
      </OmadaProvider>,
    );
    expect(document.documentElement.dataset.omadaMotion).toBe('deterministic');
    expect(screen.getByTestId('motion-probe')).toHaveAttribute('data-det', 'true');
  });

  it('renders all 9 Controlled Scenes with every manifest data-reel-anchor present and frame-scrubbable', () => {
    expect(OMADA_SCENE_MANIFEST).toHaveLength(9);

    const cases: { id: string; element: React.ReactElement }[] = [
      {
        id: 'site-health-hero',
        element: (
          <SiteHealthHeroScene
            activeStep="optimized"
            healthScore={97}
            focusRegion="site-health.gauge"
            withShell={false}
          />
        ),
      },
      {
        id: 'topology-blast-radius',
        element: (
          <TopologyBlastRadiusScene
            activeStep="anomaly-detected"
            focusRegion="topology.blast-banner"
            withShell={false}
          />
        ),
      },
      {
        id: 'device-port-inspector',
        element: (
          <DevicePortInspectorScene
            activeStep="expanded-ports"
            drawerProgress={0.5}
            selectedPort={2}
            focusRegion="port-inspector.drawer"
            withShell={false}
          />
        ),
      },
      {
        id: 'wifi7-mlo-config',
        element: (
          <Wifi7MloConfigScene
            activeStep="enable-mlo"
            channelWidth6g="320MHz"
            focusRegion="wifi7.mlo-switch"
            withShell={false}
          />
        ),
      },
      {
        id: 'ai-intelli-recover',
        element: (
          <AiIntelliRecoverScene
            activeStep="poe-cycling"
            recoveryProgress={72}
            focusRegion="ai-recover.panel"
            withShell={false}
          />
        ),
      },
      {
        id: 'ai-rf-optimization',
        element: (
          <AiRfOptimizationScene
            activeStep="applying"
            batchProgress={55}
            focusRegion="ai-rf.batch-notification"
            withShell={false}
          />
        ),
      },
      {
        id: 'olt-pon-management',
        element: (
          <OltPonManagementScene
            activeStep="attenuation-warning"
            selectedPortId="pon-0-3"
            focusRegion="olt-pon.dbm-ruler"
            withShell={false}
          />
        ),
      },
      {
        id: 'zone-acl-policy',
        element: (
          <ZoneAclPolicyScene
            activeStep="bound"
            policy="deny"
            focusRegion="zone-acl.builder"
            withShell={false}
          />
        ),
      },
      {
        id: 'vigi-openapi-ecosystem',
        element: (
          <VigiOpenApiEcosystemScene
            activeStep="apikey-issued"
            focusRegion="ecosystem.openapi-card"
            withShell={false}
          />
        ),
      },
    ];

    for (const c of cases) {
      const descriptor = OMADA_SCENE_MANIFEST.find((m) => m.id === c.id)!;
      expect(descriptor, `Missing manifest entry for ${c.id}`).toBeDefined();

      const { container, unmount } = render(
        <OmadaProvider defaultThemeMode="light" motionMode="deterministic" syncDocumentTheme={false}>
          {c.element}
        </OmadaProvider>,
      );

      expect(container.querySelector(`[data-reel-scene="${c.id}"]`)).not.toBeNull();
      for (const anchor of descriptor.anchors) {
        expect(
          container.querySelector(`[data-reel-anchor="${anchor}"]`),
          `Missing data-reel-anchor="${anchor}" in scene "${c.id}"`,
        ).not.toBeNull();
      }
      expect(container.querySelector('[data-reel-focused="true"]')).not.toBeNull();
      unmount();
    }
  });

  it('interpolates DevicePortInspectorScene drawer position & width smoothly from drawerProgress', () => {
    const { container } = render(
      <OmadaProvider defaultThemeMode="dark" motionMode="deterministic" syncDocumentTheme={false}>
        <DevicePortInspectorScene
          activeStep="expanded-ports"
          drawerStage="expanded"
          drawerProgress={0.5}
          withShell
        />
      </OmadaProvider>,
    );

    const drawer = container.querySelector<HTMLElement>('[data-reel-anchor="port-inspector.drawer"]');
    expect(drawer).not.toBeNull();
    expect(drawer?.style.width).toBe('630px');
    expect(drawer?.style.transform).toBe('translateX(50%)');
  });
});
