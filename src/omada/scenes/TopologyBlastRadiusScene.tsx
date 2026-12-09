import React, { useMemo } from 'react';
import { SCard } from '../components/SCard';
import { STag } from '../components/STag';
import {
  STopologyCanvas,
  type TopologyLayoutMode,
  type TopologyNodeData,
} from '../components/STopologyCanvas';
import { SPageHeader } from '../layout/SPageHeader';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type TopologyBlastRadiusStep =
  | 'normal'
  | 'anomaly-detected'
  | 'isolated'
  | 'healed';

export type TopologySceneTrafficPalette =
  | 'omada-emerald'
  | 'unifi-cyber'
  | 'thermal-load'
  | 'brand-accent';

export interface TopologyBlastRadiusSceneProps extends OmadaSceneBaseProps {
  /** Deterministic topology storyboard step. */
  activeStep?: TopologyBlastRadiusStep;
  /** Node ID highlighted as the blast-radius anomaly source (defaults to `'eap783-atrium'`). */
  anomalyNodeId?: string;
  /** Currently selected node ID shown in the bottom telemetry callout card. */
  selectedNodeId?: string;
  /** Horizontal or vertical tree orientation. */
  layout?: TopologyLayoutMode;
  /** Deterministic particle displacement time in seconds for frame-scrubbed reels. */
  trafficTimeSec?: number;
  /** Enable or disable WebGL2 SDF particle traffic flows (defaults to `true`). */
  showTrafficFlow?: boolean;
  /** Active traffic flow color preset. */
  trafficPalette?: TopologySceneTrafficPalette;
}

/**
 * Deterministic Omada Controller v6.4 Hierarchical Topology & Blast-Radius Isolation scene.
 * Showcases `ER8411` → `SG6654XHP` / `DS-P7001-08` → `EAP783` / `ONU` / `VIGI C540` with link-rate badges,
 * frame-scrubbable SDF traffic flows, and anomaly callouts.
 */
export const TopologyBlastRadiusScene: React.FC<TopologyBlastRadiusSceneProps> = ({
  agentId,
  activeStep = 'anomaly-detected',
  anomalyNodeId = 'eap783-atrium',
  selectedNodeId = 'sg6654xhp-core',
  layout = 'horizontal',
  trafficTimeSec,
  showTrafficFlow = true,
  trafficPalette = 'omada-emerald',
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const isFaulty = activeStep === 'anomaly-detected' || activeStep === 'isolated';

  const resolveTraffic = (
    nodeId: string,
    nominalRx: number,
    nominalTx: number,
    congestedRx = nominalRx,
    congestedTx = nominalTx,
  ) => {
    if (isFaulty && anomalyNodeId === nodeId) {
      if (activeStep === 'isolated') {
        return { rxMbps: 0, txMbps: 0, status: 'blocked' as const };
      }
      return { rxMbps: congestedRx, txMbps: congestedTx, status: 'congested' as const };
    }
    return { rxMbps: nominalRx, txMbps: nominalTx, status: 'normal' as const };
  };

  const tree = useMemo<TopologyNodeData>(
    () => ({
      id: 'internet',
      name: 'Internet (Dual 10G Fiber)',
      kind: 'internet',
      productSlug: 'internet',
      status: 'connected',
      healthBucket: 'good',
      statusDotTone: 'good',
      children: [
        {
          id: 'er8411-gw',
          name: 'ER8411-CoreGW',
          kind: 'device',
          category: 'gateway',
          productSlug: 'er8411',
          status: 'connected',
          healthBucket: 'good',
          statusDotTone: 'good',
          ip: '10.0.0.1',
          model: 'ER8411 v1.0',
          speedLabel: '10 Gbps SFP+',
          portLabel: 'WAN/LAN1',
          medium: 'fiber',
          traffic: resolveTraffic('er8411-gw', 5400, 1280, 6200, 1540),
          children: [
            {
              id: 'sg6654xhp-core',
              name: 'SG6654XHP-Agg01',
              kind: 'device',
              category: 'switch',
              productSlug: 'sg6654xhp',
              status: 'connected',
              healthBucket: activeStep === 'anomaly-detected' ? 'fair' : 'good',
              statusDotTone: activeStep === 'anomaly-detected' ? 'poor' : 'good',
              ip: '10.0.0.10',
              model: 'SG6654XHP',
              speedLabel: '25 Gbps SFP28',
              portLabel: 'Port 49',
              medium: 'mclag',
              stackCount: 2,
              poeBudget: isFaulty ? '312W / 720W' : '248W / 720W',
              traffic:
                isFaulty && anomalyNodeId === 'sg6654xhp-core'
                  ? resolveTraffic('sg6654xhp-core', 3450, 920, 4800, 1450)
                  : {
                      rxMbps: activeStep === 'isolated' ? 2100 : 3450,
                      txMbps: activeStep === 'isolated' ? 540 : 920,
                      status: activeStep === 'anomaly-detected' ? 'congested' : 'normal',
                    },
              children: [
                {
                  id: 'eap783-atrium',
                  name: 'EAP783-Atrium-01',
                  kind: 'device',
                  category: 'ap',
                  productSlug: 'eap783',
                  status: isFaulty && anomalyNodeId === 'eap783-atrium' ? 'disconnected' : 'connected',
                  healthBucket: isFaulty && anomalyNodeId === 'eap783-atrium' ? 'poor' : 'good',
                  statusDotTone: isFaulty && anomalyNodeId === 'eap783-atrium' ? 'poor' : 'good',
                  ip: '10.0.10.21',
                  model: 'EAP783 Wi-Fi 7',
                  speedLabel: '10 Gbps PoE++',
                  portLabel: 'Port 12',
                  medium: 'wired',
                  poe: true,
                  showLinkAlertBadge: isFaulty && anomalyNodeId === 'eap783-atrium',
                  linkDashed: activeStep === 'isolated',
                  traffic: resolveTraffic('eap783-atrium', 1840, 420, 2380, 610),
                },
                {
                  id: 'vigi-c540-gate',
                  name: 'VIGI-C540-NorthGate',
                  kind: 'device',
                  category: 'ap',
                  productSlug: 'vigi-ipc-c540',
                  status: isFaulty && anomalyNodeId === 'vigi-c540-gate' ? 'disconnected' : 'connected',
                  healthBucket: isFaulty && anomalyNodeId === 'vigi-c540-gate' ? 'poor' : 'good',
                  statusDotTone: isFaulty && anomalyNodeId === 'vigi-c540-gate' ? 'poor' : 'good',
                  ip: '10.40.0.21',
                  model: 'VIGI C540',
                  speedLabel: '100 Mbps PoE+',
                  portLabel: 'Port 19',
                  medium: 'wired',
                  poe: true,
                  traffic: resolveTraffic('vigi-c540-gate', 48, 12, 88, 24),
                },
              ],
            },
            {
              id: 'olt-core',
              name: 'DS-P7001-08-OLT',
              kind: 'device',
              category: 'olt',
              productSlug: 'ds-p7001-08',
              status: isFaulty && anomalyNodeId === 'olt-core' ? 'disconnected' : 'connected',
              healthBucket: isFaulty && anomalyNodeId === 'olt-core' ? 'poor' : 'good',
              statusDotTone: isFaulty && anomalyNodeId === 'olt-core' ? 'poor' : 'good',
              ip: '10.0.0.30',
              model: 'DS-P7001-08',
              speedLabel: '10 Gbps SFP+',
              portLabel: 'Uplink 1',
              medium: 'fiber',
              traffic: resolveTraffic('olt-core', 1920, 460, 2640, 680),
              children: [
                {
                  id: 'onu-floor3',
                  name: 'ONU-Floor3-Suite',
                  kind: 'device',
                  category: 'switch',
                  productSlug: 'onu-xn020-g3v',
                  status: isFaulty && anomalyNodeId === 'onu-floor3' ? 'disconnected' : 'connected',
                  healthBucket: isFaulty && anomalyNodeId === 'onu-floor3' ? 'poor' : 'good',
                  statusDotTone: isFaulty && anomalyNodeId === 'onu-floor3' ? 'poor' : 'good',
                  ip: '10.20.3.14',
                  model: 'XN020-G3v',
                  speedLabel: 'GPON 2.5G / -17.4 dBm',
                  portLabel: 'PON 0/1',
                  medium: 'fiber',
                  traffic: resolveTraffic('onu-floor3', 860, 210, 1240, 320),
                },
              ],
            },
          ],
        },
      ],
    }),
    [activeStep, anomalyNodeId, isFaulty],
  );

  const headerFocus = getReelFocusProps('topology.header', focusRegion);
  const bannerFocus = getReelFocusProps('topology.blast-banner', focusRegion);
  const canvasFocus = getReelFocusProps('topology.canvas', focusRegion);
  const inspectorFocus = getReelFocusProps('topology.inspector-card', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="topology-blast-radius"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="map"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div className="flex flex-col gap-4" data-agent-scene={agentId ?? 'scene.topologyBlastRadius'}>
        <div {...headerFocus}>
          <SPageHeader
            title="Network Topology & Blast Radius"
            description="End-to-end 10G core, GPON OLT, Wi-Fi 7 MLO, and VIGI surveillance link visibility"
            extra={
              <div className="flex items-center gap-2">
                <STag color={isFaulty ? 'red' : 'green'}>
                  {activeStep === 'anomaly-detected'
                    ? 'Anomaly Detected: Port 12 PoE Fault'
                    : activeStep === 'isolated'
                      ? 'Fault Isolated · Zero Upstream Impact'
                      : activeStep === 'healed'
                        ? 'Auto-Healed via IntelliRecover'
                        : 'Nominal Topology'}
                </STag>
              </div>
            }
          />
        </div>

        <div
          {...bannerFocus}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] px-4 py-3 text-xs tabular-nums"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-[var(--omada-text-primary)]">
              Blast Radius Scope:
            </span>
            <STag color={isFaulty ? 'red' : 'green'}>
              {isFaulty ? '1 Edge AP Affected (42 Clients Roamed)' : '0 Affected Nodes'}
            </STag>
            <STag color="blue">10G Core Link: 100% Healthy</STag>
            <STag color="green">GPON OLT PON 0/1: -17.4 dBm</STag>
          </div>
          <span className="text-[var(--omada-text-secondary)]">
            Focus Node: <strong className="text-[var(--omada-text-primary)]">{selectedNodeId}</strong>
          </span>
        </div>

        <div {...canvasFocus}>
          <SCard padding="none">
            <STopologyCanvas
              root={tree}
              layout={layout}
              showTrafficFlow={showTrafficFlow}
              trafficPalette={trafficPalette}
              trafficTimeSec={trafficTimeSec}
              displayOptions={{
                showLinkLabels: true,
                showClients: false,
                showController: false,
                showHealthStatus: true,
                showTrafficFlow,
              }}
            />
          </SCard>
        </div>

        <div {...inspectorFocus}>
          <SCard title="Active Link Rate & Path Verification">
            <div className="grid grid-cols-1 gap-3 text-xs tabular-nums md:grid-cols-3">
              <div className="rounded-md bg-[var(--omada-bg-field)] p-3">
                <div className="text-[var(--omada-text-secondary)]">Core Uplink (ER8411 → SG6654XHP)</div>
                <div className="mt-1 text-sm font-semibold text-[var(--omada-brand-text)]">
                  25 Gbps SFP28 · 0.00% Loss
                </div>
              </div>
              <div className="rounded-md bg-[var(--omada-bg-field)] p-3">
                <div className="text-[var(--omada-text-secondary)]">Optical Distribution (DS-P7001-08)</div>
                <div className="mt-1 text-sm font-semibold text-[var(--omada-text-primary)]">
                  GPON 1:64 · 58/64 ONUs Online
                </div>
              </div>
              <div className="rounded-md bg-[var(--omada-bg-field)] p-3">
                <div className="text-[var(--omada-text-secondary)]">Edge Access ({anomalyNodeId})</div>
                <div
                  className="mt-1 text-sm font-semibold"
                  style={{
                    color: isFaulty ? 'var(--omada-color-error)' : 'var(--omada-brand-text)',
                  }}
                >
                  {isFaulty ? 'PoE++ Port 12 Unresponsive' : '10 Gbps PoE++ · 28.4 W Active'}
                </div>
              </div>
            </div>
          </SCard>
        </div>
      </div>
    </SceneShellWrapper>
  );
};
