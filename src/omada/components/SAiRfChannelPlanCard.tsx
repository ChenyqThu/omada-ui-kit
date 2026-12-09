import React, { useMemo } from 'react';
import { useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import { SProductImage } from '../assets/SProductImage';
import type { OmadaProductName } from '../assets/assetsManifest';
import { useControllableState, useRovingFocus } from '../behaviors';
import { SButton } from './SButton';
import { STag } from './STag';

export type SAiRfBandFilter = 'all' | '2.4GHz' | '5GHz' | '6GHz';

export interface SAiRfApPlanRow {
  key: string;
  apName: string;
  model: string;
  productSlug?: OmadaProductName;
  band: '2.4GHz' | '5GHz' | '6GHz';
  beforeChannel: string;
  afterChannel: string;
  widthMhz: number;
  beforeTxDbm: number;
  afterTxDbm: number;
  beforeInterferencePct: number;
  afterInterferencePct: number;
}

export interface SAiRfChannelPlanCardProps {
  /** Optional Agent Bridge control identifier. */
  agentId?: string;
  /** Card title (defaults to `'AI WLAN Optimization'`). */
  title?: React.ReactNode;
  /** Site wireless Experience Index before optimization (`0..100`). */
  previousIndex?: number;
  /** Projected or applied Experience Index after optimization (`0..100`). */
  optimizedIndex?: number;
  /** Controlled active radio band filter. */
  selectedBand?: SAiRfBandFilter;
  defaultBand?: SAiRfBandFilter;
  onBandChange?: (band: SAiRfBandFilter) => void;
  /** Controlled applied state (`true` after recommended settings are provisioned). */
  applied?: boolean;
  defaultApplied?: boolean;
  onAppliedChange?: (applied: boolean) => void;
  /** Per-AP before/after channel, power, and interference comparison rows. */
  rows?: readonly SAiRfApPlanRow[];
  /** Invoked when clicking `Apply Recommended Settings`. */
  onApplyRecommended?: () => void;
  /** Invoked when clicking `Apply Previous Settings`. */
  onApplyPrevious?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const BAND_OPTIONS: readonly { key: SAiRfBandFilter; label: string }[] = [
  { key: 'all', label: 'All Bands' },
  { key: '2.4GHz', label: '2.4 GHz' },
  { key: '5GHz', label: '5 GHz' },
  { key: '6GHz', label: '6 GHz' },
];

const DEFAULT_ROWS: readonly SAiRfApPlanRow[] = [
  {
    key: 'eap783-atrium-6g',
    apName: 'EAP783-Atrium-01',
    model: 'EAP783',
    productSlug: 'eap783',
    band: '6GHz',
    beforeChannel: 'Ch 37',
    afterChannel: 'Ch 69 (PSC)',
    widthMhz: 320,
    beforeTxDbm: 24,
    afterTxDbm: 21,
    beforeInterferencePct: 48,
    afterInterferencePct: 9,
  },
  {
    key: 'eap783-conf-5g',
    apName: 'EAP783-Boardroom',
    model: 'EAP783',
    productSlug: 'eap783',
    band: '5GHz',
    beforeChannel: 'Ch 36',
    afterChannel: 'Ch 100 (DFS)',
    widthMhz: 160,
    beforeTxDbm: 23,
    afterTxDbm: 18,
    beforeInterferencePct: 62,
    afterInterferencePct: 14,
  },
  {
    key: 'eap773-lobby-2g',
    apName: 'EAP773-Lobby-East',
    model: 'EAP773',
    productSlug: 'eap773',
    band: '2.4GHz',
    beforeChannel: 'Ch 6',
    afterChannel: 'Ch 11',
    widthMhz: 20,
    beforeTxDbm: 20,
    afterTxDbm: 14,
    beforeInterferencePct: 71,
    afterInterferencePct: 19,
  },
];

/**
 * Omada Controller v6.4 AI WLAN Optimization (`AIRFPlanning`) Channel & Power Comparison Card.
 * Displays Previous vs. Optimized Experience Index, 2.4/5/6 GHz radio filter tabs,
 * per-AP before/after channel & Tx power diffs, interference bars, and Apply/Rollback actions.
 */
export const SAiRfChannelPlanCard: React.FC<SAiRfChannelPlanCardProps> = ({
  agentId,
  title = 'AI WLAN Optimization',
  previousIndex = 64,
  optimizedIndex = 94,
  selectedBand,
  defaultBand = 'all',
  onBandChange,
  applied,
  defaultApplied = false,
  onAppliedChange,
  rows = DEFAULT_ROWS,
  onApplyRecommended,
  onApplyPrevious,
  className = '',
  style,
}) => {
  const [band, setBand] = useControllableState<SAiRfBandFilter>({
    value: selectedBand,
    defaultValue: defaultBand,
    onChange: onBandChange,
  });

  const [isApplied, setIsApplied] = useControllableState<boolean>({
    value: applied,
    defaultValue: defaultApplied,
    onChange: onAppliedChange,
  });

  const roving = useRovingFocus({
    items: BAND_OPTIONS.map((b) => ({ key: b.key })),
    activeKey: band,
    orientation: 'horizontal',
    activationMode: 'automatic',
    onActivate: (key) => setBand(key as SAiRfBandFilter),
  });

  const visibleRows = useMemo(
    () => (band === 'all' ? rows : rows.filter((r) => r.band === band)),
    [rows, band],
  );

  const delta = optimizedIndex - previousIndex;

  const handleApplyRecommended = () => {
    setIsApplied(true);
    onApplyRecommended?.();
  };

  const handleApplyPrevious = () => {
    setIsApplied(false);
    onApplyPrevious?.();
  };

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: typeof title === 'string' ? title : 'AI RF Channel Plan',
          value: { band, applied: isApplied },
          options: BAND_OPTIONS.map((b) => ({ value: b.key, label: b.label })),
          meta: {
            previousIndex,
            optimizedIndex,
            delta,
            visibleRowCount: visibleRows.length,
          },
          actions: {
            selectBand: (next: unknown) => {
              const found = BAND_OPTIONS.find((b) => b.key === String(next));
              if (found) {
                setBand(found.key);
                return { band: found.key };
              }
              return { ok: false };
            },
            applyRecommended: () => {
              handleApplyRecommended();
              return { applied: true };
            },
            rollback: () => {
              handleApplyPrevious();
              return { applied: false };
            },
          },
        }
      : null,
  );

  return (
    <section
      aria-label="AI RF channel and power optimization plan"
      data-reel-anchor="ai-rf-channel-plan"
      className={`flex flex-col gap-4 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-5 text-[var(--omada-text-primary)] ${className}`.trim()}
      style={style}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--omada-brand-bg-subtlest)] text-[var(--omada-brand-text)]">
            <SIcon name="ai-rf-channel-planning" size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="m-0 text-[15px] font-semibold text-[var(--omada-text-primary)]">
                {title}
              </h3>
              <STag color={isApplied ? 'green' : 'blue'}>
                {isApplied ? 'Recommended Applied' : 'Plan Ready'}
              </STag>
            </div>
            <p className="mt-0.5 text-xs text-[var(--omada-text-secondary)]">
              Adaptive channel, bandwidth, and Tx power tuning across managed Wi-Fi 7 APs
            </p>
          </div>
        </div>

        <div
          data-reel-anchor="ai-rf.experience-delta"
          className="flex items-center gap-4 rounded-md bg-[var(--omada-bg-field)] px-4 py-2.5 tabular-nums"
        >
          <div>
            <div className="text-[11px] text-[var(--omada-text-secondary)]">
              Previous Experience Index
            </div>
            <div className="text-lg font-semibold text-[var(--omada-color-warning)]">
              {previousIndex}%
            </div>
          </div>
          <span aria-hidden="true" className="text-sm font-semibold text-[var(--omada-text-tertiary)]">
            →
          </span>
          <div>
            <div className="text-[11px] text-[var(--omada-text-secondary)]">
              Optimized Experience Index
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-semibold text-[var(--omada-brand-text)]">
                {optimizedIndex}%
              </span>
              {delta >= 0 && (
                <span className="rounded bg-[var(--omada-color-success-bg)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--omada-color-success)]">
                  +{delta}%
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter AI RF plan by radio band"
          data-reel-anchor="ai-rf.band-filter"
          className="inline-flex rounded-md bg-[var(--omada-bg-field)] p-0.5"
        >
          {BAND_OPTIONS.map((opt) => {
            const active = band === opt.key;
            const rovingProps = roving.getItemProps<HTMLButtonElement>(opt.key);
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                {...rovingProps}
                onClick={() => setBand(opt.key)}
                className="cursor-pointer rounded border-0 px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--omada-bg-surface)' : 'transparent',
                  color: active ? 'var(--omada-brand-text)' : 'var(--omada-text-secondary)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <SButton
            variant="secondary"
            size="small"
            disabled={!isApplied}
            onClick={handleApplyPrevious}
          >
            Apply Previous Settings
          </SButton>
          <SButton
            variant="primary"
            size="small"
            data-reel-anchor="ai-rf.apply-btn"
            onClick={handleApplyRecommended}
          >
            {isApplied ? 'Re-Apply Recommended' : 'Apply Recommended Settings'}
          </SButton>
        </div>
      </div>

      <div className="divide-y divide-[var(--omada-border-divider)] rounded-md border border-[var(--omada-border-divider)]">
        {visibleRows.map((row) => (
          <div
            key={row.key}
            data-reel-anchor={`ai-rf.row.${row.key}`}
            className="grid grid-cols-1 items-center gap-3 px-4 py-3 md:grid-cols-12"
          >
            <div className="flex items-center gap-2.5 md:col-span-4">
              {row.productSlug && <SProductImage name={row.productSlug} size={28} />}
              <div className="min-w-0">
                <div className="truncate text-[13px] font-medium text-[var(--omada-text-primary)]">
                  {row.apName}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--omada-text-secondary)]">
                  <span>{row.model}</span>
                  <STag color={row.band === '6GHz' ? 'blue' : row.band === '5GHz' ? 'green' : 'orange'}>
                    {row.band} · {row.widthMhz} MHz
                  </STag>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs tabular-nums md:col-span-4">
              <span className="rounded bg-[var(--omada-bg-field)] px-2 py-1 text-[var(--omada-text-secondary)]">
                {row.beforeChannel} · {row.beforeTxDbm} dBm
              </span>
              <span aria-hidden="true" className="text-[var(--omada-text-tertiary)]">
                →
              </span>
              <span className="rounded bg-[var(--omada-brand-bg-subtlest)] px-2 py-1 font-semibold text-[var(--omada-brand-text)]">
                {row.afterChannel} · {row.afterTxDbm} dBm
              </span>
            </div>

            <div className="flex flex-col gap-1 tabular-nums md:col-span-4">
              <div className="flex items-center justify-between text-[11px] text-[var(--omada-text-secondary)]">
                <span>Co-Channel Interference</span>
                <span>
                  {row.beforeInterferencePct}% →{' '}
                  <strong className="text-[var(--omada-brand-text)]">
                    {row.afterInterferencePct}%
                  </strong>
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--omada-bg-field)]">
                <div
                  className="absolute inset-y-0 left-0 rounded-full opacity-35"
                  style={{
                    width: `${Math.min(100, row.beforeInterferencePct)}%`,
                    backgroundColor: 'var(--omada-color-warning)',
                  }}
                />
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${Math.min(100, isApplied ? row.afterInterferencePct : row.afterInterferencePct)}%`,
                    backgroundColor: 'var(--omada-brand)',
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
