import React from 'react';
import { useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import { SIllustration } from '../assets/SIllustration';
import { SProductImage } from '../assets/SProductImage';
import type { OmadaProductName } from '../assets/assetsManifest';
import { useControllableState } from '../behaviors';
import { SButton } from './SButton';
import { SSwitch } from './SSwitch';
import { STag } from './STag';

export type SIntelliRecoverStage =
  | 'monitoring'
  | 'fault-detected'
  | 'poe-cycling'
  | 'recovered';

export interface SIntelliRecoverDeviceItem {
  key: string;
  name: string;
  model: string;
  productSlug?: OmadaProductName;
  uplinkPort: string;
  poeWatts: number;
  status: 'monitoring' | 'faulty' | 'cycling' | 'recovered';
  lastRecoveryText?: string;
}

export interface SIntelliRecoverPanelProps {
  /** Optional Agent Bridge control identifier. */
  agentId?: string;
  /** Panel title (defaults to `'IntelliRecover'`). */
  title?: React.ReactNode;
  /** Brief feature explanation shown under the title. */
  description?: React.ReactNode;
  /** Controlled global IntelliRecover enabled toggle. */
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  /** Controlled 4-stage self-healing workflow phase. */
  activeStage?: SIntelliRecoverStage;
  defaultStage?: SIntelliRecoverStage;
  onStageChange?: (stage: SIntelliRecoverStage) => void;
  /** Auto Reboot Timeout threshold in seconds (`INTELLI_RECOVER.AUTO_REBOOT_TIMEOUT`). */
  autoRebootTimeoutSec?: number;
  /** Interval before PoE power re-application in seconds. */
  poeCycleIntervalSec?: number;
  /** Maximum automatic PoE reboot retries per outage. */
  maxRetries?: number;
  /** Monitored PoE-powered devices (EAPs, VIGI IPCs). */
  devices?: readonly SIntelliRecoverDeviceItem[];
  /** Invoked when clicking `Trigger PoE Recovery`. */
  onTriggerRecovery?: (deviceKey?: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

const STAGES: readonly { key: SIntelliRecoverStage; label: string; detail: string }[] = [
  { key: 'monitoring', label: '1. Intelli-Monitoring', detail: 'Heartbeat & PoE telemetry active' },
  { key: 'fault-detected', label: '2. Fault Detected', detail: 'Heartbeat missed / link unresponsive' },
  { key: 'poe-cycling', label: '3. PoE Power Cycling', detail: 'Restarting switch PoE port supply' },
  { key: 'recovered', label: '4. Auto Recovered', detail: 'Device back online & traffic restored' },
];

const DEFAULT_DEVICES: readonly SIntelliRecoverDeviceItem[] = [
  {
    key: 'eap783-atrium',
    name: 'EAP783-Atrium-01',
    model: 'EAP783',
    productSlug: 'eap783',
    uplinkPort: 'SG6654XHP · Port 12',
    poeWatts: 28.4,
    status: 'faulty',
    lastRecoveryText: 'Awaiting PoE reset',
  },
  {
    key: 'vigi-c540-gate',
    name: 'VIGI-C540-NorthGate',
    model: 'VIGI C540',
    productSlug: 'vigi-ipc-c540',
    uplinkPort: 'SG6654XHP · Port 19',
    poeWatts: 9.2,
    status: 'monitoring',
    lastRecoveryText: 'Uptime 14d 6h',
  },
];

const DEVICE_STATUS_TAG: Record<
  SIntelliRecoverDeviceItem['status'],
  { label: string; color: 'green' | 'red' | 'orange' | 'blue' }
> = {
  monitoring: { label: 'Monitoring', color: 'blue' },
  faulty: { label: 'Faulty', color: 'red' },
  cycling: { label: 'PoE Cycling', color: 'orange' },
  recovered: { label: 'Recovered', color: 'green' },
};

/**
 * Omada Controller v6.4 IntelliRecover Self-Healing Panel (`INTELLI_RECOVER`).
 * Pairs the official Light/Dark `intellirecover-64` illustration with PoE auto-reboot policy settings,
 * a deterministic 4-stage self-healing state flow, and monitored PoE device recovery actions.
 */
export const SIntelliRecoverPanel: React.FC<SIntelliRecoverPanelProps> = ({
  agentId,
  title = 'IntelliRecover',
  description = 'Automatically detects unresponsive PoE-powered APs and VIGI cameras and triggers a PoE port power cycle for zero-touch recovery.',
  enabled,
  defaultEnabled = true,
  onEnabledChange,
  activeStage,
  defaultStage = 'monitoring',
  onStageChange,
  autoRebootTimeoutSec = 180,
  poeCycleIntervalSec = 15,
  maxRetries = 3,
  devices = DEFAULT_DEVICES,
  onTriggerRecovery,
  className = '',
  style,
}) => {
  const [isEnabled, setIsEnabled] = useControllableState<boolean>({
    value: enabled,
    defaultValue: defaultEnabled,
    onChange: onEnabledChange,
  });

  const [stage, setStage] = useControllableState<SIntelliRecoverStage>({
    value: activeStage,
    defaultValue: defaultStage,
    onChange: onStageChange,
  });

  const activeStageIdx = STAGES.findIndex((s) => s.key === stage);

  const handleTrigger = (deviceKey?: string) => {
    setStage(stage === 'poe-cycling' ? 'recovered' : 'poe-cycling');
    onTriggerRecovery?.(deviceKey);
  };

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: typeof title === 'string' ? title : 'IntelliRecover Panel',
          value: { enabled: isEnabled, stage },
          meta: {
            autoRebootTimeoutSec,
            poeCycleIntervalSec,
            maxRetries,
            deviceCount: devices.length,
          },
          actions: {
            setEnabled: (next: unknown) => {
              const b = Boolean(next);
              setIsEnabled(b);
              return { enabled: b };
            },
            setStage: (next: unknown) => {
              const valid = STAGES.find((s) => s.key === String(next));
              if (valid) {
                setStage(valid.key);
                return { stage: valid.key };
              }
              return { ok: false };
            },
            triggerRecovery: (deviceKey: unknown) => {
              handleTrigger(typeof deviceKey === 'string' ? deviceKey : undefined);
              return { triggered: true };
            },
          },
        }
      : null,
  );

  return (
    <section
      aria-label="IntelliRecover PoE self-healing panel"
      data-reel-anchor="intellirecover-panel"
      className={`flex flex-col gap-4 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-5 text-[var(--omada-text-primary)] ${className}`.trim()}
      style={style}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-[var(--omada-bg-field)] p-4">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <SIllustration
            name="intellirecover-64"
            width={136}
            animated={isEnabled}
            className="hidden shrink-0 sm:block"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <SIcon name="menu-intelli-recover" size={16} color="var(--omada-brand-text)" />
              <h3 className="m-0 text-[15px] font-semibold text-[var(--omada-text-primary)]">
                {title}
              </h3>
              <STag color={isEnabled ? 'green' : 'grey'}>
                {isEnabled ? 'Active' : 'Paused'}
              </STag>
            </div>
            <p className="mt-1 text-xs leading-5 text-[var(--omada-text-secondary)]">
              {description}
            </p>
            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[var(--omada-text-secondary)] tabular-nums">
              <span className="rounded bg-[var(--omada-bg-surface)] px-2 py-0.5">
                Auto Reboot Timeout: <strong className="text-[var(--omada-text-primary)]">{autoRebootTimeoutSec}s</strong>
              </span>
              <span className="rounded bg-[var(--omada-bg-surface)] px-2 py-0.5">
                PoE Cycle: <strong className="text-[var(--omada-text-primary)]">{poeCycleIntervalSec}s</strong>
              </span>
              <span className="rounded bg-[var(--omada-bg-surface)] px-2 py-0.5">
                Max Retries: <strong className="text-[var(--omada-text-primary)]">{maxRetries}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <SSwitch
            checked={isEnabled}
            onChange={(checked) => setIsEnabled(checked)}
            aria-label="Enable IntelliRecover"
          />
          <SButton
            variant="primary"
            size="small"
            disabled={!isEnabled}
            data-reel-anchor="intellirecover.trigger-btn"
            onClick={() => handleTrigger()}
          >
            {stage === 'poe-cycling' ? 'Complete Recovery' : 'Trigger PoE Recovery'}
          </SButton>
        </div>
      </div>

      <div
        role="group"
        aria-label="IntelliRecover self-healing state flow"
        className="grid grid-cols-2 gap-2 lg:grid-cols-4"
      >
        {STAGES.map((item, idx) => {
          const isCurrent = item.key === stage;
          const isDone = idx < activeStageIdx || stage === 'recovered';
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={isCurrent}
              data-reel-anchor={`intellirecover.stage.${item.key}`}
              onClick={() => setStage(item.key)}
              className="flex cursor-pointer flex-col gap-1 rounded-md border px-3 py-2.5 text-left transition-colors"
              style={{
                borderColor: isCurrent
                  ? 'var(--omada-brand)'
                  : isDone
                    ? 'var(--omada-color-success)'
                    : 'var(--omada-border-divider)',
                backgroundColor: isCurrent
                  ? 'var(--omada-brand-bg-subtlest)'
                  : 'var(--omada-bg-surface)',
              }}
            >
              <span
                className="text-xs font-semibold"
                style={{
                  color: isCurrent
                    ? 'var(--omada-brand-text)'
                    : 'var(--omada-text-primary)',
                }}
              >
                {item.label}
              </span>
              <span className="text-[11px] leading-4 text-[var(--omada-text-secondary)]">
                {item.detail}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold text-[var(--omada-text-secondary)]">
          Monitored PoE Devices ({devices.length})
        </div>
        <div className="divide-y divide-[var(--omada-border-divider)] rounded-md border border-[var(--omada-border-divider)]">
          {devices.map((dev) => {
            const effectiveStatus =
              stage === 'poe-cycling' && dev.status === 'faulty'
                ? 'cycling'
                : stage === 'recovered' && (dev.status === 'faulty' || dev.status === 'cycling')
                  ? 'recovered'
                  : dev.status;
            const tag = DEVICE_STATUS_TAG[effectiveStatus];
            return (
              <div
                key={dev.key}
                data-reel-anchor={`intellirecover.device.${dev.key}`}
                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {dev.productSlug && <SProductImage name={dev.productSlug} size={28} />}
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-[var(--omada-text-primary)]">
                      {dev.name}
                    </div>
                    <div className="text-[11px] text-[var(--omada-text-secondary)] tabular-nums">
                      {dev.model} · {dev.uplinkPort}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--omada-text-secondary)]">
                    <SIcon name="port-poe-active" size={14} />
                    {dev.poeWatts.toFixed(1)} W
                  </span>
                  <STag color={tag.color}>{tag.label}</STag>
                  {dev.lastRecoveryText && (
                    <span className="hidden text-xs text-[var(--omada-text-tertiary)] md:inline">
                      {effectiveStatus === 'recovered' ? 'Recovered via PoE cycle' : dev.lastRecoveryText}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
