import React, { useState } from 'react';
import {
  AiIntelliRecoverScene,
  AiRfOptimizationScene,
  DevicePortInspectorScene,
  OMADA_SCENE_MANIFEST,
  OltPonManagementScene,
  OmadaProvider,
  SCard,
  SPageHeader,
  SSelect,
  SSlider,
  SSwitch,
  STag,
  SiteHealthHeroScene,
  TopologyBlastRadiusScene,
  VigiOpenApiEcosystemScene,
  Wifi7MloConfigScene,
  ZoneAclPolicyScene,
  useOmadaTheme,
} from '@/omada';

export const ScenesSection: React.FC = () => {
  const { resolvedTheme } = useOmadaTheme();
  const [sceneId, setSceneId] = useState<string>('site-health-hero');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [drawerProgress, setDrawerProgress] = useState<number>(100);
  const [deterministic, setDeterministic] = useState<boolean>(true);
  const [withShell, setWithShell] = useState<boolean>(false);
  const [focusRegion, setFocusRegion] = useState<string>('');

  const descriptor =
    OMADA_SCENE_MANIFEST.find((s) => s.id === sceneId) ?? OMADA_SCENE_MANIFEST[0];
  const activeStep = descriptor.steps[Math.min(stepIdx, descriptor.steps.length - 1)];

  const handleSelectScene = (nextId: string) => {
    setSceneId(nextId);
    setStepIdx(0);
    setFocusRegion('');
  };

  const renderActiveScene = () => {
    const common = {
      withShell,
      focusRegion: focusRegion || undefined,
    };
    switch (descriptor.id) {
      case 'site-health-hero':
        return (
          <SiteHealthHeroScene
            {...common}
            activeStep={activeStep as 'overview' | 'degraded' | 'optimized'}
          />
        );
      case 'topology-blast-radius':
        return (
          <TopologyBlastRadiusScene
            {...common}
            activeStep={activeStep as 'normal' | 'anomaly-detected' | 'isolated' | 'healed'}
          />
        );
      case 'device-port-inspector':
        return (
          <DevicePortInspectorScene
            {...common}
            activeStep={activeStep as 'inventory' | 'quick-drawer' | 'expanded-ports'}
            drawerProgress={drawerProgress / 100}
          />
        );
      case 'wifi7-mlo-config':
        return (
          <Wifi7MloConfigScene
            {...common}
            activeStep={activeStep as 'baseline' | 'enable-6ghz' | 'enable-mlo' | 'applied'}
          />
        );
      case 'ai-intelli-recover':
        return (
          <AiIntelliRecoverScene
            {...common}
            activeStep={activeStep as 'incident' | 'diagnosing' | 'poe-cycling' | 'recovered'}
          />
        );
      case 'ai-rf-optimization':
        return (
          <AiRfOptimizationScene
            {...common}
            activeStep={activeStep as 'scan-ready' | 'plan-ready' | 'applying' | 'completed'}
          />
        );
      case 'olt-pon-management':
        return (
          <OltPonManagementScene
            {...common}
            activeStep={activeStep as 'overview' | 'attenuation-warning' | 'onu-detail' | 'balanced'}
          />
        );
      case 'zone-acl-policy':
        return (
          <ZoneAclPolicyScene
            {...common}
            activeStep={activeStep as 'draft' | 'source-selected' | 'policy-deny' | 'bound'}
          />
        );
      case 'vigi-openapi-ecosystem':
        return (
          <VigiOpenApiEcosystemScene
            {...common}
            activeStep={activeStep as 'overview' | 'ipc-isolated' | 'apikey-issued'}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <SPageHeader
        title="Controlled v6.4 Reel Scenes (@chenyqthu/omada-ui-kit/scenes)"
        description="Deterministic, pure-props Omada Controller v6.4 page models engineered for Remotion (omada-reel) concurrent frame capture and macro-camera shots."
        extra={<STag color="green">{OMADA_SCENE_MANIFEST.length} Controlled Scenes</STag>}
      />

      <SCard title="Frame Scrubbing & Camera Anchor Controls">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--omada-text-secondary)]">Scene</span>
            <SSelect
              value={sceneId}
              onChange={(v) => handleSelectScene(String(v))}
              options={OMADA_SCENE_MANIFEST.map((s) => ({
                value: s.id,
                label: s.title,
              }))}
              aria-label="Select Controlled Scene"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--omada-text-secondary)]">
              activeStep
            </span>
            <SSelect
              value={String(stepIdx)}
              onChange={(v) => setStepIdx(Number(v))}
              options={descriptor.steps.map((step, idx) => ({
                value: String(idx),
                label: `${idx + 1}. ${step}`,
              }))}
              aria-label="Select Scene Step"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--omada-text-secondary)]">
              focusRegion (data-reel-anchor)
            </span>
            <SSelect
              value={focusRegion}
              onChange={(v) => setFocusRegion(String(v))}
              options={[
                { value: '', label: 'None (Full Viewport)' },
                ...descriptor.anchors.map((a) => ({ value: a, label: a })),
              ]}
              aria-label="Select Reel Anchor Focus Region"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <SSwitch
              checked={deterministic}
              onChange={setDeterministic}
              label="motionMode=deterministic"
              size="small"
            />
            <SSwitch
              checked={withShell}
              onChange={setWithShell}
              label="withShell"
              size="small"
            />
          </div>
        </div>

        {descriptor.id === 'device-port-inspector' && (
          <div className="mt-4 max-w-md">
            <div className="mb-1 text-xs font-medium text-[var(--omada-text-secondary)] tabular-nums">
              drawerProgress: {(drawerProgress / 100).toFixed(2)}
            </div>
            <SSlider
              min={0}
              max={100}
              value={drawerProgress}
              onChange={(v) => setDrawerProgress(Array.isArray(v) ? v[0] : v)}
            />
          </div>
        )}
      </SCard>

      <div className="overflow-hidden rounded-lg border border-[var(--omada-border-divider)]">
        <OmadaProvider
          syncDocumentTheme={false}
          defaultThemeMode={resolvedTheme}
          motionMode={deterministic ? 'deterministic' : 'interactive'}
        >
          {renderActiveScene()}
        </OmadaProvider>
      </div>
    </div>
  );
};
