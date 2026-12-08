import React from 'react';
import { ArrowRight, MapPin, Network } from 'lucide-react';
import { SButton, SProductImage, STag } from '@/omada';
import type { TopologyQuickCardData } from '../aguiProtocol';
import { useByosDemo } from '../byosStore';

export interface TopologyQuickCardProps {
  card: TopologyQuickCardData;
}

const SEVERITY_DOT: Record<'good' | 'fair' | 'poor', string> = {
  good: 'var(--omada-color-success)',
  fair: 'var(--omada-color-warning)',
  poor: 'var(--omada-color-error)',
};

export const TopologyQuickCard: React.FC<TopologyQuickCardProps> = ({ card }) => {
  const { jumpToTopology, jumpToDevice, navigateToRoute } = useByosDemo();

  return (
    <div
      className="omada-ai-quick-card"
      data-testid={`topology-quick-card-${card.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Network size={14} className="shrink-0 text-[var(--omada-brand)]" />
            <span className="truncate text-[13px] font-semibold text-[var(--omada-text-primary)]">
              {card.title}
            </span>
          </div>
          <p className="mt-0.5 mb-0 text-[11.5px] text-[var(--omada-text-secondary)]">
            {card.subtitle}
          </p>
        </div>
        <STag color={card.alertCount > 0 ? 'orange' : 'green'}>
          {card.alertCount} 处告警节点
        </STag>
      </div>

      {/* Mini topology chain */}
      <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-2.5 py-2">
        {card.highlightedNodes.map((node, index) => (
          <React.Fragment key={node.key}>
            <button
              type="button"
              onClick={() => jumpToDevice(node.name, false)}
              className="flex min-w-[96px] shrink-0 cursor-pointer flex-col items-center rounded-md border border-transparent bg-[var(--omada-bg-surface)] px-2 py-1.5 text-center transition-colors hover:border-[var(--omada-brand)]"
            >
              <SProductImage name={node.productSlug} size={28} alt={node.name} />
              <span className="mt-1 max-w-[104px] truncate text-[11px] font-medium text-[var(--omada-text-primary)]">
                {node.name}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[var(--omada-text-secondary)]">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: SEVERITY_DOT[node.severity] }}
                />
                {node.healthLabel}
              </span>
            </button>
            {index < card.highlightedNodes.length - 1 ? (
              <span className="shrink-0 text-[11px] text-[var(--omada-text-tertiary)]">
                ──
              </span>
            ) : null}
          </React.Fragment>
        ))}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
        <SButton
          size="small"
          variant="secondary"
          icon={<MapPin size={12} />}
          onClick={() => navigateToRoute('map')}
        >
          查看告警热力图
        </SButton>
        <SButton
          size="small"
          variant="primary"
          onClick={jumpToTopology}
        >
          <span className="inline-flex items-center gap-1">
            打开完整拓扑图
            <ArrowRight size={12} />
          </span>
        </SButton>
      </div>
    </div>
  );
};
