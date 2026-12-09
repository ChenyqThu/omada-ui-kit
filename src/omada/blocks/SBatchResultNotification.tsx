import React, { useMemo } from 'react';
import { useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import { SButton } from '../components/SButton';
import { SProgress } from '../components/SProgress';
import { SDeviceIcon, type OmadaDeviceType } from '../icons/OmadaLogo';

export type SBatchResultStatus = 'processing' | 'completed';

export interface SBatchResultItem {
  key: string;
  name: string;
  mac?: string;
  deviceType?: OmadaDeviceType;
  result: 'success' | 'failed';
  reason?: string;
}

export interface SBatchResultNotificationProps {
  /** Optional Agent Bridge control identifier. */
  agentId?: string;
  /** Human-readable batch operation title (e.g. `"Batch Firmware Upgrade"` or `"Apply AI RF Plan"`). */
  operationName: string;
  /** Current lifecycle state (`'processing'` shows progress bar; `'completed'` groups Failed & Successful devices). */
  status: SBatchResultStatus;
  /** Completed item count while `status === 'processing'`. */
  processedCount?: number;
  /** Total item count while `status === 'processing'`. */
  totalCount?: number;
  /** Individual device execution outcomes displayed when `status === 'completed'`. */
  results?: readonly SBatchResultItem[];
  /** Maximum rows shown per outcome group before displaying `...` overflow (default `5`). */
  maxPreviewItems?: number;
  /** Invoked when clicking the top-right dismiss icon. */
  onClose?: () => void;
  /** Invoked when clicking the bottom `View Details` action link. */
  onViewDetails?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Omada Controller v6.4 Batch Provisioning / Execution Result Notification card (`BatchResultNotification`).
 * Shows live progress while `status="processing"` and grouped `Failed (N)` / `Successful (M)` device summaries once `status="completed"`.
 */
export const SBatchResultNotification: React.FC<SBatchResultNotificationProps> = ({
  agentId,
  operationName,
  status,
  processedCount = 0,
  totalCount = 0,
  results = [],
  maxPreviewItems = 5,
  onClose,
  onViewDetails,
  className = '',
  style,
}) => {
  const failedItems = useMemo(
    () => results.filter((item) => item.result === 'failed'),
    [results],
  );
  const successItems = useMemo(
    () => results.filter((item) => item.result === 'success'),
    [results],
  );

  const effectiveTotal = totalCount > 0 ? totalCount : results.length;
  const effectiveProcessed =
    status === 'completed' ? effectiveTotal : Math.min(processedCount, effectiveTotal);
  const percent =
    effectiveTotal > 0 ? Math.round((effectiveProcessed / effectiveTotal) * 100) : 0;

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: operationName,
          value: status,
          meta: {
            status,
            processedCount: effectiveProcessed,
            totalCount: effectiveTotal,
            percent,
            successCount: successItems.length,
            failedCount: failedItems.length,
          },
          actions: {
            close: () => {
              onClose?.();
              return { closed: true };
            },
            viewDetails: () => {
              onViewDetails?.();
              return { openedDetails: true };
            },
          },
        }
      : null,
  );

  return (
    <section
      aria-label={operationName}
      data-reel-anchor="batch-result-notification"
      className={`flex w-full max-w-[400px] flex-col gap-3 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-6 text-[var(--omada-text-primary)] ${className}`.trim()}
      style={{ boxShadow: 'var(--omada-shadow-popover)', ...style }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[16px] font-semibold leading-6 text-[var(--omada-text-primary)]">
            {status === 'processing'
              ? `${operationName} (${effectiveProcessed}/${effectiveTotal})`
              : `${operationName} Result`}
          </div>
          <div className="mt-0.5 text-xs text-[var(--omada-text-secondary)] tabular-nums">
            {status === 'processing'
              ? `Provisioning ${percent}% complete`
              : `${successItems.length} succeeded · ${failedItems.length} failed`}
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            aria-label="Close batch notification"
            onClick={onClose}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field)] hover:text-[var(--omada-text-primary)]"
          >
            <SIcon name="close" size={16} />
          </button>
        )}
      </div>

      {status === 'processing' ? (
        <div className="pt-2">
          <SProgress
            percent={percent}
            status="active"
            showInfo={false}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-[var(--omada-text-secondary)] tabular-nums">
            <span>Applying configuration to managed devices</span>
            <span>
              {effectiveProcessed} / {effectiveTotal}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 pt-1">
          {failedItems.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--omada-text-primary)] tabular-nums">
                <span
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: 'var(--omada-color-error)' }}
                />
                <span>Failed ({failedItems.length})</span>
              </div>
              <div className="flex flex-col gap-1.5 pl-3.5">
                {failedItems.slice(0, maxPreviewItems).map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-2 text-[13px] text-[var(--omada-text-primary)]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <SDeviceIcon type={item.deviceType ?? 'ap'} size={18} />
                      <span className="truncate font-medium">{item.name || item.mac}</span>
                    </span>
                    {item.reason && (
                      <span className="shrink-0 text-xs text-[var(--omada-color-error)]">
                        {item.reason}
                      </span>
                    )}
                  </div>
                ))}
                {failedItems.length > maxPreviewItems && (
                  <span className="text-[13px] text-[var(--omada-text-secondary)]">...</span>
                )}
              </div>
            </div>
          )}

          {successItems.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--omada-text-primary)] tabular-nums">
                <span
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: 'var(--omada-color-success)' }}
                />
                <span>Successful ({successItems.length})</span>
              </div>
              <div className="flex flex-col gap-1.5 pl-3.5">
                {successItems.slice(0, maxPreviewItems).map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-2 text-[13px] text-[var(--omada-text-primary)]"
                  >
                    <SDeviceIcon type={item.deviceType ?? 'ap'} size={18} />
                    <span className="truncate">{item.name || item.mac}</span>
                  </div>
                ))}
                {successItems.length > maxPreviewItems && (
                  <span className="text-[13px] text-[var(--omada-text-secondary)]">...</span>
                )}
              </div>
            </div>
          )}

          {onViewDetails && (
            <div className="flex justify-end border-t border-[var(--omada-border-divider)] pt-3">
              <SButton variant="link" size="small" onClick={onViewDetails}>
                View Details
              </SButton>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
