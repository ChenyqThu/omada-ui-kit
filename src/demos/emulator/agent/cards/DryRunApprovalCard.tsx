import React from 'react';
import { Check, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { SButton, STag } from '@/omada';
import type { DryRunApprovalCardData } from '../aguiProtocol';
import { useByosDemo } from '../byosStore';

export interface DryRunApprovalCardProps {
  conversationId: string;
  messageId: string;
  card: DryRunApprovalCardData;
}

export const DryRunApprovalCard: React.FC<DryRunApprovalCardProps> = ({
  conversationId,
  messageId,
  card,
}) => {
  const { handleApprovalDecision } = useByosDemo();

  const statusTag =
    card.status === 'approved'
      ? { label: '✓ 已批准执行', color: 'green' as const }
      : card.status === 'rejected'
        ? { label: '已拒绝', color: 'grey' as const }
        : card.status === 'rolled-back'
          ? { label: '已回滚快照', color: 'blue' as const }
          : { label: card.riskLabel, color: 'orange' as const };

  return (
    <div
      className="omada-ai-quick-card"
      data-testid={`approval-card-${card.approvalId}`}
      style={{
        borderColor:
          card.status === 'pending'
            ? 'rgba(255, 140, 39, 0.45)'
            : card.status === 'approved'
              ? 'rgba(0, 168, 112, 0.45)'
              : undefined,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <ShieldAlert
              size={14}
              className="shrink-0"
              style={{
                color:
                  card.status === 'approved'
                    ? 'var(--omada-brand)'
                    : 'var(--omada-color-warning)',
              }}
            />
            <span className="text-[13px] font-semibold text-[var(--omada-text-primary)]">
              {card.title}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--omada-text-secondary)]">
            变更目标：{card.targetLabel}
          </div>
        </div>
        <STag color={statusTag.color}>{statusTag.label}</STag>
      </div>

      {/* Before / After Diff Preview */}
      <div className="mt-2.5 space-y-1.5 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-2.5 font-mono text-[11px]">
        <div className="flex items-start gap-2 text-[var(--omada-color-error)]">
          <span className="shrink-0 font-bold">−</span>
          <span className="break-all">{card.diffBefore}</span>
        </div>
        <div className="flex items-start gap-2 text-[var(--omada-brand)]">
          <span className="shrink-0 font-bold">+</span>
          <span className="break-all">{card.diffAfter}</span>
        </div>
      </div>

      <p className="mt-2 mb-0 text-[11.5px] text-[var(--omada-text-secondary)]">
        影响评估：{card.impactNote}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
        {card.status === 'pending' ? (
          <>
            <SButton
              size="small"
              variant="secondary"
              icon={<X size={12} />}
              onClick={() =>
                handleApprovalDecision(conversationId, messageId, card.approvalId, 'rejected')
              }
            >
              拒绝
            </SButton>
            <SButton
              size="small"
              variant="primary"
              icon={<Check size={12} />}
              onClick={() =>
                handleApprovalDecision(conversationId, messageId, card.approvalId, 'approved')
              }
            >
              批准并执行
            </SButton>
          </>
        ) : card.status === 'approved' ? (
          <SButton
            size="small"
            variant="secondary"
            icon={<RotateCcw size={12} />}
            onClick={() =>
              handleApprovalDecision(conversationId, messageId, card.approvalId, 'rolled-back')
            }
          >
            一键回滚
          </SButton>
        ) : null}
      </div>
    </div>
  );
};
