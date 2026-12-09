import React from 'react';
import { SEmulatorShell } from '../layout/SEmulatorShell';

/**
 * Shared frame-control props implemented by every deterministic Scene model in `@chenyqthu/omada-ui-kit/scenes`.
 */
export interface OmadaSceneBaseProps {
  /** Optional Agent Bridge prefix identifier attached to primary scene controls. */
  agentId?: string;
  /** Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. */
  focusRegion?: string;
  /** When `true` (default), renders inside `<SEmulatorShell>` with proper `<||` quick-drawer clearance. Set `false` for bare canvas/card macro crops. */
  withShell?: boolean;
  /** Displayed site name in `<SEmulatorShell>` when `withShell={true}`. */
  siteName?: string;
  className?: string;
  style?: React.CSSProperties;
}

export interface OmadaSceneDescriptor {
  id: string;
  componentName: string;
  title: string;
  domain: string;
  steps: readonly string[];
  anchors: readonly string[];
  featuredModels: readonly string[];
}

/**
 * Machine-readable manifest of all 9 deterministic Omada Controller v6.4 Scene models
 * for downstream Remotion (`omada-reel`) camera-target and storyboard discovery.
 */
export const OMADA_SCENE_MANIFEST: readonly OmadaSceneDescriptor[] = [
  {
    id: 'site-health-hero',
    componentName: 'SiteHealthHeroScene',
    title: 'Site Health Hero Dashboard',
    domain: 'Dashboard & Telemetry',
    steps: ['overview', 'degraded', 'optimized'],
    anchors: [
      'site-health.header',
      'site-health.gauge',
      'site-health.radar',
      'site-health.trend',
      'site-health.devices',
      'site-health.spectrum',
      'site-health.wan-chart',
    ],
    featuredModels: ['ER8411', 'SG6654XHP', 'EAP783', 'DS-P7001-08'],
  },
  {
    id: 'topology-blast-radius',
    componentName: 'TopologyBlastRadiusScene',
    title: 'Topology & Blast-Radius Isolation',
    domain: 'Topology & AI Diagnostics',
    steps: ['normal', 'anomaly-detected', 'isolated', 'healed'],
    anchors: [
      'topology.header',
      'topology.blast-banner',
      'topology.canvas',
      'topology.inspector-card',
    ],
    featuredModels: ['ER8411', 'SG6654XHP', 'DS-P7001-08', 'EAP783', 'VIGI C540'],
  },
  {
    id: 'device-port-inspector',
    componentName: 'DevicePortInspectorScene',
    title: 'Device Inventory & 2-Stage Port Inspector',
    domain: 'Devices & Switching',
    steps: ['inventory', 'quick-drawer', 'expanded-ports'],
    anchors: [
      'port-inspector.table',
      'port-inspector.row.sg6654xhp',
      'port-inspector.drawer',
      'port-inspector.port-graphic',
      'port-inspector.stage-toggle',
    ],
    featuredModels: ['ER8411', 'SG6654XHP', 'EAP783', 'DS-P7001-08', 'VIGI NVR2016H-16MP'],
  },
  {
    id: 'wifi7-mlo-config',
    componentName: 'Wifi7MloConfigScene',
    title: 'Wi-Fi 7 MLO & 6 GHz 320 MHz Configuration',
    domain: 'Wireless & Hotspot',
    steps: ['baseline', 'enable-6ghz', 'enable-mlo', 'applied'],
    anchors: [
      'wifi7.shell',
      'wifi7.ssid-input',
      'wifi7.bands',
      'wifi7.mlo-switch',
      'wifi7.width-select',
      'wifi7.mlo-card',
    ],
    featuredModels: ['EAP783', 'EAP773'],
  },
  {
    id: 'ai-intelli-recover',
    componentName: 'AiIntelliRecoverScene',
    title: 'AI Anomaly Attribution & IntelliRecover PoE Self-Healing',
    domain: 'Intelligent O&M',
    steps: ['incident', 'diagnosing', 'poe-cycling', 'recovered'],
    anchors: [
      'ai-recover.incident',
      'ai-recover.panel',
      'ai-recover.progress',
      'ai-recover.telemetry',
    ],
    featuredModels: ['SG6654XHP', 'EAP783', 'VIGI C540'],
  },
  {
    id: 'ai-rf-optimization',
    componentName: 'AiRfOptimizationScene',
    title: 'AI WLAN Optimization & Batch Provisioning',
    domain: 'AI RF Planning',
    steps: ['scan-ready', 'plan-ready', 'applying', 'completed'],
    anchors: [
      'ai-rf.header',
      'ai-rf.plan-card',
      'ai-rf.experience-delta',
      'ai-rf.batch-notification',
    ],
    featuredModels: ['EAP783', 'EAP773'],
  },
  {
    id: 'olt-pon-management',
    componentName: 'OltPonManagementScene',
    title: 'GPON / XGS-PON OLT & Optical DDM Monitoring',
    domain: 'Optical Networking (v6.4)',
    steps: ['overview', 'attenuation-warning', 'onu-detail', 'balanced'],
    anchors: [
      'olt-pon.overview',
      'olt-pon.dbm-ruler',
      'olt-pon.port-grid',
      'olt-pon.onu-table',
    ],
    featuredModels: ['DS-P7001-08', 'DS-P8000-X2', 'XN020-G3v'],
  },
  {
    id: 'zone-acl-policy',
    componentName: 'ZoneAclPolicyScene',
    title: 'Zone-Based ACL Source → Policy → Destination Builder',
    domain: 'Network Security',
    steps: ['draft', 'source-selected', 'policy-deny', 'bound'],
    anchors: [
      'zone-acl.editor',
      'zone-acl.policy-switch',
      'zone-acl.builder',
      'zone-acl.binding',
    ],
    featuredModels: ['ER8411', 'SG6654XHP'],
  },
  {
    id: 'vigi-openapi-ecosystem',
    componentName: 'VigiOpenApiEcosystemScene',
    title: 'Omada Guard VIGI Convergence & OpenAPI Scopes',
    domain: 'Surveillance & Open Ecosystem (v6.4)',
    steps: ['overview', 'ipc-isolated', 'apikey-issued'],
    anchors: [
      'ecosystem.vigi-strip',
      'ecosystem.openapi-card',
      'ecosystem.batch-notification',
    ],
    featuredModels: ['VIGI C540', 'VIGI C385', 'VIGI NVR2016H-16MP', 'SG6654XHP'],
  },
];

export function getReelFocusProps(
  anchorId: string,
  focusRegion?: string,
): {
  'data-reel-anchor': string;
  'data-reel-focused'?: 'true';
  style?: React.CSSProperties;
} {
  const isFocused = Boolean(focusRegion && focusRegion === anchorId);
  return {
    'data-reel-anchor': anchorId,
    ...(isFocused
      ? {
          'data-reel-focused': 'true' as const,
          style: {
            outline: '2px solid var(--omada-brand)',
            outlineOffset: '3px',
            borderRadius: '8px',
          },
        }
      : {}),
  };
}

export interface SceneShellWrapperProps {
  sceneId: string;
  activeStep: string;
  focusRegion?: string;
  withShell?: boolean;
  activeNavKey: string;
  siteName?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const SceneShellWrapper: React.FC<SceneShellWrapperProps> = ({
  sceneId,
  activeStep,
  focusRegion,
  withShell = true,
  activeNavKey,
  siteName = 'Headquarters Campus — SF',
  className = '',
  style,
  children,
}) => {
  const content = (
    <div
      data-reel-scene={sceneId}
      data-reel-step={activeStep}
      data-reel-focus={focusRegion ?? ''}
      className={className}
      style={
        withShell
          ? { padding: '20px 44px 24px 24px', ...style }
          : {
              padding: '20px 24px 24px 24px',
              backgroundColor: 'var(--omada-bg-page)',
              color: 'var(--omada-text-primary)',
              ...style,
            }
      }
    >
      {children}
    </div>
  );

  if (!withShell) {
    return content;
  }

  return (
    <SEmulatorShell
      activeKey={activeNavKey}
      onSelect={() => {}}
      controllerName={siteName}
      activeSite="hq"
      showQuickDrawerHandle
    >
      {content}
    </SEmulatorShell>
  );
};
