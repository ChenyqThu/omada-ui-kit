import React from 'react';
import { ArrowRight, CalendarClock, FileText } from 'lucide-react';
import { SButton, STag } from '@/omada';
import type { ByosReportArtifact } from '../aguiProtocol';
import { useByosDemo } from '../byosStore';

export interface ByosReportCardProps {
  card: ByosReportArtifact;
}

export const ByosReportCard: React.FC<ByosReportCardProps> = ({ card }) => {
  const { jumpToReportView, toggleReportSchedule } = useByosDemo();

  return (
    <div
      className="omada-ai-quick-card"
      data-testid={`byos-report-card-${card.reportId}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <FileText size={14} className="shrink-0 text-[var(--omada-brand)]" />
            <span className="truncate text-[13px] font-semibold text-[var(--omada-text-primary)]">
              {card.title}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--omada-text-secondary)]">
            {card.periodLabel} · 站点健康评分 {card.healthScore}/100
          </div>
        </div>
        <STag color={card.createdBy === 'byoa-claude-mcp' ? 'orange' : 'blue'}>
          {card.createdBy === 'byoa-claude-mcp' ? 'MCP 自动生成' : 'Reports · 已挂载'}
        </STag>
      </div>

      {/* KPI mini grid */}
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {card.kpis.slice(0, 4).map((kpi) => (
          <div
            key={kpi.key}
            className="rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-2 py-1.5"
          >
            <div className="text-[10.5px] text-[var(--omada-text-secondary)]">
              {kpi.label}
            </div>
            <div className="mt-0.5 flex items-baseline justify-between gap-1">
              <span className="text-[13px] font-semibold text-[var(--omada-text-primary)]">
                {kpi.value}
              </span>
              <span className="truncate text-[10px] text-[var(--omada-text-tertiary)]">
                {kpi.delta}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
        <SButton
          size="small"
          variant="secondary"
          icon={<CalendarClock size={12} />}
          onClick={() => toggleReportSchedule(card.reportId)}
        >
          {card.scheduledWeekly ? '已启用每周一 09:00 定时' : '设为每周一 09:00 定时任务'}
        </SButton>
        <SButton
          size="small"
          variant="primary"
          onClick={() => jumpToReportView(card.reportId)}
        >
          <span className="inline-flex items-center gap-1">
            在 Reports 中查看日报
            <ArrowRight size={12} />
          </span>
        </SButton>
      </div>
    </div>
  );
};
