import React from 'react';
import { ArrowRight, BookmarkPlus, Check, Terminal } from 'lucide-react';
import { SButton, STag } from '@/omada';
import type { ByosScriptArtifact } from '../aguiProtocol';
import { useByosDemo } from '../byosStore';

export interface ByosScriptCardProps {
  card: ByosScriptArtifact;
}

export const ByosScriptCard: React.FC<ByosScriptCardProps> = ({ card }) => {
  const { jumpToScriptRunner, saveScriptAsSkill } = useByosDemo();

  return (
    <div
      className="omada-ai-quick-card"
      data-testid={`byos-script-card-${card.scriptId}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Terminal size={14} className="shrink-0 text-[var(--omada-brand)]" />
            <span className="truncate text-[13px] font-semibold text-[var(--omada-text-primary)]">
              {card.title}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--omada-text-secondary)]">
            目标设备：{card.targetDevice}
          </div>
        </div>
        <STag color="blue">Preview · Dry-Run</STag>
      </div>

      <pre className="mt-2.5 mb-0 max-h-[120px] overflow-auto rounded-lg bg-[#14171C] p-2.5 font-mono text-[10.5px] leading-4 text-[#D8F3E6]">
        {card.cliCommands.join('\n')}
      </pre>

      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
        <SButton
          size="small"
          variant="secondary"
          icon={card.savedAsSkill ? <Check size={12} /> : <BookmarkPlus size={12} />}
          disabled={card.savedAsSkill}
          onClick={() => saveScriptAsSkill(card.scriptId)}
        >
          {card.savedAsSkill ? '已保存为个人 Skill' : '保存为个人 Skill'}
        </SButton>
        <SButton
          size="small"
          variant="primary"
          onClick={() => jumpToScriptRunner(card.scriptId)}
        >
          <span className="inline-flex items-center gap-1">
            在 Network Tools 终端运行
            <ArrowRight size={12} />
          </span>
        </SButton>
      </div>
    </div>
  );
};
