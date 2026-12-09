import React from 'react';
import { SBatchResultNotification } from '../blocks/SBatchResultNotification';
import { SOpenApiScopeCard } from '../blocks/SOpenApiScopeCard';
import { SVigiConvergenceStrip } from '../components/SVigiConvergenceStrip';
import { STag } from '../components/STag';
import { SPageHeader } from '../layout/SPageHeader';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type VigiOpenApiEcosystemStep =
  | 'overview'
  | 'ipc-isolated'
  | 'apikey-issued';

export interface VigiOpenApiEcosystemSceneProps extends OmadaSceneBaseProps {
  /** Storyboard step (`'overview'` | `'ipc-isolated'` | `'apikey-issued'`). */
  activeStep?: VigiOpenApiEcosystemStep;
  /** Explicit override for `Port Isolation for IPCs`. */
  portIsolationEnabled?: boolean;
  /** Visibility & progress state of the Surveillance VLAN batch notification. */
  batchStatus?: 'hidden' | 'processing' | 'completed';
}

/**
 * Deterministic Omada Controller v6.4 VIGI Surveillance Convergence & OpenAPI Ecosystem scene.
 */
export const VigiOpenApiEcosystemScene: React.FC<VigiOpenApiEcosystemSceneProps> = ({
  agentId,
  activeStep = 'apikey-issued',
  portIsolationEnabled,
  batchStatus,
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const effectiveIsolation =
    portIsolationEnabled ?? activeStep !== 'overview';
  const effectiveBatchStatus =
    batchStatus ?? (activeStep === 'ipc-isolated' ? 'processing' : activeStep === 'apikey-issued' ? 'completed' : 'hidden');

  const vigiFocus = getReelFocusProps('ecosystem.vigi-strip', focusRegion);
  const openApiFocus = getReelFocusProps('ecosystem.openapi-card', focusRegion);
  const batchFocus = getReelFocusProps('ecosystem.batch-notification', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="vigi-openapi-ecosystem"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="devices"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div className="flex flex-col gap-4" data-agent-scene={agentId ?? 'scene.vigiOpenApi'}>
        <SPageHeader
          title="Omada Guard Convergence & OpenAPI Platform"
          description="Unified VIGI IPC/NVR port protection paired with scoped v6.4 OpenAPI automation credentials"
          extra={
            <STag color="green">
              {activeStep === 'apikey-issued'
                ? 'OpenAPI v3 + Guard Synced'
                : effectiveIsolation
                  ? 'IPC Port Isolation Active'
                  : '24 IPCs · 2 NVRs Online'}
            </STag>
          }
        />

        <div {...vigiFocus}>
          <SVigiConvergenceStrip
            agentId={agentId ? `${agentId}.vigi` : undefined}
            portIsolationEnabled={effectiveIsolation}
            flowControlEnabled
            surveillanceVlan={40}
            poeExtendPorts={4}
            onRescanIpcs={() => {}}
            onLaunchVms={() => {}}
          />
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7" {...openApiFocus}>
            <SOpenApiScopeCard
              agentId={agentId ? `${agentId}.openapi` : undefined}
              appName="Campus NetOps & VMS Automator"
              mode="api-key"
              clientId="omd_app_64c8f29e01"
              validity="1 Year"
              enabled
              dailyCallsUsed={activeStep === 'apikey-issued' ? 24180 : 12400}
              dailyCallsLimit={50000}
              scopes={[
                {
                  key: 'network',
                  module: 'Omada Network',
                  access: 'full-access',
                  description: 'Site inventory, AI RF optimization & ACL automation',
                },
                {
                  key: 'guard',
                  module: 'Omada Guard',
                  access: activeStep === 'apikey-issued' ? 'full-access' : 'view-only',
                  description: 'VIGI IPC/NVR telemetry, recordings & alert webhooks',
                },
              ]}
              onRotateKey={() => {}}
            />
          </div>

          <div className="lg:col-span-5" {...batchFocus}>
            {effectiveBatchStatus !== 'hidden' ? (
              <SBatchResultNotification
                agentId={agentId ? `${agentId}.batch` : undefined}
                operationName="Surveillance VLAN 40 & Port Isolation"
                status={effectiveBatchStatus}
                processedCount={18}
                totalCount={24}
                results={[
                  { key: 'c1', name: 'VIGI-C540-LobbySouth', deviceType: 'ipc', result: 'success' },
                  { key: 'c2', name: 'VIGI-C385-LoadingDock', deviceType: 'ipc', result: 'success' },
                  { key: 'c3', name: 'VIGI-NVR-SecurityCore', deviceType: 'nvr', result: 'success' },
                ]}
              />
            ) : (
              <div className="rounded-lg border border-dashed border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-5 text-xs text-[var(--omada-text-secondary)]">
                Enable Port Isolation for IPCs to push Surveillance VLAN 40 settings across VIGI switch ports.
              </div>
            )}
          </div>
        </div>
      </div>
    </SceneShellWrapper>
  );
};
