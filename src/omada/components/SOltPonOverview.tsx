import React, { useMemo } from 'react';
import { useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import { SProductImage } from '../assets/SProductImage';
import type { OmadaProductName } from '../assets/assetsManifest';
import { useControllableState, useRovingFocus } from '../behaviors';
import { STag } from './STag';

export interface SOltPonPortRecord {
  id: string;
  label: string;
  protocol: 'GPON' | 'XGS-PON';
  splitterRatio: '1:16' | '1:32' | '1:64' | '1:128';
  onlineOnus: number;
  totalOnus: number;
  txPowerDbm: number;
  rxPowerDbm: number;
  temperatureC: number;
  voltageV: number;
  biasCurrentMa: number;
  distanceKm?: number;
  status: 'active' | 'warning' | 'los' | 'standby';
}

export interface SOltPonOverviewProps {
  /** Optional Agent Bridge control identifier. */
  agentId?: string;
  /** Managed OLT display name. */
  oltName?: string;
  /** OLT hardware model string. */
  oltModel?: string;
  /** Verified `SProductImage` hardware slug (defaults to `'ds-p7001-08'`). */
  productSlug?: OmadaProductName;
  /** PON port records with splitter ratio, ONU online counts, and DDM optical metrics. */
  ports?: readonly SOltPonPortRecord[];
  /** Controlled selected PON port ID. */
  selectedPortId?: string;
  defaultSelectedPortId?: string;
  onSelectPort?: (portId: string) => void;
  /** Minimum optical Rx ruler scale bound in dBm (default `-30`). */
  minRxDbm?: number;
  /** Maximum optical Rx ruler scale bound in dBm (default `-5`). */
  maxRxDbm?: number;
  /** Optimal optical Rx power operating window `[low, high]` in dBm (default `[-25, -8]`). */
  optimalRangeDbm?: readonly [number, number];
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_PON_PORTS: readonly SOltPonPortRecord[] = [
  {
    id: 'pon-0-1',
    label: 'GPON 0/1',
    protocol: 'GPON',
    splitterRatio: '1:64',
    onlineOnus: 58,
    totalOnus: 64,
    txPowerDbm: 4.2,
    rxPowerDbm: -17.4,
    temperatureC: 41.2,
    voltageV: 3.31,
    biasCurrentMa: 18.6,
    distanceKm: 3.8,
    status: 'active',
  },
  {
    id: 'pon-0-2',
    label: 'GPON 0/2',
    protocol: 'GPON',
    splitterRatio: '1:64',
    onlineOnus: 61,
    totalOnus: 64,
    txPowerDbm: 4.1,
    rxPowerDbm: -18.9,
    temperatureC: 42.0,
    voltageV: 3.30,
    biasCurrentMa: 19.1,
    distanceKm: 4.5,
    status: 'active',
  },
  {
    id: 'pon-0-3',
    label: 'XGS-PON 0/3',
    protocol: 'XGS-PON',
    splitterRatio: '1:128',
    onlineOnus: 94,
    totalOnus: 102,
    txPowerDbm: 5.4,
    rxPowerDbm: -26.2,
    temperatureC: 47.8,
    voltageV: 3.28,
    biasCurrentMa: 26.4,
    distanceKm: 8.2,
    status: 'warning',
  },
  {
    id: 'pon-0-4',
    label: 'XGS-PON 0/4',
    protocol: 'XGS-PON',
    splitterRatio: '1:128',
    onlineOnus: 112,
    totalOnus: 116,
    txPowerDbm: 5.5,
    rxPowerDbm: -14.8,
    temperatureC: 43.1,
    voltageV: 3.31,
    biasCurrentMa: 21.3,
    distanceKm: 2.1,
    status: 'active',
  },
];

const PORT_STATUS_META: Record<
  SOltPonPortRecord['status'],
  { label: string; color: 'green' | 'orange' | 'red' | 'grey' }
> = {
  active: { label: 'Optimal', color: 'green' },
  warning: { label: 'High Attenuation', color: 'orange' },
  los: { label: 'LOS Alarm', color: 'red' },
  standby: { label: 'Standby', color: 'grey' },
};

/**
 * Omada Controller v6.4 GPON / XGS-PON OLT Optical Overview & DDM Attenuation Ruler (`olt_settings` / `dpms` `DDMStatus`).
 * Surfaces PON port splitter ratios, ONU online rates, DDM optical metrics, and a `-30..-5 dBm` Rx attenuation ruler.
 */
export const SOltPonOverview: React.FC<SOltPonOverviewProps> = ({
  agentId,
  oltName = 'Core-OLT-DS-P7001-08',
  oltModel = 'DS-P7001-08',
  productSlug = 'ds-p7001-08',
  ports = DEFAULT_PON_PORTS,
  selectedPortId,
  defaultSelectedPortId,
  onSelectPort,
  minRxDbm = -30,
  maxRxDbm = -5,
  optimalRangeDbm = [-25, -8],
  className = '',
  style,
}) => {
  const [activePortId, setActivePortId] = useControllableState<string>({
    value: selectedPortId,
    defaultValue: defaultSelectedPortId ?? ports[0]?.id ?? 'pon-0-1',
    onChange: onSelectPort,
  });

  const activePort = useMemo(
    () => ports.find((p) => p.id === activePortId) ?? ports[0],
    [ports, activePortId],
  );

  const totals = useMemo(() => {
    const online = ports.reduce((sum, p) => sum + p.onlineOnus, 0);
    const total = ports.reduce((sum, p) => sum + p.totalOnus, 0);
    return {
      online,
      total,
      ratePct: total > 0 ? ((online / total) * 100).toFixed(1) : '0.0',
    };
  }, [ports]);

  const roving = useRovingFocus({
    items: ports.map((p) => ({ key: p.id })),
    activeKey: activePort?.id,
    orientation: 'horizontal',
    activationMode: 'automatic',
    onActivate: (key) => setActivePortId(key),
  });

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: oltName,
          value: activePort?.id ?? '',
          options: ports.map((p) => ({ value: p.id, label: `${p.label} (${p.splitterRatio})` })),
          meta: {
            oltModel,
            onlineOnus: totals.online,
            totalOnus: totals.total,
            activeRxPowerDbm: activePort?.rxPowerDbm,
            activeStatus: activePort?.status,
          },
          actions: {
            selectPort: (portId: unknown) => {
              const target = ports.find((p) => p.id === String(portId));
              if (target) {
                setActivePortId(target.id);
                return { selectedPortId: target.id };
              }
              return { ok: false };
            },
            setValue: (portId: unknown) => {
              const target = ports.find((p) => p.id === String(portId));
              if (target) {
                setActivePortId(target.id);
                return { selectedPortId: target.id };
              }
              return { ok: false };
            },
          },
        }
      : null,
  );

  const span = Math.max(1, maxRxDbm - minRxDbm);
  const toPct = (dbm: number) =>
    Math.max(0, Math.min(100, ((dbm - minRxDbm) / span) * 100));

  const optStartPct = toPct(optimalRangeDbm[0]);
  const optWidthPct = Math.max(4, toPct(optimalRangeDbm[1]) - optStartPct);
  const rxMarkerPct = activePort ? toPct(activePort.rxPowerDbm) : 50;

  return (
    <section
      aria-label={`${oltName} GPON and XGS-PON optical overview`}
      data-reel-anchor="olt-pon-overview"
      className={`flex flex-col gap-4 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-5 text-[var(--omada-text-primary)] ${className}`.trim()}
      style={style}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <SProductImage name={productSlug} size={42} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SIcon name="olt" size={18} />
              <h3 className="m-0 text-[15px] font-semibold text-[var(--omada-text-primary)]">
                {oltName}
              </h3>
              <STag color="green">{oltModel}</STag>
            </div>
            <div className="mt-0.5 text-xs text-[var(--omada-text-secondary)]">
              GPON / XGS-PON Optical Line Terminal · Digital Diagnostics Monitoring (DDM)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 rounded-md bg-[var(--omada-bg-field)] px-4 py-2 tabular-nums">
          <div>
            <div className="text-[11px] text-[var(--omada-text-secondary)]">ONUs Online</div>
            <div className="text-base font-semibold text-[var(--omada-text-primary)]">
              {totals.online} / {totals.total}
            </div>
          </div>
          <div className="h-7 w-px bg-[var(--omada-border-divider)]" />
          <div>
            <div className="text-[11px] text-[var(--omada-text-secondary)]">Online Rate</div>
            <div className="text-base font-semibold text-[var(--omada-brand-text)]">
              {totals.ratePct}%
            </div>
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="PON ports"
        data-reel-anchor="olt.port-grid"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {ports.map((port) => {
          const isSelected = activePort?.id === port.id;
          const stMeta = PORT_STATUS_META[port.status];
          const rovingProps = roving.getItemProps<HTMLButtonElement>(port.id);
          const pct = port.totalOnus > 0 ? Math.round((port.onlineOnus / port.totalOnus) * 100) : 0;
          return (
            <button
              key={port.id}
              type="button"
              aria-pressed={isSelected}
              {...rovingProps}
              data-reel-anchor={`olt.port.${port.id}`}
              onClick={() => setActivePortId(port.id)}
              className="flex cursor-pointer flex-col gap-2 rounded-md border p-3 text-left transition-colors"
              style={{
                borderColor: isSelected
                  ? 'var(--omada-brand)'
                  : port.status === 'warning'
                    ? 'var(--omada-color-warning)'
                    : port.status === 'los'
                      ? 'var(--omada-color-error)'
                      : 'var(--omada-border-divider)',
                backgroundColor: isSelected
                  ? 'var(--omada-brand-bg-subtlest)'
                  : 'var(--omada-bg-surface)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--omada-text-primary)]">
                  <SIcon name="port-pon" size={14} color="var(--omada-brand-text)" />
                  {port.label}
                </span>
                <STag color={stMeta.color}>{port.splitterRatio}</STag>
              </div>
              <div className="flex items-baseline justify-between text-xs tabular-nums">
                <span className="text-[var(--omada-text-secondary)]">
                  {port.protocol} · {port.onlineOnus}/{port.totalOnus} ONUs
                </span>
                <span className="font-semibold text-[var(--omada-text-primary)]">{pct}%</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--omada-text-secondary)] tabular-nums">
                <span>Rx {port.rxPowerDbm.toFixed(1)} dBm</span>
                <span>Tx +{port.txPowerDbm.toFixed(1)} dBm</span>
              </div>
            </button>
          );
        })}
      </div>

      {activePort && (
        <div
          data-reel-anchor="olt.ddm-ruler"
          className="flex flex-col gap-3 rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--omada-text-primary)]">
              <span>{activePort.label} Optical Attenuation Ruler (dBm)</span>
              <STag color={PORT_STATUS_META[activePort.status].color}>
                {PORT_STATUS_META[activePort.status].label}
              </STag>
            </div>
            <span className="text-xs font-semibold text-[var(--omada-text-primary)] tabular-nums">
              Rx Power: {activePort.rxPowerDbm.toFixed(1)} dBm
              {activePort.distanceKm !== undefined ? ` · Fiber ${activePort.distanceKm.toFixed(1)} km` : ''}
            </span>
          </div>

          <div className="relative pt-4 pb-1">
            <div
              className="relative h-2.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--omada-color-error-bg)' }}
            >
              <div
                className="absolute inset-y-0"
                style={{
                  left: `${toPct(-27)}%`,
                  width: `${Math.max(2, optStartPct - toPct(-27))}%`,
                  backgroundColor: 'var(--omada-color-warning)',
                }}
              />
              <div
                className="absolute inset-y-0"
                style={{
                  left: `${optStartPct}%`,
                  width: `${optWidthPct}%`,
                  backgroundColor: 'var(--omada-color-success)',
                }}
              />
            </div>

            <div
              data-testid="olt-rx-marker"
              className="absolute top-0 -translate-x-1/2"
              style={{ left: `${rxMarkerPct}%` }}
            >
              <div
                className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-[var(--omada-text-inverse)] tabular-nums"
                style={{
                  backgroundColor:
                    activePort.status === 'los'
                      ? 'var(--omada-color-error)'
                      : activePort.status === 'warning'
                        ? 'var(--omada-color-warning)'
                        : 'var(--omada-brand)',
                }}
              >
                {activePort.rxPowerDbm.toFixed(1)}
              </div>
            </div>

            <div className="mt-1.5 flex justify-between text-[10px] text-[var(--omada-text-tertiary)] tabular-nums">
              <span>{minRxDbm} dBm (LOS)</span>
              <span>-25 dBm (Warn)</span>
              <span>-17 dBm (Nominal)</span>
              <span>-8 dBm</span>
              <span>{maxRxDbm} dBm (Sat)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-xs tabular-nums sm:grid-cols-5">
            <div className="rounded bg-[var(--omada-bg-surface)] px-3 py-2">
              <div className="text-[11px] text-[var(--omada-text-secondary)]">Tx Power</div>
              <div className="font-semibold text-[var(--omada-text-primary)]">
                +{activePort.txPowerDbm.toFixed(1)} dBm
              </div>
            </div>
            <div className="rounded bg-[var(--omada-bg-surface)] px-3 py-2">
              <div className="text-[11px] text-[var(--omada-text-secondary)]">Rx Power</div>
              <div className="font-semibold text-[var(--omada-text-primary)]">
                {activePort.rxPowerDbm.toFixed(1)} dBm
              </div>
            </div>
            <div className="rounded bg-[var(--omada-bg-surface)] px-3 py-2">
              <div className="text-[11px] text-[var(--omada-text-secondary)]">Temperature</div>
              <div className="font-semibold text-[var(--omada-text-primary)]">
                {activePort.temperatureC.toFixed(1)} °C
              </div>
            </div>
            <div className="rounded bg-[var(--omada-bg-surface)] px-3 py-2">
              <div className="text-[11px] text-[var(--omada-text-secondary)]">Voltage</div>
              <div className="font-semibold text-[var(--omada-text-primary)]">
                {activePort.voltageV.toFixed(2)} V
              </div>
            </div>
            <div className="rounded bg-[var(--omada-bg-surface)] px-3 py-2">
              <div className="text-[11px] text-[var(--omada-text-secondary)]">Bias Current</div>
              <div className="font-semibold text-[var(--omada-text-primary)]">
                {activePort.biasCurrentMa.toFixed(1)} mA
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
