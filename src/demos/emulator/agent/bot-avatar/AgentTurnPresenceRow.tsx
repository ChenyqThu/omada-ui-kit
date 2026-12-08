import React, { useEffect, useRef, useState } from 'react';
import { BotAvatar, type BotAvatarProps } from './BotAvatar';
import { turnStageToBotState, type AgUiTurnStage } from './states';
import type { BotState } from './types';
import { useReducedMotion } from './useReducedMotion';
import { LiveShimmerText } from './LiveShimmerText';

const CELEBRATE_HOLD_MS = 2200;
const CELEBRATE_FADE_MS = 320;

const STAGE_HAS_STOPWATCH: Record<AgUiTurnStage, boolean> = {
  idle: false,
  connecting: true,
  thinking: true,
  'calling-tool': true,
  writing: true,
  'awaiting-approval': false,
  stalled: true,
  error: false,
};

const STAGE_LABELS: Record<AgUiTurnStage, string> = {
  idle: '',
  connecting: '正在建立 Agent 会话连接…',
  thinking: '正在分析当前上下文与排查路径…',
  'calling-tool': '正在调用 Omada 工具取证…',
  writing: '正在流式生成诊断结论与卡片…',
  'awaiting-approval': '变更预览已就绪，等待人工审批确认',
  stalled: '等待工具返回…',
  error: '本次执行遇到异常',
};

const LiveStopwatch: React.FC<{ active: boolean }> = ({ active }) => {
  const startRef = useRef<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  useEffect(() => {
    if (!active) {
      return;
    }
    if (startRef.current === null) {
      startRef.current = Date.now();
    }
    const timer = window.setInterval(() => {
      if (startRef.current !== null) {
        setElapsedMs(Date.now() - startRef.current);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [active]);

  if (!active || elapsedMs <= 0) {
    return null;
  }

  return (
    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--omada-text-tertiary)]">
      {(elapsedMs / 1000).toFixed(1)}s
    </span>
  );
};

export interface AgentTurnPresenceRowProps {
  stage: AgUiTurnStage;
  completed?: boolean;
  liveLabel?: string;
  config?: BotAvatarProps['config'];
  agentName?: string;
  className?: string;
}

export const AgentTurnPresenceRow: React.FC<AgentTurnPresenceRowProps> = ({
  stage,
  completed = false,
  liveLabel,
  config,
  agentName = 'Omada Agent',
  className = '',
}) => {
  const reduced = useReducedMotion();
  const [celebrate, setCelebrate] = useState<'hold' | 'fading' | null>(null);
  const [prevStage, setPrevStage] = useState<AgUiTurnStage | null>(null);

  if (prevStage !== stage) {
    setPrevStage(stage);
    if (prevStage !== null) {
      if (stage !== 'idle') {
        setCelebrate(null);
      } else if (completed && prevStage !== 'error' && !reduced) {
        setCelebrate('hold');
      } else {
        setCelebrate(null);
      }
    }
  }

  useEffect(() => {
    if (!celebrate) return;
    const timer = window.setTimeout(
      () => setCelebrate(celebrate === 'hold' ? 'fading' : null),
      celebrate === 'hold' ? CELEBRATE_HOLD_MS : CELEBRATE_FADE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [celebrate]);

  if (stage === 'idle' && celebrate === null) {
    return null;
  }

  const botState: BotState = celebrate !== null ? 'celebrate' : turnStageToBotState(stage);
  const text =
    celebrate !== null
      ? `${agentName} 已完成分析`
      : liveLabel?.trim() || STAGE_LABELS[stage];
  const isShimmering =
    stage === 'connecting' ||
    stage === 'thinking' ||
    stage === 'calling-tool' ||
    stage === 'writing';

  return (
    <div
      data-testid="agent-turn-presence"
      data-bot-state={botState}
      className={`mb-1.5 flex items-center gap-2 transition-opacity duration-300 ${
        celebrate === 'fading' ? 'opacity-0' : 'opacity-100'
      } ${className}`.trim()}
    >
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-0.5 shadow-2xs">
        <BotAvatar animated size={22} state={botState} config={config} />
      </span>
      <span className="min-w-0 truncate">
        <LiveShimmerText text={text} active={isShimmering} />
      </span>
      <LiveStopwatch active={STAGE_HAS_STOPWATCH[stage]} />
    </div>
  );
};
