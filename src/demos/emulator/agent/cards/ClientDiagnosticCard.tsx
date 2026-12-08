import React from 'react';
import { ArrowRight, Link2 } from 'lucide-react';
import {
  SButton,
  SClientIcon,
  SHealthTrendBar,
  SProductImage,
  STag,
} from '@/omada';
import type { ClientQuickCardData } from '../aguiProtocol';
import { useByosDemo } from '../byosStore';

export interface ClientDiagnosticCardProps {
  card: ClientQuickCardData;
}

const EXP_COLOR: Record<ClientQuickCardData['experienceBucket'], 'green' | 'orange' | 'red' | 'grey'> = {
  good: 'green',
  fair: 'orange',
  poor: 'red',
  'no-data': 'grey',
};

const ROOT_CAUSE_META: Record<
  ClientQuickCardData['rootCauseStatus'],
  { label: string; color: 'red' | 'orange' | 'grey' }
> = {
  identified: { label: '已定位原因', color: 'red' },
  suspected: { label: '疑似原因', color: 'orange' },
  insufficient: { label: '证据不足', color: 'grey' },
};

export const ClientDiagnosticCard: React.FC<ClientDiagnosticCardProps> = ({ card }) => {
  const { jumpToClient, jumpToDevice } = useByosDemo();
  const rootMeta = ROOT_CAUSE_META[card.rootCauseStatus];

  return (
    <div
      className="omada-ai-quick-card"
      data-testid={`client-quick-card-${card.clientKey}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)]">
          <SClientIcon name={card.clientIcon} size={28} alt={card.name} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="truncate text-[13px] font-semibold text-[var(--omada-text-primary)]">
              {card.name}
            </span>
            <div className="inline-flex items-center gap-1.5">
              <STag color={EXP_COLOR[card.experienceBucket]}>{card.experienceLabel}</STag>
              <STag color={rootMeta.color}>{rootMeta.label}</STag>
            </div>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--omada-text-secondary)]">
            <span className="font-mono">{card.ipAddress}</span>
            <span>·</span>
            <span className="font-mono">{card.mac}</span>
            <span>·</span>
            <span className="font-semibold text-[var(--omada-text-primary)]">
              {card.throughput}
            </span>
          </div>
        </div>
      </div>

      {/* Root cause box */}
      <div className="mt-2 rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-2.5 py-1.5 text-[11.5px] text-[var(--omada-text-primary)]">
        {card.rootCauseSummary}
      </div>

      {/* 24h experience trend bar */}
      <div className="mt-2.5">
        <SHealthTrendBar
          rows={[
            {
              key: 'client-exp',
              label: '24h 体验',
              ticks: card.healthTicks,
            },
          ]}
        />
      </div>

      {/* Uplink + jump actions */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--omada-border-divider)] pt-2">
        <button
          type="button"
          onClick={() => jumpToDevice(card.uplinkDeviceName, false)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-transparent px-1.5 py-1 text-[11.5px] text-[var(--omada-link)] transition-colors hover:border-[var(--omada-border-divider)] hover:bg-[var(--omada-bg-field)]"
        >
          <Link2 size={12} />
          <SProductImage name={card.uplinkProductSlug} size={18} alt={card.uplinkDeviceName} />
          <span>上联: {card.uplinkDeviceName}</span>
        </button>

        <SButton
          size="small"
          variant="secondary"
          onClick={() => jumpToClient(card.name)}
        >
          <span className="inline-flex items-center gap-1">
            定位终端详情抽屉
            <ArrowRight size={12} />
          </span>
        </SButton>
      </div>
    </div>
  );
};
