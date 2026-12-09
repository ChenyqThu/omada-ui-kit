import React from 'react';
import { useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import { SProductImage } from '../assets/SProductImage';
import type { OmadaProductName } from '../assets/assetsManifest';
import { useControllableState } from '../behaviors';
import { SButton } from './SButton';
import { SSwitch } from './SSwitch';
import { STag } from './STag';

export interface SVigiDeviceSummaryItem {
  key: string;
  name: string;
  model: string;
  role: 'ipc' | 'nvr';
  productSlug?: OmadaProductName;
  ip: string;
  uplink: string;
  status: 'online' | 'warning' | 'offline';
  bitrateMbps?: number;
}

export interface SVigiConvergenceStripProps {
  /** Optional Agent Bridge control identifier. */
  agentId?: string;
  /** Header title (defaults to `'Omada Guard · Surveillance Convergence'`). */
  title?: React.ReactNode;
  /** Online IPC camera count. */
  ipcOnline?: number;
  /** Total managed IPC camera count. */
  ipcTotal?: number;
  /** Online NVR recorder count. */
  nvrOnline?: number;
  /** Total managed NVR recorder count. */
  nvrTotal?: number;
  /** Dedicated surveillance VLAN ID (e.g. `40`). */
  surveillanceVlan?: number;
  /** Controlled `Port Isolation for IPCs` policy switch state. */
  portIsolationEnabled?: boolean;
  defaultPortIsolationEnabled?: boolean;
  onPortIsolationChange?: (enabled: boolean) => void;
  /** Indicates whether 802.3x Flow Control anti-frame-drop is enabled on camera switch ports. */
  flowControlEnabled?: boolean;
  /** Count of long-distance camera ports using PoE Extend Mode. */
  poeExtendPorts?: number;
  /** Representative converged VIGI IPC & NVR devices shown in the strip. */
  devices?: readonly SVigiDeviceSummaryItem[];
  /** Invoked when clicking `Rescan for IPCs`. */
  onRescanIpcs?: () => void;
  /** Invoked when clicking `Launch Omada Guard`. */
  onLaunchVms?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_VIGI_DEVICES: readonly SVigiDeviceSummaryItem[] = [
  {
    key: 'vigi-nvr2016h',
    name: 'VIGI-NVR-SecurityCore',
    model: 'NVR2016H-16MP',
    role: 'nvr',
    productSlug: 'vigi-nvr2016h',
    ip: '10.40.0.10',
    uplink: 'SG6654XHP · Port 24',
    status: 'online',
    bitrateMbps: 84.6,
  },
  {
    key: 'vigi-c540-lobby',
    name: 'VIGI-C540-LobbySouth',
    model: 'VIGI C540',
    role: 'ipc',
    productSlug: 'vigi-ipc-c540',
    ip: '10.40.0.21',
    uplink: 'SG6654XHP · Port 19 (PoE+)',
    status: 'online',
    bitrateMbps: 6.4,
  },
  {
    key: 'vigi-c385-dock',
    name: 'VIGI-C385-LoadingDock',
    model: 'VIGI C385 4K',
    role: 'ipc',
    productSlug: 'vigi-ipc-c385',
    ip: '10.40.0.24',
    uplink: 'SG6654XHP · Port 20 (PoE Extend)',
    status: 'online',
    bitrateMbps: 8.2,
  },
];

/**
 * Omada Controller v6.4 Unified Network + VIGI Surveillance Convergence Strip (`ipc_settings` / `nvr_settings`).
 * Summarizes IPC/NVR online health, Surveillance VLAN, 802.3x Flow Control, PoE Extend ports,
 * Port Isolation for IPCs toggle, and Omada Guard VMS launch actions.
 */
export const SVigiConvergenceStrip: React.FC<SVigiConvergenceStripProps> = ({
  agentId,
  title = 'Omada Guard · Surveillance Convergence',
  ipcOnline = 24,
  ipcTotal = 24,
  nvrOnline = 2,
  nvrTotal = 2,
  surveillanceVlan = 40,
  portIsolationEnabled,
  defaultPortIsolationEnabled = true,
  onPortIsolationChange,
  flowControlEnabled = true,
  poeExtendPorts = 4,
  devices = DEFAULT_VIGI_DEVICES,
  onRescanIpcs,
  onLaunchVms,
  className = '',
  style,
}) => {
  const [isolated, setIsolated] = useControllableState<boolean>({
    value: portIsolationEnabled,
    defaultValue: defaultPortIsolationEnabled,
    onChange: onPortIsolationChange,
  });

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: typeof title === 'string' ? title : 'VIGI Surveillance Convergence',
          value: { portIsolationEnabled: isolated },
          meta: {
            ipcOnline,
            ipcTotal,
            nvrOnline,
            nvrTotal,
            surveillanceVlan,
            flowControlEnabled,
            poeExtendPorts,
          },
          actions: {
            setPortIsolation: (next: unknown) => {
              const b = Boolean(next);
              setIsolated(b);
              return { portIsolationEnabled: b };
            },
            rescanIpcs: () => {
              onRescanIpcs?.();
              return { rescanned: true };
            },
            launchVms: () => {
              onLaunchVms?.();
              return { launched: true };
            },
          },
        }
      : null,
  );

  return (
    <section
      aria-label="VIGI IPC and NVR surveillance convergence strip"
      data-reel-anchor="vigi-convergence-strip"
      className={`flex flex-col gap-4 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-5 text-[var(--omada-text-primary)] ${className}`.trim()}
      style={style}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--omada-brand-bg-subtlest)] text-[var(--omada-brand-text)]">
            <SIcon name="vms-fill" size={18} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="m-0 text-[15px] font-semibold text-[var(--omada-text-primary)]">
                {title}
              </h3>
              <STag color="blue">VLAN {surveillanceVlan}</STag>
              {flowControlEnabled && <STag color="green">802.3x Flow Control</STag>}
            </div>
            <div className="mt-0.5 text-xs text-[var(--omada-text-secondary)] tabular-nums">
              IPCs {ipcOnline}/{ipcTotal} Online · NVRs {nvrOnline}/{nvrTotal} Online · {poeExtendPorts} PoE Extend Ports
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            data-reel-anchor="vigi.port-isolation"
            className="flex items-center gap-2 rounded-md bg-[var(--omada-bg-field)] px-3 py-1.5 text-xs"
          >
            <span className="font-medium text-[var(--omada-text-primary)]">
              Port Isolation for IPCs
            </span>
            <SSwitch
              size="small"
              checked={isolated}
              onChange={(checked) => setIsolated(checked)}
              aria-label="Toggle Port Isolation for IPCs"
            />
          </div>
          {onRescanIpcs && (
            <SButton variant="secondary" size="small" onClick={onRescanIpcs}>
              Rescan for IPCs
            </SButton>
          )}
          {onLaunchVms && (
            <SButton
              variant="primary"
              size="small"
              data-reel-anchor="vigi.launch-vms"
              onClick={onLaunchVms}
            >
              Launch Omada Guard
            </SButton>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {devices.map((dev) => (
          <div
            key={dev.key}
            data-reel-anchor={`vigi.device.${dev.key}`}
            className="flex items-center justify-between gap-2.5 rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <SProductImage
                name={dev.productSlug ?? (dev.role === 'nvr' ? 'vigi-nvr2016h' : 'vigi-ipc-c540')}
                size={32}
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[var(--omada-text-primary)]">
                  {dev.name}
                </div>
                <div className="truncate text-[11px] text-[var(--omada-text-secondary)] tabular-nums">
                  {dev.model} · {dev.ip}
                </div>
                <div className="truncate text-[11px] text-[var(--omada-text-tertiary)]">
                  {dev.uplink}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1 tabular-nums">
              <STag
                color={
                  dev.status === 'online'
                    ? 'green'
                    : dev.status === 'warning'
                      ? 'orange'
                      : 'red'
                }
              >
                {dev.status === 'online' ? 'Online' : dev.status === 'warning' ? 'Warning' : 'Offline'}
              </STag>
              {dev.bitrateMbps !== undefined && (
                <span className="text-[11px] font-medium text-[var(--omada-text-secondary)]">
                  {dev.bitrateMbps.toFixed(1)} Mbps
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
