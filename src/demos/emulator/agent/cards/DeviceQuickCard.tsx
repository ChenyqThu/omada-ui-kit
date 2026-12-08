import React from 'react';
import { ArrowUpRight, Cable } from 'lucide-react';
import { SButton, SDeviceStatus, SProductImage, STag } from '@/omada';
import type { DeviceQuickCardData } from '../aguiProtocol';
import { useByosDemo } from '../byosStore';

export interface DeviceQuickCardProps {
  card: DeviceQuickCardData;
}

const HEALTH_COLOR: Record<DeviceQuickCardData['healthBucket'], 'green' | 'orange' | 'red' | 'grey'> = {
  good: 'green',
  fair: 'orange',
  poor: 'red',
  'no-data': 'grey',
};

export const DeviceQuickCard: React.FC<DeviceQuickCardProps> = ({ card }) => {
  const { jumpToDevice } = useByosDemo();

  return (
    <div
      className="omada-ai-quick-card"
      data-testid={`device-quick-card-${card.deviceKey}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)]">
          <SProductImage name={card.productSlug} size={34} alt={card.name} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="truncate text-[13px] font-semibold text-[var(--omada-text-primary)]">
              {card.name}
            </span>
            <STag color={HEALTH_COLOR[card.healthBucket]}>{card.healthLabel}</STag>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--omada-text-secondary)]">
            <span>{card.model}</span>
            <span>·</span>
            <span className="font-mono">{card.ipv4}</span>
            <SDeviceStatus status={card.status} />
          </div>
          <div className="mt-1.5 rounded-md bg-[var(--omada-bg-field)] px-2 py-1 text-[11.5px] text-[var(--omada-text-primary)]">
            {card.highlightIssue}
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
        {card.openExpandedPorts ? (
          <SButton
            size="small"
            variant="secondary"
            icon={<Cable size={12} />}
            onClick={() => jumpToDevice(card.name, true)}
          >
            端口面板
          </SButton>
        ) : null}
        <SButton
          size="small"
          variant="secondary"
          onClick={() => jumpToDevice(card.name, false)}
        >
          <span className="inline-flex items-center gap-1">
            打开设备抽屉
            <ArrowUpRight size={12} />
          </span>
        </SButton>
      </div>
    </div>
  );
};
