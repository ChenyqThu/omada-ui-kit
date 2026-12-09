import React, { useMemo } from 'react';
import { SCard } from '../components/SCard';
import { SLineChart } from '../components/SChart';
import { SIncidentCard } from '../components/SIncidentCard';
import {
  SIntelliRecoverPanel,
  type SIntelliRecoverStage,
} from '../components/SIntelliRecoverPanel';
import { SProgress } from '../components/SProgress';
import { STag } from '../components/STag';
import { SPageHeader } from '../layout/SPageHeader';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type AiIntelliRecoverStep =
  | 'incident'
  | 'diagnosing'
  | 'poe-cycling'
  | 'recovered';

export interface AiIntelliRecoverSceneProps extends OmadaSceneBaseProps {
  /** Storyboard step driving incident status, IntelliRecover stage, and telemetry rebound. */
  activeStep?: AiIntelliRecoverStep;
  /** Optional highlighted monitored PoE device key. */
  highlightedRowKey?: string;
  /** Optional `0..100` progress percentage while `activeStep === 'poe-cycling'`. */
  recoveryProgress?: number;
  /** Fine-grained telemetry readout overrides. */
  telemetrySnapshot?: {
    packetLossPct?: number;
    latencyMs?: number;
    poeDrawWatts?: number;
  };
}

/**
 * Deterministic Omada Controller v6.4 AI Incident Attribution → IntelliRecover PoE Self-Healing scene.
 */
export const AiIntelliRecoverScene: React.FC<AiIntelliRecoverSceneProps> = ({
  agentId,
  activeStep = 'poe-cycling',
  highlightedRowKey = 'eap783-atrium',
  recoveryProgress,
  telemetrySnapshot,
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const stage: SIntelliRecoverStage =
    activeStep === 'incident'
      ? 'monitoring'
      : activeStep === 'diagnosing'
        ? 'fault-detected'
        : activeStep === 'poe-cycling'
          ? 'poe-cycling'
          : 'recovered';

  const effectiveProgress =
    recoveryProgress ??
    (activeStep === 'recovered'
      ? 100
      : activeStep === 'poe-cycling'
        ? 68
        : activeStep === 'diagnosing'
          ? 24
          : 0);

  const packetLoss =
    telemetrySnapshot?.packetLossPct ??
    (activeStep === 'recovered' ? 0.02 : activeStep === 'poe-cycling' ? 14.5 : 38.2);
  const latency =
    telemetrySnapshot?.latencyMs ??
    (activeStep === 'recovered' ? 2.1 : activeStep === 'poe-cycling' ? 18.4 : 84.0);
  const poeDraw =
    telemetrySnapshot?.poeDrawWatts ??
    (activeStep === 'poe-cycling' ? 0.0 : 28.4);

  const latencySeries = useMemo(
    () =>
      activeStep === 'recovered'
        ? [3.2, 4.1, 84.0, 62.0, 18.4, 2.4, 2.1]
        : activeStep === 'poe-cycling'
          ? [3.2, 4.1, 84.0, 78.0, 42.0, 18.4, 14.0]
          : [3.2, 4.1, 24.0, 52.0, 74.0, 84.0, 88.0],
    [activeStep],
  );

  const incidentFocus = getReelFocusProps('ai-recover.incident', focusRegion);
  const panelFocus = getReelFocusProps('ai-recover.panel', focusRegion);
  const progressFocus = getReelFocusProps('ai-recover.progress', focusRegion);
  const telemetryFocus = getReelFocusProps('ai-recover.telemetry', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="ai-intelli-recover"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="intelli-recover"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div className="flex flex-col gap-4" data-agent-scene={agentId ?? 'scene.aiIntelliRecover'}>
        <SPageHeader
          title="Intelligent O&M · AI Attribution & IntelliRecover"
          description="Automated root-cause localization and zero-touch PoE++ power-cycle recovery"
          extra={
            <STag color={activeStep === 'recovered' ? 'green' : 'orange'}>
              {activeStep === 'recovered'
                ? 'Service Restored (18s MTTR)'
                : `Active Phase: ${activeStep}`}
            </STag>
          }
        />

        <div {...incidentFocus}>
          <SIncidentCard
            agentId={agentId ? `${agentId}.incident` : undefined}
            incidentId="INC-6402"
            title="EAP783-Atrium-01 Heartbeat Missed & PoE++ Power Fault"
            category="Wireless & PoE"
            severity={activeStep === 'recovered' ? 'info' : 'critical'}
            status={activeStep === 'recovered' ? 'resolved' : 'ongoing'}
            occurrences={3}
            affectedDevices={1}
            affectedClients={activeStep === 'recovered' ? 0 : 42}
            lastOccurred="12:04:18 UTC"
            rootCause="Downstream 802.3bt PoE++ negotiation stalled on SG6654XHP Port 12, causing EAP783-Atrium-01 management heartbeat loss."
            recommendation="Trigger IntelliRecover PoE power cycle (15s interval) to restore AP link without on-site dispatch."
            topologyChain={[
              { key: 'gw', name: 'ER8411-CoreGW', model: 'ER8411', role: 'gateway', productSlug: 'er8411', status: 'normal', metricLabel: '10G OK' },
              { key: 'sw', name: 'SG6654XHP-Agg01', model: 'Port 12', role: 'switch', productSlug: 'sg6654xhp', status: activeStep === 'recovered' ? 'normal' : 'degraded', metricLabel: `${poeDraw.toFixed(1)}W` },
              { key: 'ap', name: 'EAP783-Atrium-01', model: 'EAP783', role: 'ap', productSlug: 'eap783', status: activeStep === 'recovered' ? 'normal' : 'offline', metricLabel: activeStep === 'recovered' ? 'Online' : 'Offline' },
            ]}
          />
        </div>

        <div {...panelFocus}>
          <SIntelliRecoverPanel
            agentId={agentId ? `${agentId}.panel` : undefined}
            enabled
            activeStage={stage}
            devices={[
              {
                key: highlightedRowKey,
                name: 'EAP783-Atrium-01',
                model: 'EAP783',
                productSlug: 'eap783',
                uplinkPort: 'SG6654XHP · Port 12',
                poeWatts: poeDraw,
                status:
                  activeStep === 'recovered'
                    ? 'recovered'
                    : activeStep === 'poe-cycling'
                      ? 'cycling'
                      : 'faulty',
                lastRecoveryText: activeStep === 'recovered' ? 'Restored in 18s' : 'Auto reboot queued',
              },
              {
                key: 'vigi-c540-gate',
                name: 'VIGI-C540-NorthGate',
                model: 'VIGI C540',
                productSlug: 'vigi-ipc-c540',
                uplinkPort: 'SG6654XHP · Port 19',
                poeWatts: 9.2,
                status: 'monitoring',
                lastRecoveryText: 'Healthy · 14d uptime',
              },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5" {...progressFocus}>
            <SCard title="Recovery Sequence Telemetry">
              <div className="flex flex-col gap-3 tabular-nums">
                <SProgress
                  percent={effectiveProgress}
                  status={activeStep === 'recovered' ? 'success' : 'active'}
                />
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded bg-[var(--omada-bg-field)] p-2.5">
                    <div className="text-[var(--omada-text-secondary)]">Packet Loss</div>
                    <div className="mt-1 text-sm font-semibold text-[var(--omada-text-primary)]">
                      {packetLoss.toFixed(2)}%
                    </div>
                  </div>
                  <div className="rounded bg-[var(--omada-bg-field)] p-2.5">
                    <div className="text-[var(--omada-text-secondary)]">Avg Latency</div>
                    <div className="mt-1 text-sm font-semibold text-[var(--omada-text-primary)]">
                      {latency.toFixed(1)} ms
                    </div>
                  </div>
                  <div className="rounded bg-[var(--omada-bg-field)] p-2.5">
                    <div className="text-[var(--omada-text-secondary)]">Port 12 PoE</div>
                    <div className="mt-1 text-sm font-semibold text-[var(--omada-brand-text)]">
                      {poeDraw.toFixed(1)} W
                    </div>
                  </div>
                </div>
              </div>
            </SCard>
          </div>
          <div className="lg:col-span-7" {...telemetryFocus}>
            <SCard title="AP Ping Latency Recovery Trend (ms)">
              <SLineChart
                height={170}
                xData={['12:00', '12:02', '12:04', '12:05', '12:06', '12:07', '12:08']}
                yUnit="ms"
                series={[{ name: 'EAP783-Atrium-01 RTT', data: latencySeries, area: true }]}
              />
            </SCard>
          </div>
        </div>
      </div>
    </SceneShellWrapper>
  );
};
