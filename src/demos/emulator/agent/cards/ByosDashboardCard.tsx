import React, { useState } from 'react';
import { ArrowRight, Code2, LayoutDashboard } from 'lucide-react';
import { SButton, SModal, STag } from '@/omada';
import type { ByosDashboardArtifact, ByosWidgetKind } from '../aguiProtocol';
import { useByosDemo } from '../byosStore';

export interface ByosDashboardCardProps {
  card: ByosDashboardArtifact;
}

const WIDGET_LABELS: Record<ByosWidgetKind, string> = {
  'rf-interference': '2.4G/5G 信道干扰',
  'switch-poe': 'Switch PoE 功率负载',
  'low-exp-clients': '低体验 Client 排行',
  'alert-topology': '告警链路拓扑',
};

export const ByosDashboardCard: React.FC<ByosDashboardCardProps> = ({ card }) => {
  const { jumpToDashboardView } = useByosDemo();
  const [specOpen, setSpecOpen] = useState(false);

  return (
    <>
      <div
        className="omada-ai-quick-card"
        data-testid={`byos-dashboard-card-${card.dashboardId}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <LayoutDashboard size={14} className="shrink-0 text-[var(--omada-brand)]" />
              <span className="truncate text-[13px] font-semibold text-[var(--omada-text-primary)]">
                {card.title}
              </span>
            </div>
            <p className="mt-0.5 mb-0 text-[11.5px] text-[var(--omada-text-secondary)]">
              {card.subtitle}
            </p>
          </div>
          <STag color={card.createdBy === 'byoa-claude-mcp' ? 'orange' : 'green'}>
            {card.createdBy === 'byoa-claude-mcp' ? 'Claude Code · MCP' : 'AG-UI · 已挂载'}
          </STag>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {card.widgets.map((widget) => (
            <span
              key={widget}
              className="rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-2 py-0.5 text-[11px] text-[var(--omada-text-secondary)]"
            >
              {WIDGET_LABELS[widget]}
            </span>
          ))}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
          <SButton
            size="small"
            variant="secondary"
            icon={<Code2 size={12} />}
            onClick={() => setSpecOpen(true)}
          >
            查看 AG-UI JSON Spec
          </SButton>
          <SButton
            size="small"
            variant="primary"
            onClick={() => jumpToDashboardView(card.dashboardId)}
          >
            <span className="inline-flex items-center gap-1">
              在 Dashboard 中打开
              <ArrowRight size={12} />
            </span>
          </SButton>
        </div>
      </div>

      {specOpen ? (
        <SModal
          open={specOpen}
          title={`AG-UI Declarative Spec · ${card.title}`}
          width={680}
          footer={null}
          destroyOnHidden
          onCancel={() => setSpecOpen(false)}
        >
          <p className="mt-0 mb-2 text-[12px] text-[var(--omada-text-secondary)]">
            通过声明式 A2UI / AG-UI 协议生成，由 Omada 标准组件库零代码渲染挂载至站点 Dashboard 胶囊栏：
          </p>
          <pre className="m-0 max-h-[380px] overflow-auto rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-3 font-mono text-[11.5px] leading-5 text-[var(--omada-text-primary)]">
            {JSON.stringify(card.specJson, null, 2)}
          </pre>
        </SModal>
      ) : null}
    </>
  );
};
