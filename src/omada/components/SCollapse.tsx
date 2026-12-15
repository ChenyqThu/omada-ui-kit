import React, { useState } from 'react';
import { Collapse, type CollapseProps } from 'antd';
import { ChevronRight } from 'lucide-react';

function toKeyArray(raw: CollapseProps['activeKey']): string[] {
  if (raw === undefined || raw === null) return [];
  return (Array.isArray(raw) ? raw : [raw]).map(String);
}

export type SCollapseVariant = 'default' | 'card' | 'ghost';

export interface SCollapseItem {
  key: string;
  label: React.ReactNode;
  /** Optional subtitle displayed below the panel header title. */
  subtitle?: React.ReactNode;
  /** Optional status tag/badge/summary rendered on the right side of the header. */
  status?: React.ReactNode;
  /** Additional right-side header action/content. */
  extra?: React.ReactNode;
  disabled?: boolean;
  collapsible?: 'header' | 'icon' | 'disabled';
  showArrow?: boolean;
  children: React.ReactNode;
}

export interface SCollapseProps
  extends Omit<CollapseProps, 'items' | 'bordered' | 'ghost' | 'size'> {
  items: SCollapseItem[];
  variant?: SCollapseVariant;
  /** AntD 6 size (`'small' | 'medium' | 'large'`). */
  size?: 'small' | 'medium' | 'large';
}

/**
 * Omada Collapse / Accordion panel supporting `default`, `card`, and `ghost` variants,
 * header status/extra slots, smooth chevron rotation, and Light/Dark parity.
 */
export const SCollapse: React.FC<SCollapseProps> = ({
  items,
  variant = 'default',
  size = 'medium',
  accordion = false,
  activeKey,
  defaultActiveKey,
  onChange,
  expandIconPlacement = 'start',
  destroyOnHidden = false,
  expandIcon,
  className = '',
  classNames,
  styles,
  ...rest
}) => {
  const [innerAccordionKeys, setInnerAccordionKeys] = useState<string[]>(() =>
    accordion ? toKeyArray(defaultActiveKey).slice(0, 1) : [],
  );
  const currentAccordionKeys =
    activeKey !== undefined ? toKeyArray(activeKey).slice(0, 1) : innerAccordionKeys;

  const handleAccordionChange = (nextKeys: string[]) => {
    const normalized = toKeyArray(nextKeys);
    const newlyOpened = normalized.find((k) => !currentAccordionKeys.includes(k));
    const nextAccordionKeys =
      newlyOpened !== undefined
        ? [newlyOpened]
        : normalized.length > 0 && currentAccordionKeys.length === 0
          ? [normalized[0]]
          : [];
    if (activeKey === undefined) {
      setInnerAccordionKeys(nextAccordionKeys);
    }
    onChange?.(nextAccordionKeys);
  };
  const variantClass =
    variant === 'card'
      ? 'omada-collapse omada-collapse-card'
      : variant === 'ghost'
        ? 'omada-collapse omada-collapse-ghost'
        : 'omada-collapse';

  const mappedItems: NonNullable<CollapseProps['items']> = items.map((item) => {
    const rightSlot =
      item.status || item.extra ? (
        <div
          className="flex items-center gap-2"
          onClick={(e) => {
            if (item.extra) {
              e.stopPropagation();
            }
          }}
        >
          {item.status}
          {item.extra}
        </div>
      ) : undefined;

    return {
      key: item.key,
      label: (
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-[var(--omada-text-primary)]">
            {item.label}
          </div>
          {item.subtitle && (
            <div className="mt-0.5 text-xs font-normal text-[var(--omada-text-secondary)]">
              {item.subtitle}
            </div>
          )}
        </div>
      ),
      extra: rightSlot,
      collapsible: item.disabled ? 'disabled' : item.collapsible,
      showArrow: item.showArrow,
      children: item.children,
    };
  });

  const resolvedExpandIcon: CollapseProps['expandIcon'] =
    expandIcon ??
    (({ isActive }) => (
      <ChevronRight
        size={15}
        className={`omada-collapse-arrow text-[var(--omada-text-secondary)] transition-transform duration-200 ${
          isActive ? 'rotate-90 text-[var(--omada-brand-text)]' : ''
        }`}
      />
    ));

  return (
    <Collapse
      items={mappedItems}
      size={size}
      accordion={false}
      activeKey={accordion ? currentAccordionKeys : activeKey}
      defaultActiveKey={accordion ? undefined : defaultActiveKey}
      onChange={accordion ? handleAccordionChange : onChange}
      bordered={variant !== 'ghost'}
      ghost={variant === 'ghost'}
      expandIconPlacement={expandIconPlacement}
      destroyOnHidden={destroyOnHidden}
      expandIcon={resolvedExpandIcon}
      className={`${variantClass} ${className}`.trim()}
      classNames={classNames}
      styles={styles}
      {...rest}
    />
  );
};
