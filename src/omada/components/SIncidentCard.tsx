import React from 'react';
import { useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import { SProductImage } from '../assets/SProductImage';
import type { OmadaProductName } from '../assets/assetsManifest';
import { useControllableState, useRovingFocus } from '../behaviors';
import { SDeviceIcon, type OmadaDeviceType } from '../icons/OmadaLogo';
import { SButton } from './SButton';
import { STag } from './STag';

export type SIncidentSeverity = 'critical' | 'error' | 'warning' | 'info';
export type SIncidentResolutionStatus = 'ongoing' | 'resolved' | 'ignored';

export interface SIncidentTopologyHop {
  key: string;
  name: string;
  model?: string;
  role: 'gateway' | 'switch' | 'ap' | 'olt' | 'onu' | 'ipc';
  productSlug?: OmadaProductName;
  status?: 'normal' | 'degraded' | 'offline';
  metricLabel?: string;
}

export interface SIncidentCardProps {
  /** Optional Agent Bridge control identifier. */
  agentId?: string;
  /** Stable incident reference ID (e.g. `'INC-6402'`). */
  incidentId?: string;
  /** Incident summary headline. */
  title: React.ReactNode;
  /** Domain category badge (e.g. `'Wireless'`, `'PoE & Switching'`, `'Optical GPON'`). */
  category?: string;
  /** Severity tier determining the semantic accent indicator. */
  severity?: SIncidentSeverity;
  /** Controlled resolution lifecycle state. */
  status?: SIncidentResolutionStatus;
  defaultStatus?: SIncidentResolutionStatus;
  onStatusChange?: (next: SIncidentResolutionStatus) => void;
  /** Primary root-cause attribution statement. */
  rootCause: React.ReactNode;
  /** Recommended remediation guidance. */
  recommendation?: React.ReactNode;
  /** Total occurrence count for this incident signature. */
  occurrences?: number;
  /** Human-readable last seen timestamp. */
  lastOccurred?: string;
  /** Affected managed device count. */
  affectedDevices?: number;
  /** Affected client count. */
  affectedClients?: number;
  /** Blast-radius micro-topology chain from gateway down to faulty edge node. */
  topologyChain?: readonly SIncidentTopologyHop[];
  /** Invoked when an operator selects or inspects a hop in the blast-radius chain. */
  onInspectHop?: (hopKey: string) => void;
  /** Invoked on Resolve / Ignore / Reopen actions. */
  onAction?: (action: 'resolve' | 'ignore' | 'reopen') => void;
  className?: string;
  style?: React.CSSProperties;
}

const SEVERITY_META: Record<
  SIncidentSeverity,
  { label: string; tagColor: 'red' | 'orange' | 'blue'; barColor: string }
> = {
  critical: { label: 'Critical', tagColor: 'red', barColor: 'var(--omada-color-error)' },
  error: { label: 'Major', tagColor: 'orange', barColor: 'var(--omada-color-warning)' },
  warning: { label: 'Warning', tagColor: 'orange', barColor: 'var(--omada-color-warning-minor)' },
  info: { label: 'Info', tagColor: 'blue', barColor: 'var(--omada-color-info)' },
};

const STATUS_META: Record<
  SIncidentResolutionStatus,
  { label: string; tagColor: 'orange' | 'green' | 'grey' }
> = {
  ongoing: { label: 'Ongoing', tagColor: 'orange' },
  resolved: { label: 'Resolved', tagColor: 'green' },
  ignored: { label: 'Ignored', tagColor: 'grey' },
};

const ROLE_TO_DEVICE_ICON: Record<SIncidentTopologyHop['role'], OmadaDeviceType> = {
  gateway: 'gateway',
  switch: 'switch',
  ap: 'ap',
  olt: 'olt',
  onu: 'switch',
  ipc: 'ipc',
};

/**
 * Omada Controller v6.4 Intelligent O&M Incident Attribution Card (`abnormal` / `IncidentDetailMsg`).
 * Surfaces severity, root-cause diagnosis, blast-radius micro-topology chain, and one-click resolution controls.
 */
export const SIncidentCard: React.FC<SIncidentCardProps> = ({
  agentId,
  incidentId,
  title,
  category = 'Intelligent O&M',
  severity = 'critical',
  status,
  defaultStatus = 'ongoing',
  onStatusChange,
  rootCause,
  recommendation,
  occurrences = 1,
  lastOccurred = 'Just now',
  affectedDevices = 1,
  affectedClients = 0,
  topologyChain = [],
  onInspectHop,
  onAction,
  className = '',
  style,
}) => {
  const [currentStatus, setCurrentStatus] = useControllableState<SIncidentResolutionStatus>({
    value: status,
    defaultValue: defaultStatus,
    onChange: onStatusChange,
  });

  const roving = useRovingFocus({
    items: topologyChain.map((h) => ({ key: h.key })),
    orientation: 'horizontal',
    activationMode: 'manual',
    onActivate: (key) => onInspectHop?.(key),
  });

  const triggerAction = (action: 'resolve' | 'ignore' | 'reopen') => {
    const next: SIncidentResolutionStatus =
      action === 'resolve' ? 'resolved' : action === 'ignore' ? 'ignored' : 'ongoing';
    setCurrentStatus(next);
    onAction?.(action);
  };

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: typeof title === 'string' ? title : 'Incident Card',
          value: currentStatus,
          meta: {
            incidentId,
            severity,
            category,
            occurrences,
            affectedDevices,
            affectedClients,
            hopCount: topologyChain.length,
          },
          actions: {
            resolve: () => {
              triggerAction('resolve');
              return { status: 'resolved' };
            },
            ignore: () => {
              triggerAction('ignore');
              return { status: 'ignored' };
            },
            reopen: () => {
              triggerAction('reopen');
              return { status: 'ongoing' };
            },
            setValue: (val: unknown) => {
              if (val === 'resolved') triggerAction('resolve');
              else if (val === 'ignored') triggerAction('ignore');
              else if (val === 'ongoing') triggerAction('reopen');
              return { status: val };
            },
          },
        }
      : null,
  );

  const sevMeta = SEVERITY_META[severity];
  const stMeta = STATUS_META[currentStatus];

  return (
    <article
      aria-label={typeof title === 'string' ? title : 'Network Incident'}
      data-reel-anchor="incident-card"
      className={`relative overflow-hidden rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] text-[var(--omada-text-primary)] ${className}`.trim()}
      style={style}
    >
      <div
        className="h-1 w-full"
        style={{
          backgroundColor:
            currentStatus === 'resolved' ? 'var(--omada-color-success)' : sevMeta.barColor,
        }}
      />
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <STag color={sevMeta.tagColor}>{sevMeta.label}</STag>
              <STag color={stMeta.tagColor}>{stMeta.label}</STag>
              <STag color="grey">{category}</STag>
              {incidentId && (
                <span className="font-mono text-xs text-[var(--omada-text-tertiary)]">
                  {incidentId}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-[15px] font-semibold leading-5 text-[var(--omada-text-primary)]">
              {title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {currentStatus === 'ongoing' ? (
              <>
                <SButton
                  variant="secondary"
                  size="small"
                  onClick={() => triggerAction('ignore')}
                >
                  Ignore
                </SButton>
                <SButton
                  variant="primary"
                  size="small"
                  onClick={() => triggerAction('resolve')}
                >
                  Resolve
                </SButton>
              </>
            ) : (
              <SButton
                variant="secondary"
                size="small"
                onClick={() => triggerAction('reopen')}
              >
                Reopen
              </SButton>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-y border-[var(--omada-border-divider)] py-2.5 text-xs text-[var(--omada-text-secondary)] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <SIcon name="menu-abnormal" size={14} color="var(--omada-text-tertiary)" />
            <span>
              Occurrences: <strong className="text-[var(--omada-text-primary)]">{occurrences}</strong>
            </span>
          </span>
          <span>
            Affected Devices:{' '}
            <strong className="text-[var(--omada-text-primary)]">{affectedDevices}</strong>
          </span>
          <span>
            Affected Clients:{' '}
            <strong className="text-[var(--omada-text-primary)]">{affectedClients}</strong>
          </span>
          <span className="ml-auto text-[var(--omada-text-tertiary)]">
            Last Occurred: {lastOccurred}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-md bg-[var(--omada-bg-field)] p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--omada-text-tertiary)]">
              Root Cause Analysis
            </div>
            <div className="mt-1 text-[13px] leading-5 text-[var(--omada-text-primary)]">
              {rootCause}
            </div>
          </div>
          {recommendation && (
            <div className="rounded-md bg-[var(--omada-brand-bg-subtlest)] p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--omada-brand-text)]">
                Improvement Suggestion
              </div>
              <div className="mt-1 text-[13px] leading-5 text-[var(--omada-text-primary)]">
                {recommendation}
              </div>
            </div>
          )}
        </div>

        {topologyChain.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="text-xs font-semibold text-[var(--omada-text-secondary)]">
              Blast-Radius Topology Chain
            </div>
            <div
              role="group"
              aria-label="Affected topology path"
              className="flex flex-wrap items-center gap-2"
            >
              {topologyChain.map((hop, idx) => {
                const isFault = hop.status === 'offline' || hop.status === 'degraded';
                const rovingProps = roving.getItemProps<HTMLButtonElement>(hop.key);
                const borderColor =
                  hop.status === 'offline'
                    ? 'var(--omada-color-error)'
                    : hop.status === 'degraded'
                      ? 'var(--omada-color-warning)'
                      : 'var(--omada-border-divider)';
                return (
                  <React.Fragment key={hop.key}>
                    <button
                      type="button"
                      {...rovingProps}
                      data-reel-anchor={`incident.hop.${hop.key}`}
                      onClick={() => onInspectHop?.(hop.key)}
                      className="flex cursor-pointer items-center gap-2 rounded-md border bg-[var(--omada-bg-surface)] px-2.5 py-2 text-left transition-colors hover:bg-[var(--omada-bg-field)]"
                      style={{ borderColor }}
                    >
                      {hop.productSlug ? (
                        <SProductImage name={hop.productSlug} size={26} />
                      ) : (
                        <SDeviceIcon type={ROLE_TO_DEVICE_ICON[hop.role]} size={24} />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[var(--omada-text-primary)]">
                          {hop.name}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[var(--omada-text-secondary)] tabular-nums">
                          {hop.model && <span>{hop.model}</span>}
                          {hop.metricLabel && (
                            <span
                              style={{
                                color: isFault
                                  ? 'var(--omada-color-error)'
                                  : 'var(--omada-brand-text)',
                              }}
                            >
                              {hop.metricLabel}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                    {idx < topologyChain.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="text-xs font-semibold text-[var(--omada-text-tertiary)]"
                      >
                        →
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
