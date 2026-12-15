import React from 'react';
import { useOmadaAgentControl } from '../agent';
import { useControllableState, useRovingFocus } from '../behaviors';

export type SHealthFilterTone = 'all' | 'good' | 'fair' | 'poor' | 'no-data';

export interface SHealthFilterItem {
  key: string;
  label: string;
  count?: number;
  tone?: SHealthFilterTone;
  disabled?: boolean;
}

export interface SHealthFilterBarProps {
  /** Optional deterministic Agent Bridge control ID. */
  agentId?: string;
  /** Filter segment options (e.g., All, Good, Fair, Poor, No Data). */
  items: readonly SHealthFilterItem[];
  /** Controlled active segment key. */
  value?: string;
  /** Initial active segment key in uncontrolled mode. */
  defaultValue?: string;
  /** Invoked when the active segment changes. */
  onChange?: (key: string) => void;
  /** Accessible label for the radiogroup container. */
  ariaLabel?: string;
  /** Standard JSX alias for `ariaLabel`. */
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}

const TONE_DOT_COLORS: Record<Exclude<SHealthFilterTone, 'all'>, string> = {
  good: 'var(--omada-color-success)',
  fair: 'var(--omada-color-warning)',
  poor: 'var(--omada-color-error)',
  'no-data': 'var(--omada-text-tertiary)',
};

/**
 * Omada Central / Network `32px` segmented health filter pill bar
 * (`All | Good | Fair | Poor | No Data`) with `24px` elevated active tab,
 * semantic health dots, roving keyboard focus, and Agent Bridge support.
 */
export const SHealthFilterBar = React.forwardRef<HTMLDivElement, SHealthFilterBarProps>(
  (
    {
      agentId,
      items,
      value,
      defaultValue,
      onChange,
      ariaLabel,
      'aria-label': ariaLabelAttr,
      className = '',
      style,
    },
    ref,
  ) => {
    const resolvedAriaLabel = ariaLabelAttr ?? ariaLabel ?? 'Health status filter';
    const firstEnabledKey = items.find((i) => !i.disabled)?.key ?? items[0]?.key ?? '';

    const [activeKey, setActiveKey] = useControllableState<string>({
      value,
      defaultValue: defaultValue ?? firstEnabledKey,
      onChange,
    });

    const roving = useRovingFocus({
      items,
      activeKey,
      onActivate: (nextKey) => setActiveKey(nextKey),
      orientation: 'both',
      activationMode: 'automatic',
    });

    const selectAgentKey = (next: unknown) => {
      const targetKey = String(next ?? '');
      const match = items.find((item) => item.key === targetKey && !item.disabled);
      if (!match) {
        throw new Error(`Unknown or disabled health filter option "${targetKey}".`);
      }
      setActiveKey(match.key);
      return match.key;
    };

    useOmadaAgentControl(
      agentId
        ? {
            id: agentId,
            kind: 'radio-group',
            label: resolvedAriaLabel,
            value: activeKey,
            options: items.map((item) => ({
              value: item.key,
              label:
                item.count !== undefined
                  ? `${item.label} (${item.count})`
                  : item.label,
              disabled: item.disabled,
            })),
            actions: {
              setValue: selectAgentKey,
              select: selectAgentKey,
            },
          }
        : null,
    );

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label={resolvedAriaLabel}
        style={style}
        className={`inline-flex min-h-8 flex-wrap items-center gap-0.5 rounded-[4px] bg-[var(--omada-bg-field)] p-1 ${className}`.trim()}
      >
        {items.map((item) => {
          const isActive = item.key === activeKey;
          const tone = item.tone ?? 'all';
          const dotColor = tone !== 'all' ? TONE_DOT_COLORS[tone] : undefined;
          const rovingProps = roving.getItemProps<HTMLButtonElement>(item.key, {
            disabled: item.disabled,
          });

          return (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={isActive}
              disabled={item.disabled}
              onClick={() => {
                if (!item.disabled) setActiveKey(item.key);
              }}
              {...rovingProps}
              className={`inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 text-[13px] leading-none whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--omada-border-focus)] disabled:cursor-not-allowed disabled:opacity-45 ${
                isActive
                  ? 'bg-[var(--omada-tabs-filter-active-bg)] font-medium text-[var(--omada-tabs-active-text)] shadow-2xs'
                  : 'bg-transparent font-normal text-[var(--omada-text-secondary)] hover:text-[var(--omada-text-primary)]'
              }`}
            >
              {dotColor && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: dotColor }}
                />
              )}
              <span className="tabular-nums">
                {item.count !== undefined ? `${item.label} (${item.count})` : item.label}
              </span>
            </button>
          );
        })}
      </div>
    );
  },
);

SHealthFilterBar.displayName = 'SHealthFilterBar';
