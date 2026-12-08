import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThoughtChain, type ThoughtChainItemType } from '@ant-design/x';
import { CheckCircle2, Code2, Loader2, ShieldAlert, Wrench } from 'lucide-react';
import { STag } from '@/omada';
import type { AgUiToolStep } from '../aguiProtocol';

export interface AgentTrajectoryPanelProps {
  steps: AgUiToolStep[];
}

function getRiskTag(riskTier: AgUiToolStep['riskTier']): {
  label: string;
  color: 'green' | 'blue' | 'orange';
} {
  if (riskTier === 'edit') {
    return { label: 'Dry-Run 写审批', color: 'orange' };
  }
  if (riskTier === 'preview') {
    return { label: 'AG-UI 渲染', color: 'blue' };
  }
  return { label: '只读 · 静默执行', color: 'green' };
}

const LoadingStepTimer: React.FC = () => {
  const startRef = useRef<number>(Date.now());
  const [elapsedMs, setElapsedMs] = useState<number>(100);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startRef.current);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="text-[11px] font-medium tabular-nums text-[var(--omada-brand)]">
      执行中… {(elapsedMs / 1000).toFixed(1)}s
    </span>
  );
};

/**
 * Renders the simulated MCP / AG-UI tool-call trajectory via `@ant-design/x`'s `<ThoughtChain />`,
 * allowing users to expand any step to inspect redacted JSON inputs, evidence outputs, and timing.
 */
export const AgentTrajectoryPanel: React.FC<AgentTrajectoryPanelProps> = ({ steps }) => {
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [activeTabByStep, setActiveTabByStep] = useState<
    Record<string, 'input' | 'output'>
  >({});

  const items = useMemo<ThoughtChainItemType[]>(
    () =>
      steps.map((step) => {
        const risk = getRiskTag(step.riskTier);
        const tab = activeTabByStep[step.id] ?? 'output';
        const payload = tab === 'input' ? step.inputJson : step.outputJson;

        return {
          key: step.id,
          status: step.status,
          collapsible: step.status !== 'loading',
          icon:
            step.status === 'loading' ? (
              <Loader2 size={13} className="animate-spin text-[var(--omada-brand)]" />
            ) : step.riskTier === 'edit' ? (
              <ShieldAlert size={13} className="text-[var(--omada-color-warning)]" />
            ) : (
              <CheckCircle2 size={13} className="text-[var(--omada-brand)]" />
            ),
          title: (
            <span className="inline-flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[var(--omada-text-primary)]">
              <span>{step.title}</span>
              <code className="rounded bg-[var(--omada-bg-field)] px-1.5 py-0.5 font-mono text-[10.5px] font-normal text-[var(--omada-text-secondary)]">
                {step.toolName}
              </code>
              {step.status === 'loading' ? (
                <LoadingStepTimer />
              ) : (
                <span className="text-[11px] font-normal tabular-nums text-[var(--omada-text-tertiary)]">
                  {(step.durationMs / 1000).toFixed(2)}s
                </span>
              )}
            </span>
          ),
          description: (
            <span className="text-[11.5px] text-[var(--omada-text-secondary)]">
              {step.summary}
            </span>
          ),
          content: (
            <div className="mt-1.5 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-2.5 text-[11.5px]">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTabByStep((prev) => ({ ...prev, [step.id]: 'output' }))
                    }
                    className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      tab === 'output'
                        ? 'bg-[var(--omada-bg-surface)] text-[var(--omada-brand)] shadow-xs'
                        : 'text-[var(--omada-text-secondary)] hover:text-[var(--omada-text-primary)]'
                    }`}
                  >
                    Evidence Output
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTabByStep((prev) => ({ ...prev, [step.id]: 'input' }))
                    }
                    className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      tab === 'input'
                        ? 'bg-[var(--omada-bg-surface)] text-[var(--omada-brand)] shadow-xs'
                        : 'text-[var(--omada-text-secondary)] hover:text-[var(--omada-text-primary)]'
                    }`}
                  >
                    Input Params
                  </button>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <STag color={risk.color}>{risk.label}</STag>
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-[var(--omada-text-tertiary)]">
                    <Code2 size={11} />
                    [REDACTED]
                  </span>
                </div>
              </div>
              <pre className="m-0 max-h-[160px] overflow-auto rounded bg-[var(--omada-bg-surface)] p-2 font-mono text-[10.5px] leading-4 text-[var(--omada-text-primary)]">
                {JSON.stringify(payload, null, 2)}
              </pre>
            </div>
          ),
        };
      }),
    [steps, activeTabByStep],
  );

  if (steps.length === 0) return null;

  const doneCount = steps.filter((s) => s.status === 'success').length;
  const isRunning = steps.some((s) => s.status === 'loading');
  const completedMs = steps
    .filter((s) => s.status === 'success')
    .reduce((acc, s) => acc + s.durationMs, 0);

  return (
    <div
      className="omada-ai-trajectory rounded-[10px] border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] px-3 py-2.5"
      data-testid="agent-trajectory-panel"
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-[11.5px]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[var(--omada-text-secondary)]">
          <Wrench size={12} className="text-[var(--omada-brand)]" />
          工具调用轨迹 ({doneCount}/{steps.length})
        </span>
        <span className="tabular-nums text-[11px] text-[var(--omada-text-tertiary)]">
          {isRunning
            ? '正在逐步取证…'
            : `总耗时 ${(completedMs / 1000).toFixed(1)}s · 点击展开 Evidence`}
        </span>
      </div>
      <ThoughtChain
        items={items}
        line="dashed"
        expandedKeys={expandedKeys}
        onExpand={(keys) => setExpandedKeys(keys)}
      />
    </div>
  );
};
