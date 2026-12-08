import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bubble,
  Conversations,
  Prompts,
  Sender,
  Suggestion,
  XProvider,
  type PromptsItemType,
} from '@ant-design/x';
import XMarkdown from '@ant-design/x-markdown';
import { Popover, theme as antdTheme } from 'antd';
import {
  Activity,
  ExternalLink,
  FileBarChart2,
  History,
  LayoutDashboard,
  Lock,
  Maximize2,
  Minimize2,
  Plus,
  Sparkles,
  Stethoscope,
  Terminal,
  Unlock,
  X,
} from 'lucide-react';
import { SButton, SModal, SRate, STag, STooltip, useOmadaTheme } from '@/omada';
import {
  DEFAULT_BYOA_BOT_CONFIG,
  DEFAULT_OMADA_BOT_CONFIG,
  type AgUiAgentSource,
  type AgUiChatMessage,
} from './aguiProtocol';
import { AgentTurnPresenceRow, BotAvatar, turnStageToBotState } from './bot-avatar';
import { useByosDemo } from './byosStore';
import { AgentTrajectoryPanel, AgUiCardRenderer } from './cards';
import './agent-demo.css';

interface TriggerSuggestionItem {
  label: React.ReactNode;
  value: string;
  extra?: React.ReactNode;
}

/**
 * Floating bottom-right Omada BYOA → BYOS AI Copilot widget.
 *
 * Supports:
 * - Collapsed floating pill with living 3D `<BotAvatar />`, background running pulse, and unread badge
 * - Zero `role="dialog"` nodes in the DOM while collapsed
 * - Resizable Right Sidebar (`380px`–`740px`) ↔ Centered Modal (`920px`) ↔ Full-Page Hub (`#/ai-agent`)
 * - Dual agent persona (`Omada Agent` vs `BYOA · Claude Code MCP`)
 * - Page Context Reference bar (lockable & dismissible) + `@` entity & `/` Skill autocomplete
 */
export const OmadaCopilotWidget: React.FC = () => {
  const { resolvedTheme } = useOmadaTheme();
  const isDark = resolvedTheme === 'dark';
  const {
    panelOpen,
    setPanelOpen,
    viewMode,
    setViewMode,
    sidebarWidth,
    setSidebarWidth,
    draftInput,
    setDraftInput,
    agentSource,
    setAgentSource,
    botAppearance,
    effectiveContext,
    contextLocked,
    setContextLocked,
    setContextDismissed,
    conversations,
    activeConversationId,
    activeConversation,
    selectConversation,
    startNewConversation,
    sendMessage,
    stopActiveRun,
    isAnyRunActive,
    unreadCount,
    rateMessage,
    savedSkills,
    navigateToRoute,
    devices,
    clients,
  } = useByosDemo();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [triggerChar, setTriggerChar] = useState<'@' | '/' | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const resizingRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const isCurrentRunning = activeConversation.status === 'running';
  const lastAssistantMsg = useMemo(() => {
    for (let i = activeConversation.messages.length - 1; i >= 0; i -= 1) {
      if (activeConversation.messages[i].role === 'assistant') {
        return activeConversation.messages[i];
      }
    }
    return null;
  }, [activeConversation.messages]);

  const activeBotState = useMemo(() => {
    if (isAnyRunActive) {
      return turnStageToBotState(lastAssistantMsg?.stage ?? 'thinking');
    }
    if (activeConversation.status === 'awaiting-approval') {
      return 'surprised';
    }
    return 'idle';
  }, [isAnyRunActive, lastAssistantMsg?.stage, activeConversation.status]);

  // Auto-scroll chat body as messages / tool steps stream
  useEffect(() => {
    if (!panelOpen) return;
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [panelOpen, activeConversation.messages]);

  // Sidebar drag resize handlers
  useEffect(() => {
    const onMouseMove = (event: MouseEvent) => {
      if (!resizingRef.current) return;
      const delta = resizingRef.current.startX - event.clientX;
      const next = Math.min(740, Math.max(380, resizingRef.current.startWidth + delta));
      setSidebarWidth(next);
    };
    const onMouseUp = () => {
      resizingRef.current = null;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [setSidebarWidth]);

  const xTheme = useMemo(
    () => ({
      algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: '#00A870',
        borderRadius: 10,
        colorBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : '#ECECEC',
        colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.08)' : '#ECECEC',
      },
    }),
    [isDark],
  );

  // Contextual welcome prompt chips
  const promptItems = useMemo<PromptsItemType[]>(() => {
    const items: PromptsItemType[] = [];

    if (effectiveContext?.entityType === 'client' && effectiveContext.entityName) {
      items.push({
        key: 'ctx-client',
        icon: <Stethoscope size={15} className="text-[var(--omada-color-error)]" />,
        label: `排查 @${effectiveContext.entityName} 异常与排障`,
        description: `读取 ${effectiveContext.entityName} 实时体验指标、上联端口与 QoS 策略并生成 Dry-Run 修复方案`,
      });
    } else {
      items.push({
        key: 'daily-patrol',
        icon: <Activity size={15} className="text-[var(--omada-brand)]" />,
        label: '日常巡检：整网健康度与风险链路',
        description: '快速扫描站点异常设备、PoE 负载与高干扰 AP，输出可点击拓扑与设备快捷卡片',
      });
      items.push({
        key: 'client-diagnose',
        icon: <Stethoscope size={15} className="text-[var(--omada-color-error)]" />,
        label: '终端排障：排查 @Test_PC 体验评分异常',
        description: '定位 Test_PC 仅 19.16 Kbps 与评分 Poor - 3 根因，支持 Dry-Run 审批实时修复',
      });
    }

    items.push({
      key: 'agui-report',
      icon: <FileBarChart2 size={15} className="text-[var(--omada-color-info)]" />,
      label: 'AG-UI 生成今日智能运维日报 → Reports',
      description: '自动汇总 KPI、趋势与异常清单，实时挂载至 Insights → Reports 页签',
    });

    items.push({
      key: 'agui-dashboard',
      icon: <LayoutDashboard size={15} className="text-[var(--omada-brand)]" />,
      label: 'AG-UI 搭建「无线干扰 & PoE 盯盘」看板 → Dashboard',
      description: '声明式 JSON Spec 零代码挂载 4 个标准组件至站点 Dashboard 胶囊栏',
    });

    items.push({
      key: 'agui-script',
      icon: <Terminal size={15} className="text-[var(--omada-color-warning)]" />,
      label: 'AG-UI 生成 AP 干扰调优 CLI 脚本 → Network Tools',
      description: '生成 Dry-Run 诊断脚本，送入 Network Tools 终端并支持保存为个人 Skill',
    });

    return items;
  }, [effectiveContext]);

  const promptTextByKey = useMemo<Record<string, string>>(
    () => ({
      'ctx-client': `请结合当前页面上下文，排查 @${effectiveContext?.entityName ?? 'Test_PC'} 异常吞吐与低体验评分的根因，并给出可执行的 Dry-Run 修复方案。`,
      'daily-patrol': '巡检一下当前站点的网络健康度，有哪些异常设备和风险链路？',
      'client-diagnose': '帮我排查 @Test_PC 体验评分只有 3 分且吞吐慢的根因，并给出修复建议。',
      'agui-report': '按连锁酒店 IT 巡检标准，生成今日站点智能运维日报并发布到 Reports 页面。',
      'agui-dashboard': '帮我搭建一个「无线射频干扰与 PoE 供电盯盘」自定义看板，挂载到 Dashboard。',
      'agui-script':
        '针对 BreakRoom_Eap_2 的 2.4G 高干扰和 PoE 告警，生成一段自动诊断与信道调优 CLI 脚本并挂载到 Network Tools。',
    }),
    [effectiveContext?.entityName],
  );

  // @ entities & / skills autocomplete items
  const suggestionItems = useMemo<TriggerSuggestionItem[]>(() => {
    if (triggerChar === '/') {
      return savedSkills.map((sk) => ({
        label: (
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[12px] font-medium text-[var(--omada-brand)]">
              {sk.slashCommand}
            </span>
            <span className="truncate text-[11.5px] text-[var(--omada-text-secondary)]">
              {sk.name}
            </span>
          </div>
        ),
        value: `skill:${sk.id}`,
      }));
    }

    const clientOptions: TriggerSuggestionItem[] = clients.slice(0, 4).map((c) => ({
      label: (
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium">@{c.name}</span>
          <span className="text-[11px] text-[var(--omada-text-secondary)]">
            Client · {c.experienceLabel}
          </span>
        </div>
      ),
      value: `entity:@${c.name}`,
    }));

    const deviceOptions: TriggerSuggestionItem[] = devices.slice(0, 4).map((d) => ({
      label: (
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium">@{d.name}</span>
          <span className="text-[11px] text-[var(--omada-text-secondary)]">
            {d.model}
          </span>
        </div>
      ),
      value: `entity:@${d.name}`,
    }));

    return [...clientOptions, ...deviceOptions];
  }, [triggerChar, savedSkills, clients, devices]);

  const handleSelectSuggestion = (val: string) => {
    if (val.startsWith('skill:')) {
      const id = val.slice('skill:'.length);
      const found = savedSkills.find((s) => s.id === id);
      if (found) {
        setDraftInput(found.promptTemplate);
      }
      setTriggerChar(null);
      return;
    }
    if (val.startsWith('entity:')) {
      const token = val.slice('entity:'.length);
      const next = draftInput.endsWith('@')
        ? `${draftInput.slice(0, -1)}${token} `
        : `${draftInput}${draftInput ? ' ' : ''}${token} `;
      setDraftInput(next);
      setTriggerChar(null);
    }
  };

  const renderMessageItem = (msg: AgUiChatMessage) => {
    const isUser = msg.role === 'user';
    const msgBotConfig =
      msg.agentSource === 'byoa-claude-mcp'
        ? DEFAULT_BYOA_BOT_CONFIG
        : agentSource === 'omada-agent'
          ? botAppearance
          : DEFAULT_OMADA_BOT_CONFIG;

    if (isUser) {
      return (
        <div key={msg.id} className="flex flex-col items-end gap-1">
          {msg.contextSnapshot?.entityName ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-2 py-0.5 text-[10.5px] text-[var(--omada-text-secondary)]">
              已附带上下文：@{msg.contextSnapshot.entityName}
            </span>
          ) : null}
          <Bubble
            placement="end"
            variant="filled"
            content={msg.content}
            styles={{
              content: {
                backgroundColor: 'var(--omada-brand)',
                color: '#FFFFFF',
                borderRadius: '14px 14px 4px 14px',
                fontSize: 13,
                maxWidth: '86%',
              },
            }}
          />
        </div>
      );
    }

    const isStreaming =
      msg.stage === 'connecting' ||
      msg.stage === 'thinking' ||
      msg.stage === 'calling-tool' ||
      msg.stage === 'writing';

    return (
      <div
        key={msg.id}
        className="flex flex-col gap-2"
        data-testid={`assistant-message-${msg.id}`}
      >
        {/* Presence header with animated BotAvatar + live shimmer status */}
        <AgentTurnPresenceRow
          config={msgBotConfig}
          stage={msg.stage}
          completed={msg.stage === 'idle' && Boolean(msg.content)}
          liveLabel={msg.liveStatusText}
          agentName={
            msg.agentSource === 'byoa-claude-mcp'
              ? 'BYOA · Claude Code (Omada MCP)'
              : 'Omada Agent'
          }
        />

        {/* Tool call trajectory */}
        {msg.toolSteps.length > 0 ? (
          <AgentTrajectoryPanel steps={msg.toolSteps} />
        ) : null}

        {/* Streaming / rendered Markdown response */}
        {msg.content ? (
          <Bubble
            placement="start"
            variant="outlined"
            streaming={isStreaming}
            styles={{
              content: {
                backgroundColor: 'var(--omada-bg-surface)',
                border: '1px solid var(--omada-border-divider)',
                boxShadow: isDark ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.03)',
                borderRadius: '4px 14px 14px 14px',
                padding: '10px 14px',
                width: '100%',
              },
            }}
            content={
              <div className="omada-ai-markdown">
                <XMarkdown
                  content={msg.content}
                  streaming={{
                    hasNextChunk: isStreaming,
                    incompleteMarkdown: 'complete',
                  }}
                />
                {msg.stage === 'writing' ? (
                  <span className="omada-ai-stream-cursor" aria-hidden="true" />
                ) : null}
              </div>
            }
          />
        ) : null}

        {/* Interactive AG-UI shortcut cards */}
        {msg.cards.length > 0 ? (
          <div className="flex flex-col gap-2">
            {msg.cards.map((card) => (
              <AgUiCardRenderer
                key={card.id}
                conversationId={activeConversation.id}
                messageId={msg.id}
                card={card}
              />
            ))}
          </div>
        ) : null}

        {/* Completion rating bar */}
        {!isStreaming && msg.content ? (
          <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-[var(--omada-text-tertiary)]">
            <span>{msg.createdAt}</span>
            <div className="inline-flex items-center gap-1.5">
              <span>本次回答有帮助吗？</span>
              <SRate
                value={msg.rating ?? 0}
                onChange={(val) => rateMessage(activeConversation.id, msg.id, val)}
                style={{ fontSize: 13 }}
              />
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const renderCopilotBody = (inModal: boolean) => {
    const conversationItems = conversations.map((c) => ({
      key: c.id,
      label: (
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12.5px]">{c.title}</span>
          {c.unread ? (
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--omada-brand)]" />
          ) : null}
        </div>
      ),
    }));

    return (
      <div className="flex h-full min-h-0 flex-col bg-[var(--omada-bg-surface)]">
        {/* Top Bar */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--omada-border-divider)] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <BotAvatar
              config={botAppearance}
              state={activeBotState}
              size={30}
              animated
              mouseInteractive
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[13.5px] font-semibold text-[var(--omada-text-primary)]">
                  Omada AI
                </span>
                <STag color={agentSource === 'byoa-claude-mcp' ? 'orange' : 'green'}>
                  {agentSource === 'byoa-claude-mcp' ? 'BYOA · MCP' : 'BYOS'}
                </STag>
              </div>
              {/* Agent Persona Switcher */}
              <div className="mt-0.5 inline-flex items-center gap-1">
                {(['omada-agent', 'byoa-claude-mcp'] as AgUiAgentSource[]).map((src) => {
                  const active = agentSource === src;
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setAgentSource(src)}
                      className={`cursor-pointer rounded px-1.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                        active
                          ? 'bg-[var(--omada-brand-bg-subtlest)] text-[var(--omada-brand)]'
                          : 'text-[var(--omada-text-tertiary)] hover:text-[var(--omada-text-primary)]'
                      }`}
                    >
                      {src === 'omada-agent' ? 'Omada Agent' : 'Claude Code (MCP)'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <STooltip title="新建会话" placement="bottomRight" destroyOnHidden>
              <button
                type="button"
                aria-label="New AI conversation"
                onClick={startNewConversation}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field)] hover:text-[var(--omada-text-primary)]"
              >
                <Plus size={15} />
              </button>
            </STooltip>

            <Popover
              open={historyOpen}
              onOpenChange={setHistoryOpen}
              trigger="click"
              placement="bottomRight"
              content={
                <div className="w-[240px]">
                  <div className="mb-1.5 px-1 text-[11.5px] font-semibold text-[var(--omada-text-secondary)]">
                    最近会话 ({conversations.length})
                  </div>
                  <Conversations
                    items={conversationItems}
                    activeKey={activeConversationId}
                    onActiveChange={(key) => {
                      selectConversation(key);
                      setHistoryOpen(false);
                    }}
                  />
                </div>
              }
            >
              <button
                type="button"
                aria-label="Conversation history"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field)] hover:text-[var(--omada-text-primary)]"
              >
                <History size={15} />
              </button>
            </Popover>

            <STooltip title="打开 Agent Hub 全屏工作台" placement="bottomRight" destroyOnHidden>
              <button
                type="button"
                aria-label="Open Agent Hub"
                onClick={() => {
                  setPanelOpen(false);
                  navigateToRoute('ai-agent');
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field)] hover:text-[var(--omada-text-primary)]"
              >
                <ExternalLink size={14} />
              </button>
            </STooltip>

            <STooltip
              title={inModal ? '切换回右侧边栏' : '放大为居中宽屏弹窗'}
              placement="bottomRight"
              destroyOnHidden
            >
              <button
                type="button"
                aria-label={inModal ? 'Switch to sidebar view' : 'Expand to modal view'}
                onClick={() => setViewMode(inModal ? 'sidebar' : 'modal')}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field)] hover:text-[var(--omada-text-primary)]"
              >
                {inModal ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            </STooltip>

            <STooltip title="收起（后台任务继续运行）" placement="bottomRight" destroyOnHidden>
              <button
                type="button"
                aria-label="Collapse Omada AI panel"
                onClick={() => setPanelOpen(false)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field)] hover:text-[var(--omada-text-primary)]"
              >
                <X size={15} />
              </button>
            </STooltip>
          </div>
        </div>

        {/* Scrollable Message Stream */}
        <div
          ref={scrollContainerRef}
          className="flex-1 space-y-4 overflow-y-auto px-3.5 py-3.5"
          style={{
            background: isDark ? 'rgba(255,255,255,0.015)' : '#F8FAFC',
          }}
        >
          {activeConversation.messages.length === 0 ? (
            <div className="space-y-4">
              {/* Hero Welcome Card */}
              <div className="rounded-xl border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-4">
                <div className="flex items-center gap-3">
                  <BotAvatar
                    config={botAppearance}
                    state="happy"
                    size={44}
                    animated
                    mouseInteractive
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--omada-text-primary)]">
                      <span>你好，我是 Omada AI Ops Copilot</span>
                      <Sparkles size={14} className="text-[var(--omada-brand)]" />
                    </div>
                    <p className="mt-0.5 mb-0 text-[12px] text-[var(--omada-text-secondary)]">
                      支持日常巡检、终端深度排障、AG-UI 动态构建 Dashboard / 日报 / 脚本，并兼容外部 Claude Code 通过 MCP 接入。
                    </p>
                  </div>
                </div>
              </div>

              {/* Contextual Prompts */}
              <div>
                <div className="mb-2 px-0.5 text-[11.5px] font-medium text-[var(--omada-text-secondary)]">
                  {effectiveContext?.entityType === 'client'
                    ? `已感知当前终端上下文：@${effectiveContext.entityName} — 点击一键排障`
                    : '推荐演示场景（点击直接触发工具调用与快捷卡片）'}
                </div>
                <Prompts
                  vertical
                  className="omada-ai-prompts"
                  items={promptItems}
                  onItemClick={({ data }) => {
                    const text = promptTextByKey[String(data.key)] ?? String(data.label ?? '');
                    sendMessage(text);
                  }}
                />
              </div>
            </div>
          ) : (
            activeConversation.messages.map((msg) => renderMessageItem(msg))
          )}
        </div>

        {/* Bottom Composer with Page Context Bar + @ / Autocomplete */}
        <div className="shrink-0 border-t border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-3">
          <Suggestion
            items={() => suggestionItems}
            onSelect={handleSelectSuggestion}
          >
            {({ onTrigger, onKeyDown }) => (
              <Sender
                value={draftInput}
                loading={isCurrentRunning}
                placeholder="输入问题，输入 @ 提及设备/终端，或输入 / 调起 Skill…"
                onChange={(nextVal) => {
                  setDraftInput(nextVal);
                  if (nextVal.endsWith('/')) {
                    setTriggerChar('/');
                    onTrigger('/');
                  } else if (nextVal.endsWith('@')) {
                    setTriggerChar('@');
                    onTrigger('@');
                  } else if (!nextVal) {
                    setTriggerChar(null);
                    onTrigger(false);
                  }
                }}
                onKeyDown={onKeyDown}
                onSubmit={(val) => {
                  onTrigger(false);
                  sendMessage(val);
                }}
                onCancel={stopActiveRun}
                header={
                  <Sender.Header
                    open={Boolean(effectiveContext)}
                    closable={false}
                    styles={{
                      header: {
                        padding: '6px 10px',
                        backgroundColor: 'var(--omada-bg-field)',
                      },
                      content: {
                        display: 'none',
                      },
                    }}
                    title={
                      effectiveContext ? (
                        <div className="flex w-full items-center justify-between gap-2 text-[11.5px]">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--omada-brand)]" />
                            <span className="truncate font-medium text-[var(--omada-text-primary)]">
                              上下文：{effectiveContext.siteLabel} / {effectiveContext.routeLabel}
                              {effectiveContext.entityName
                                ? ` · @${effectiveContext.entityName}`
                                : ''}
                            </span>
                            {effectiveContext.entityMeta ? (
                              <span className="hidden truncate text-[10.5px] text-[var(--omada-text-tertiary)] sm:inline">
                                ({effectiveContext.entityMeta})
                              </span>
                            ) : null}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <STooltip
                              title={contextLocked ? '解锁页面自动跟随' : '锁定当前上下文'}
                              placement="topRight"
                              destroyOnHidden
                            >
                              <button
                                type="button"
                                aria-label={contextLocked ? 'Unlock context' : 'Lock context'}
                                onClick={() => setContextLocked(!contextLocked)}
                                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[var(--omada-text-secondary)] hover:bg-[var(--omada-bg-surface)] hover:text-[var(--omada-brand)]"
                              >
                                {contextLocked ? <Lock size={12} /> : <Unlock size={12} />}
                              </button>
                            </STooltip>
                            <STooltip
                              title="移除本次上下文引用"
                              placement="topRight"
                              destroyOnHidden
                            >
                              <button
                                type="button"
                                aria-label="Dismiss page context"
                                onClick={() => setContextDismissed(true)}
                                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[var(--omada-text-secondary)] hover:bg-[var(--omada-bg-surface)] hover:text-[var(--omada-color-error)]"
                              >
                                <X size={12} />
                              </button>
                            </STooltip>
                          </div>
                        </div>
                      ) : null
                    }
                  />
                }
              />
            )}
          </Suggestion>

          <div className="mt-1.5 flex items-center justify-between px-1 text-[10.5px] text-[var(--omada-text-tertiary)]">
            <span>支持 @ 实体上下文 · / Skills · Dry-Run 安全审批</span>
            {!effectiveContext ? (
              <SButton
                size="small"
                variant="link"
                onClick={() => setContextDismissed(false)}
              >
                恢复页面上下文
              </SButton>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  return (
    <XProvider theme={xTheme}>
      {/* Bottom-right Floating AI Avatar Trigger Button (visible when panel is collapsed) */}
      {!panelOpen ? (
        <STooltip
          placement="left"
          destroyOnHidden
          title={
            isAnyRunActive
              ? 'Omada AI · 后台分析中…'
              : effectiveContext?.entityName
                ? `排查 @${effectiveContext.entityName}`
                : '唤起 Omada AI'
          }
        >
          <button
            type="button"
            data-testid="omada-ai-fab"
            aria-label="Open Omada AI Copilot"
            onClick={() => setPanelOpen(true)}
            className="omada-ai-fab"
          >
            {isAnyRunActive ? <span className="omada-ai-fab-ring" /> : null}
            <BotAvatar
              config={botAppearance}
              state={activeBotState}
              size={38}
              animated
              mouseInteractive
            />
            {unreadCount > 0 ? (
              <span
                data-testid="omada-ai-unread-badge"
                className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--omada-color-error)] px-1.5 text-[11px] font-semibold text-white shadow-xs"
              >
                {unreadCount}
              </span>
            ) : null}
          </button>
        </STooltip>
      ) : null}

      {/* Right Resizable Sidebar Mode */}
      {panelOpen && viewMode === 'sidebar' ? (
        <aside
          data-testid="omada-ai-sidebar"
          aria-label="Omada AI Assistant"
          className="omada-ai-sidebar"
          style={{ width: sidebarWidth }}
        >
          <div
            className="omada-ai-resize-handle"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize AI sidebar"
            onMouseDown={(event) => {
              resizingRef.current = {
                startX: event.clientX,
                startWidth: sidebarWidth,
              };
            }}
          />
          {renderCopilotBody(false)}
        </aside>
      ) : null}

      {/* Centered Wide Modal Mode */}
      {panelOpen && viewMode === 'modal' ? (
        <SModal
          open
          width={920}
          footer={null}
          closable={false}
          destroyOnHidden
          onCancel={() => setPanelOpen(false)}
          styles={{
            body: {
              padding: 0,
              height: '76vh',
              overflow: 'hidden',
              borderRadius: 10,
            },
          }}
        >
          {renderCopilotBody(true)}
        </SModal>
      ) : null}
    </XProvider>
  );
};
