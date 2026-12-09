import React from 'react';
import { SBatchResultNotification } from '../blocks/SBatchResultNotification';
import {
  SAiRfChannelPlanCard,
  type SAiRfBandFilter,
} from '../components/SAiRfChannelPlanCard';
import { STag } from '../components/STag';
import { SPageHeader } from '../layout/SPageHeader';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type AiRfOptimizationStep =
  | 'scan-ready'
  | 'plan-ready'
  | 'applying'
  | 'completed';

export interface AiRfOptimizationSceneProps extends OmadaSceneBaseProps {
  /** Storyboard step controlling plan state and batch provisioning toast. */
  activeStep?: AiRfOptimizationStep;
  /** Active radio band filter pill. */
  selectedBand?: SAiRfBandFilter;
  /** Provisioning progress percentage (`0..100`) when `activeStep === 'applying'`. */
  batchProgress?: number;
  /** Optional highlighted AP key. */
  highlightedRowKey?: string;
}

/**
 * Deterministic Omada Controller v6.4 AI WLAN Optimization (`AIRFPlanning`) & Batch Provisioning scene.
 */
export const AiRfOptimizationScene: React.FC<AiRfOptimizationSceneProps> = ({
  agentId,
  activeStep = 'plan-ready',
  selectedBand = 'all',
  batchProgress = 66,
  highlightedRowKey,
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const isApplied = activeStep === 'completed';
  const showBatchCard = activeStep === 'applying' || activeStep === 'completed';
  const processedCount = Math.max(1, Math.min(36, Math.round((batchProgress / 100) * 36)));

  const headerFocus = getReelFocusProps('ai-rf.header', focusRegion);
  const planFocus = getReelFocusProps('ai-rf.plan-card', focusRegion);
  const batchFocus = getReelFocusProps('ai-rf.batch-notification', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="ai-rf-optimization"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="wlan"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div
        className="flex flex-col gap-4"
        data-agent-scene={agentId ?? 'scene.aiRfOptimization'}
        data-highlighted-row={highlightedRowKey ?? ''}
      >
        <div {...headerFocus}>
          <SPageHeader
            title="AI WLAN Optimization"
            description="Global spectrum scan, co-channel interference elimination, and automatic Tx power balancing"
            extra={
              <STag color={isApplied ? 'green' : 'blue'}>
                {activeStep === 'scan-ready'
                  ? 'Ready to Scan 36 APs'
                  : activeStep === 'applying'
                    ? 'Applying Channel Plan...'
                    : activeStep === 'completed'
                      ? 'Experience Index +30%'
                      : 'Optimization Plan Ready'}
              </STag>
            }
          />
        </div>

        <div {...planFocus}>
          <SAiRfChannelPlanCard
            agentId={agentId ? `${agentId}.plan` : undefined}
            selectedBand={selectedBand}
            applied={isApplied}
            previousIndex={64}
            optimizedIndex={94}
          />
        </div>

        <div className="flex justify-end" {...batchFocus}>
          {showBatchCard ? (
            <SBatchResultNotification
              agentId={agentId ? `${agentId}.batch` : undefined}
              operationName="AI WLAN Optimization"
              status={activeStep === 'applying' ? 'processing' : 'completed'}
              processedCount={processedCount}
              totalCount={36}
              results={[
                { key: '1', name: 'EAP783-Atrium-01', deviceType: 'ap', result: 'success' },
                { key: '2', name: 'EAP783-Boardroom', deviceType: 'ap', result: 'success' },
                { key: '3', name: 'EAP773-Lobby-East', deviceType: 'ap', result: 'success' },
                { key: '4', name: 'EAP772-WestWing', deviceType: 'ap', result: 'success' },
              ]}
            />
          ) : (
            <div className="rounded-md border border-dashed border-[var(--omada-border-divider)] px-4 py-2 text-xs text-[var(--omada-text-secondary)]">
              Click Apply Recommended Settings to push optimized 2.4 / 5 / 6 GHz profiles across 36 APs.
            </div>
          )}
        </div>
      </div>
    </SceneShellWrapper>
  );
};
