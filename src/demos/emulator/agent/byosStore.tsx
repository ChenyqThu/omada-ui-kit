import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useOmadaAgent, useOmadaNotification } from '@/omada';
import type { EmulatorClientRecord } from '../clients/clientsData';
import type { EmulatorDeviceRecord } from '../devices/devicesData';
import {
  DEFAULT_BYOA_BOT_CONFIG,
  DEFAULT_OMADA_BOT_CONFIG,
  INITIAL_BYOS_SKILLS,
  INITIAL_CUSTOM_SCHEDULES,
  INITIAL_MCP_API_KEYS,
  type ActivePageContext,
  type AgUiAgentSource,
  type AgUiCardPayload,
  type AgUiChatMessage,
  type AgUiConversation,
  type AgUiToolStep,
  type BotAppearanceConfig,
  type ByosDashboardArtifact,
  type ByosReportArtifact,
  type ByosScriptArtifact,
  type ByosSkillItem,
  type CustomAgentSchedule,
  type McpApiKeyRecord,
} from './aguiProtocol';
import type { AgUiTurnStage } from './bot-avatar';
import { runSimulatedAgentTurn } from './mockAgentEngine';

export interface ByosHostBridge {
  activeContext: ActivePageContext;
  devices: EmulatorDeviceRecord[];
  clients: EmulatorClientRecord[];
  navigateToRoute: (routeKey: string) => void;
  inspectDevice: (deviceNameOrKey: string, expandPorts?: boolean) => void;
  inspectClient: (clientNameOrKey: string) => void;
  applyClientFix: (clientKey: string) => void;
  revertClientFix: (clientKey: string) => void;
  resolveApInterference: (incidentKey: string) => void;
  revertApInterference: (incidentKey: string) => void;
}

export interface ByosDemoContextValue {
  // Panel & view state
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  openCopilot: (options?: { prefillPrompt?: string; autoSubmit?: boolean; forceClientContext?: EmulatorClientRecord }) => void;
  viewMode: 'sidebar' | 'modal';
  setViewMode: (mode: 'sidebar' | 'modal') => void;
  sidebarWidth: number;
  setSidebarWidth: (width: number) => void;
  draftInput: string;
  setDraftInput: (val: string) => void;

  // Agent persona & BYOA source
  agentSource: AgUiAgentSource;
  setAgentSource: (source: AgUiAgentSource) => void;
  botAppearance: BotAppearanceConfig;
  setBotAppearance: (next: BotAppearanceConfig) => void;

  // Context bar
  effectiveContext: ActivePageContext | null;
  contextLocked: boolean;
  setContextLocked: (locked: boolean) => void;
  contextDismissed: boolean;
  setContextDismissed: (dismissed: boolean) => void;

  // Conversations & streaming
  conversations: AgUiConversation[];
  activeConversationId: string;
  activeConversation: AgUiConversation;
  selectConversation: (id: string) => void;
  startNewConversation: () => void;
  sendMessage: (promptText: string, overrideSource?: AgUiAgentSource) => void;
  stopActiveRun: () => void;
  isAnyRunActive: boolean;
  unreadCount: number;
  rateMessage: (conversationId: string, messageId: string, rating: number) => void;
  handleApprovalDecision: (
    conversationId: string,
    messageId: string,
    approvalId: string,
    decision: 'approved' | 'rejected' | 'rolled-back',
  ) => void;

  // BYOS mounted artifacts & navigation requests
  customDashboards: ByosDashboardArtifact[];
  generatedReports: ByosReportArtifact[];
  generatedScripts: ByosScriptArtifact[];
  savedSkills: ByosSkillItem[];
  scheduledTasks: CustomAgentSchedule[];
  mcpApiKeys: McpApiKeyRecord[];
  requestedDashboardTab: string | null;
  clearRequestedDashboardTab: () => void;
  requestedReportTab: string | null;
  clearRequestedReportTab: () => void;
  requestedNetworkToolsTab: string | null;
  clearRequestedNetworkToolsTab: () => void;
  requestedScriptId: string | null;
  clearRequestedScriptId: () => void;

  // Card jump & artifact management actions
  navigateToRoute: (routeKey: string) => void;
  jumpToTopology: () => void;
  jumpToDevice: (deviceNameOrKey: string, expandPorts?: boolean) => void;
  jumpToClient: (clientNameOrKey: string) => void;
  jumpToDashboardView: (dashboardId: string) => void;
  jumpToReportView: (reportId: string) => void;
  jumpToScriptRunner: (scriptId: string) => void;
  removeCustomDashboard: (dashboardId: string) => void;
  toggleReportSchedule: (reportId: string) => void;
  saveScriptAsSkill: (scriptId: string) => void;
  toggleCustomSchedule: (scheduleId: string) => void;
  generateMcpApiKey: (name: string, scope: string, mode: McpApiKeyRecord['mode']) => string;
  toggleMcpApiKeyStatus: (keyId: string) => void;
  triggerExternalClaudeMcpDemo: () => void;

  // Host datasets for BYOS widgets
  devices: EmulatorDeviceRecord[];
  clients: EmulatorClientRecord[];
}

const ByosDemoContext = createContext<ByosDemoContextValue | null>(null);

function createEmptyConversation(agentSource: AgUiAgentSource): AgUiConversation {
  const now = new Date();
  const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return {
    id: `conv-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    title: '新对话 · Omada AI',
    createdAt: timeLabel,
    updatedAt: timeLabel,
    agentSource,
    status: 'idle',
    unread: false,
    messages: [],
  };
}

export interface ByosDemoProviderProps {
  host: ByosHostBridge;
  children: React.ReactNode;
}

export const ByosDemoProvider: React.FC<ByosDemoProviderProps> = ({
  host,
  children,
}) => {
  const notification = useOmadaNotification();
  const omadaAgentRuntime = useOmadaAgent();

  const [panelOpen, setPanelOpenState] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'sidebar' | 'modal'>('sidebar');
  const [sidebarWidth, setSidebarWidth] = useState<number>(468);
  const [draftInput, setDraftInput] = useState<string>('');

  const [agentSource, setAgentSourceState] = useState<AgUiAgentSource>('omada-agent');
  const [omadaBotAppearance, setOmadaBotAppearance] = useState<BotAppearanceConfig>(
    DEFAULT_OMADA_BOT_CONFIG,
  );
  const [byoaBotAppearance, setByoaBotAppearance] = useState<BotAppearanceConfig>(
    DEFAULT_BYOA_BOT_CONFIG,
  );

  const [contextLocked, setContextLocked] = useState<boolean>(false);
  const [lockedContextSnapshot, setLockedContextSnapshot] = useState<ActivePageContext | null>(
    null,
  );
  const [contextDismissed, setContextDismissed] = useState<boolean>(false);

  const [conversations, setConversations] = useState<AgUiConversation[]>(() => [
    createEmptyConversation('omada-agent'),
  ]);
  const [activeConversationId, setActiveConversationId] = useState<string>(
    () => conversations[0].id,
  );

  const [customDashboards, setCustomDashboards] = useState<ByosDashboardArtifact[]>([]);
  const [generatedReports, setGeneratedReports] = useState<ByosReportArtifact[]>([]);
  const [generatedScripts, setGeneratedScripts] = useState<ByosScriptArtifact[]>([]);
  const [savedSkills, setSavedSkills] = useState<ByosSkillItem[]>(INITIAL_BYOS_SKILLS);
  const [scheduledTasks, setScheduledTasks] = useState<CustomAgentSchedule[]>(
    INITIAL_CUSTOM_SCHEDULES,
  );
  const [mcpApiKeys, setMcpApiKeys] = useState<McpApiKeyRecord[]>(INITIAL_MCP_API_KEYS);

  const [requestedDashboardTab, setRequestedDashboardTab] = useState<string | null>(null);
  const [requestedReportTab, setRequestedReportTab] = useState<string | null>(null);
  const [requestedNetworkToolsTab, setRequestedNetworkToolsTab] = useState<string | null>(null);
  const [requestedScriptId, setRequestedScriptId] = useState<string | null>(null);

  const panelOpenRef = useRef(panelOpen);
  panelOpenRef.current = panelOpen;

  const hostRef = useRef(host);
  hostRef.current = host;

  const conversationsRef = useRef(conversations);
  conversationsRef.current = conversations;

  const generatedReportsRef = useRef(generatedReports);
  generatedReportsRef.current = generatedReports;

  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());

  const botAppearance =
    agentSource === 'byoa-claude-mcp' ? byoaBotAppearance : omadaBotAppearance;

  const setBotAppearance = useCallback(
    (next: BotAppearanceConfig) => {
      if (agentSource === 'byoa-claude-mcp') {
        setByoaBotAppearance(next);
      } else {
        setOmadaBotAppearance(next);
      }
    },
    [agentSource],
  );

  const setAgentSource = useCallback((next: AgUiAgentSource) => {
    setAgentSourceState(next);
  }, []);

  const handleSetContextLocked = useCallback(
    (locked: boolean) => {
      setContextLocked(locked);
      if (locked) {
        setLockedContextSnapshot(hostRef.current.activeContext);
        setContextDismissed(false);
      } else {
        setLockedContextSnapshot(null);
      }
    },
    [],
  );

  const effectiveContext: ActivePageContext | null = useMemo(() => {
    if (contextDismissed) return null;
    if (contextLocked && lockedContextSnapshot) return lockedContextSnapshot;
    return host.activeContext;
  }, [contextDismissed, contextLocked, lockedContextSnapshot, host.activeContext]);

  const setPanelOpen = useCallback((open: boolean) => {
    setPanelOpenState(open);
    if (open) {
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConversationId ? { ...c, unread: false } : c)),
      );
    }
  }, [activeConversationId]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ?? conversations[0],
    [conversations, activeConversationId],
  );

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: false } : c)),
    );
  }, []);

  const startNewConversation = useCallback(() => {
    const fresh = createEmptyConversation(agentSource);
    setConversations((prev) => [fresh, ...prev]);
    setActiveConversationId(fresh.id);
    setContextDismissed(false);
  }, [agentSource]);

  const updateAssistantMessage = useCallback(
    (
      convId: string,
      msgId: string,
      updater: (msg: AgUiChatMessage) => AgUiChatMessage,
    ) => {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== convId) return conv;
          return {
            ...conv,
            messages: conv.messages.map((m) => (m.id === msgId ? updater(m) : m)),
          };
        }),
      );
    },
    [],
  );

  const sendMessage = useCallback(
    (rawText: string, overrideSource?: AgUiAgentSource) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;

      const sourceToUse = overrideSource ?? agentSource;
      const convId = activeConversationId;
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const contextSnap = effectiveContext;

      const displayPrompt = trimmed.startsWith('__BYOA_CLAUDE_PUSH__')
        ? '通过 Omada MCP Server 读取站点状态，自动构建酒店无线/PoE 自定义看板与晨间日报并推送到平台。'
        : trimmed;

      const userMsgId = `msg-u-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
      const assistantMsgId = `msg-a-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;

      const userMsg: AgUiChatMessage = {
        id: userMsgId,
        role: 'user',
        content: displayPrompt,
        contextSnapshot: contextSnap,
        agentSource: sourceToUse,
        stage: 'idle',
        toolSteps: [],
        cards: [],
        createdAt: timeLabel,
      };

      const assistantMsg: AgUiChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        agentSource: sourceToUse,
        stage: 'connecting',
        liveStatusText: '正在建立 Agent 会话连接…',
        toolSteps: [],
        cards: [],
        createdAt: timeLabel,
      };

      // Abort any existing run in this conversation
      const existingAbort = abortControllersRef.current.get(convId);
      if (existingAbort) {
        existingAbort.abort();
      }
      const controller = new AbortController();
      abortControllersRef.current.set(convId, controller);

      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== convId) return conv;
          const nextTitle =
            conv.messages.length === 0
              ? displayPrompt.slice(0, 24) + (displayPrompt.length > 24 ? '…' : '')
              : conv.title;
          return {
            ...conv,
            title: nextTitle,
            updatedAt: timeLabel,
            agentSource: sourceToUse,
            status: 'running',
            unread: false,
            messages: [...conv.messages, userMsg, assistantMsg],
          };
        }),
      );

      setDraftInput('');

      void runSimulatedAgentTurn(
        {
          prompt: trimmed,
          agentSource: sourceToUse,
          context: contextSnap,
          devices: hostRef.current.devices,
          clients: hostRef.current.clients,
          agentRuntime: omadaAgentRuntime,
          signal: controller.signal,
        },
        {
          onStageChange: (stage: AgUiTurnStage, liveStatusText?: string) => {
            updateAssistantMessage(convId, assistantMsgId, (m) => ({
              ...m,
              stage,
              liveStatusText,
            }));
          },
          onToolStepUpsert: (step: AgUiToolStep) => {
            updateAssistantMessage(convId, assistantMsgId, (m) => {
              const exists = m.toolSteps.some((s) => s.id === step.id);
              return {
                ...m,
                toolSteps: exists
                  ? m.toolSteps.map((s) => (s.id === step.id ? step : s))
                  : [...m.toolSteps, step],
              };
            });
          },
          onTextChunk: (fullText: string) => {
            updateAssistantMessage(convId, assistantMsgId, (m) => ({
              ...m,
              content: fullText,
            }));
          },
          onCardEmit: (card: AgUiCardPayload) => {
            updateAssistantMessage(convId, assistantMsgId, (m) => ({
              ...m,
              cards: [...m.cards, card],
            }));
          },
          onMountDashboard: (artifact: ByosDashboardArtifact) => {
            setCustomDashboards((prev) => {
              const filtered = prev.filter((d) => d.title !== artifact.title);
              return [...filtered, artifact];
            });
          },
          onMountReport: (artifact: ByosReportArtifact) => {
            setGeneratedReports((prev) => {
              const filtered = prev.filter((r) => r.title !== artifact.title);
              return [...filtered, artifact];
            });
          },
          onMountScript: (artifact: ByosScriptArtifact) => {
            setGeneratedScripts((prev) => {
              const filtered = prev.filter((s) => s.title !== artifact.title);
              return [artifact, ...filtered];
            });
          },
        },
      )
        .then(({ finalStage }) => {
          abortControllersRef.current.delete(convId);
          updateAssistantMessage(convId, assistantMsgId, (m) => ({
            ...m,
            stage: finalStage,
            liveStatusText: undefined,
          }));
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== convId) return c;
              const isHidden = !panelOpenRef.current;
              return {
                ...c,
                status: finalStage === 'awaiting-approval' ? 'awaiting-approval' : 'completed',
                unread: isHidden ? true : c.unread,
              };
            }),
          );
        })
        .catch((err: unknown) => {
          abortControllersRef.current.delete(convId);
          const isAbort =
            err instanceof DOMException && err.name === 'AbortError';
          updateAssistantMessage(convId, assistantMsgId, (m) => ({
            ...m,
            stage: isAbort ? 'idle' : 'error',
            content: isAbort
              ? `${m.content}${m.content ? '\n\n' : ''}*任务已由用户手动停止，已采集的证据已保留。*`
              : `${m.content}\n\n执行中断：${String(err)}`,
          }));
          setConversations((prev) =>
            prev.map((c) => (c.id === convId ? { ...c, status: 'idle' } : c)),
          );
        });
    },
    [agentSource, activeConversationId, effectiveContext, omadaAgentRuntime, updateAssistantMessage],
  );

  const stopActiveRun = useCallback(() => {
    const controller = abortControllersRef.current.get(activeConversationId);
    if (controller) {
      controller.abort();
      abortControllersRef.current.delete(activeConversationId);
    }
  }, [activeConversationId]);

  const openCopilot = useCallback(
    (options?: {
      prefillPrompt?: string;
      autoSubmit?: boolean;
      forceClientContext?: EmulatorClientRecord;
    }) => {
      setPanelOpenState(true);
      setContextDismissed(false);
      if (options?.forceClientContext) {
        const client = options.forceClientContext;
        setLockedContextSnapshot({
          siteKey: hostRef.current.activeContext.siteKey,
          siteLabel: hostRef.current.activeContext.siteLabel,
          routeKey: 'clients',
          routeLabel: 'Clients',
          entityType: 'client',
          entityKey: client.key,
          entityName: client.name,
          entityMeta: `${client.ipAddress} · ${client.experienceLabel}`,
        });
        setContextLocked(true);
      }
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConversationId ? { ...c, unread: false } : c)),
      );
      if (options?.prefillPrompt) {
        if (options.autoSubmit) {
          sendMessage(options.prefillPrompt);
        } else {
          setDraftInput(options.prefillPrompt);
        }
      }
    },
    [activeConversationId, sendMessage],
  );

  const rateMessage = useCallback(
    (conversationId: string, messageId: string, rating: number) => {
      updateAssistantMessage(conversationId, messageId, (m) => ({
        ...m,
        rating,
      }));
      notification.success({
        title: '感谢反馈',
        description: `已提交 ${rating} 星评价，用于持续优化 Omada Agent 评测集。`,
      });
    },
    [notification, updateAssistantMessage],
  );

  const handleApprovalDecision = useCallback(
    (
      conversationId: string,
      messageId: string,
      approvalId: string,
      decision: 'approved' | 'rejected' | 'rolled-back',
    ) => {
      const conv = conversationsRef.current.find((c) => c.id === conversationId);
      const msg = conv?.messages.find((m) => m.id === messageId);
      const resolvedCard = msg?.cards.find(
        (c): c is Extract<AgUiCardPayload, { kind: 'approval' }> =>
          c.kind === 'approval' && c.approvalId === approvalId,
      );

      updateAssistantMessage(conversationId, messageId, (m) => ({
        ...m,
        stage: decision === 'approved' ? 'idle' : m.stage === 'awaiting-approval' ? 'idle' : m.stage,
        cards: m.cards.map((card) => {
          if (card.kind === 'approval' && card.approvalId === approvalId) {
            return { ...card, status: decision };
          }
          if (
            card.kind === 'client' &&
            card.clientKey === 'test-pc' &&
            decision === 'approved'
          ) {
            return {
              ...card,
              experienceBucket: 'good',
              experienceLabel: 'Good - 10',
              throughput: '184.50 Mbps',
              rootCauseSummary: '已批准解除异常限速，体验与吞吐恢复正常',
            };
          }
          if (
            card.kind === 'client' &&
            card.clientKey === 'test-pc' &&
            decision === 'rolled-back'
          ) {
            return {
              ...card,
              experienceBucket: 'poor',
              experienceLabel: 'Poor - 3',
              throughput: '19.16 Kbps',
              rootCauseSummary: '已回滚至变更前配置状态（Guest_Fallback_20Kbps）',
            };
          }
          return card;
        }),
      }));

      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, status: 'completed' } : c)),
      );

      if (!resolvedCard) return;

      if (decision === 'approved') {
        if (resolvedCard.actionKind === 'fix-client-ratelimit') {
          hostRef.current.applyClientFix(resolvedCard.targetKey);
        } else {
          hostRef.current.resolveApInterference(resolvedCard.targetKey);
        }
        notification.success({
          title: '变更已批准并执行',
          description: `${resolvedCard.title} 已下发生效，审计记录已保存。`,
        });
      } else if (decision === 'rolled-back') {
        if (resolvedCard.actionKind === 'fix-client-ratelimit') {
          hostRef.current.revertClientFix(resolvedCard.targetKey);
        } else {
          hostRef.current.revertApInterference(resolvedCard.targetKey);
        }
        notification.info({
          title: '变更已回滚',
          description: `已将 ${resolvedCard.targetLabel} 恢复至变更前快照。`,
        });
      } else {
        notification.info({
          title: '已拒绝变更执行',
          description: '未对生产网络配置进行任何修改。',
        });
      }
    },
    [notification, updateAssistantMessage],
  );

  // Jump helpers
  const navigateToRoute = useCallback(
    (routeKey: string) => {
      if (viewMode === 'modal') {
        setViewMode('sidebar');
      }
      hostRef.current.navigateToRoute(routeKey);
    },
    [viewMode],
  );

  const jumpToTopology = useCallback(() => {
    setRequestedDashboardTab('topology');
    hostRef.current.navigateToRoute('dashboard');
    if (viewMode === 'modal') {
      setViewMode('sidebar');
    }
  }, [viewMode]);

  const jumpToDevice = useCallback(
    (deviceNameOrKey: string, expandPorts = false) => {
      if (viewMode === 'modal') {
        setViewMode('sidebar');
      }
      hostRef.current.inspectDevice(deviceNameOrKey, expandPorts);
    },
    [viewMode],
  );

  const jumpToClient = useCallback(
    (clientNameOrKey: string) => {
      if (viewMode === 'modal') {
        setViewMode('sidebar');
      }
      hostRef.current.navigateToRoute('clients');
      hostRef.current.inspectClient(clientNameOrKey);
    },
    [viewMode],
  );

  const jumpToDashboardView = useCallback(
    (dashboardId: string) => {
      setRequestedDashboardTab(dashboardId);
      hostRef.current.navigateToRoute('dashboard');
      if (viewMode === 'modal') {
        setViewMode('sidebar');
      }
    },
    [viewMode],
  );

  const jumpToReportView = useCallback(
    (reportId: string) => {
      setRequestedReportTab(reportId);
      hostRef.current.navigateToRoute('report');
      if (viewMode === 'modal') {
        setViewMode('sidebar');
      }
    },
    [viewMode],
  );

  const jumpToScriptRunner = useCallback(
    (scriptId: string) => {
      setRequestedNetworkToolsTab('byos-scripts');
      setRequestedScriptId(scriptId);
      hostRef.current.navigateToRoute('network-tools');
      if (viewMode === 'modal') {
        setViewMode('sidebar');
      }
    },
    [viewMode],
  );

  const removeCustomDashboard = useCallback(
    (dashboardId: string) => {
      setCustomDashboards((prev) => prev.filter((d) => d.dashboardId !== dashboardId));
      notification.info({
        title: '已移除自定义看板',
        description: '该 BYOS 视图已从 Dashboard 胶囊栏卸载。',
      });
    },
    [notification],
  );

  const toggleReportSchedule = useCallback(
    (reportId: string) => {
      const targetReport = generatedReportsRef.current.find(
        (rep) => rep.reportId === reportId,
      );
      setGeneratedReports((prev) =>
        prev.map((rep) =>
          rep.reportId === reportId
            ? { ...rep, scheduledWeekly: !rep.scheduledWeekly }
            : rep,
        ),
      );
      setConversations((prev) =>
        prev.map((conv) => ({
          ...conv,
          messages: conv.messages.map((m) => ({
            ...m,
            cards: m.cards.map((c) =>
              c.kind === 'byos-report' && c.reportId === reportId
                ? { ...c, scheduledWeekly: !c.scheduledWeekly }
                : c,
            ),
          })),
        })),
      );

      setScheduledTasks((prev) => {
        const exists = prev.some((s) => s.reportId === reportId);
        if (exists) {
          return prev.map((s) =>
            s.reportId === reportId ? { ...s, enabled: !s.enabled } : s,
          );
        }
        return [
          {
            id: `sched-rep-${Date.now()}`,
            name: targetReport?.title ?? '每日智能运维巡检日报',
            cronLabel: '每周一 09:00 (Asia/Shanghai)',
            scopeLabel: 'Main Office Floor (Site Admin)',
            outputLabel: '自动挂载至 Insights → Reports',
            enabled: true,
            lastRunAt: 'Just scheduled',
            reportId,
          },
          ...prev,
        ];
      });

      notification.success({
        title: 'Custom Agent 定时任务已更新',
        description: '已绑定每周一 09:00 自动执行并将结果同步至 Reports 页签。',
      });
    },
    [notification],
  );

  const saveScriptAsSkill = useCallback(
    (scriptId: string) => {
      const target = generatedScripts.find((s) => s.scriptId === scriptId);
      if (!target) return;

      setGeneratedScripts((prev) =>
        prev.map((s) => (s.scriptId === scriptId ? { ...s, savedAsSkill: true } : s)),
      );
      setConversations((prev) =>
        prev.map((conv) => ({
          ...conv,
          messages: conv.messages.map((m) => ({
            ...m,
            cards: m.cards.map((c) =>
              c.kind === 'byos-script' && c.scriptId === scriptId
                ? { ...c, savedAsSkill: true }
                : c,
            ),
          })),
        })),
      );
      setSavedSkills((prev) => {
        if (prev.some((sk) => sk.id === `personal-${scriptId}`)) return prev;
        return [
          {
            id: `personal-${scriptId}`,
            slashCommand: '/rf-poe-tune',
            name: target.title,
            description: target.description,
            source: 'personal',
            promptTemplate: `运行个人 Skill「${target.title}」，对 ${target.targetDevice} 进行射频与 PoE 巡检并生成 Dry-Run 脚本。`,
          },
          ...prev,
        ];
      });

      notification.success({
        title: '已保存为个人 Skill',
        description: `后续在对话框输入 /rf-poe-tune 即可复用「${target.title}」。`,
      });
    },
    [generatedScripts, notification],
  );

  const toggleCustomSchedule = useCallback((scheduleId: string) => {
    setScheduledTasks((prev) =>
      prev.map((s) => (s.id === scheduleId ? { ...s, enabled: !s.enabled } : s)),
    );
  }, []);

  const generateMcpApiKey = useCallback(
    (name: string, scope: string, mode: McpApiKeyRecord['mode']): string => {
      const rand = `${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`;
      const fullKey = `omd_live_${rand}`;
      const maskedKey = `omd_live_${rand.slice(0, 4)}••••••••${rand.slice(-4)}`;
      setMcpApiKeys((prev) => [
        {
          id: `mcp-key-${Date.now()}`,
          name: name.trim() || 'Custom Agent MCP Key',
          maskedKey,
          scope,
          mode,
          status: 'Active',
          lastUsed: 'Never',
        },
        ...prev,
      ]);
      return fullKey;
    },
    [],
  );

  const toggleMcpApiKeyStatus = useCallback((keyId: string) => {
    setMcpApiKeys((prev) =>
      prev.map((k) =>
        k.id === keyId
          ? { ...k, status: k.status === 'Active' ? 'Disabled' : 'Active' }
          : k,
      ),
    );
  }, []);

  const triggerExternalClaudeMcpDemo = useCallback(() => {
    setAgentSourceState('byoa-claude-mcp');
    setPanelOpenState(true);
    setViewMode('sidebar');
    sendMessage('__BYOA_CLAUDE_PUSH__', 'byoa-claude-mcp');
  }, [sendMessage]);

  const isAnyRunActive = useMemo(
    () => conversations.some((c) => c.status === 'running'),
    [conversations],
  );

  const unreadCount = useMemo(
    () => conversations.filter((c) => c.unread).length,
    [conversations],
  );

  const value = useMemo<ByosDemoContextValue>(
    () => ({
      panelOpen,
      setPanelOpen,
      openCopilot,
      viewMode,
      setViewMode,
      sidebarWidth,
      setSidebarWidth,
      draftInput,
      setDraftInput,
      agentSource,
      setAgentSource,
      botAppearance,
      setBotAppearance,
      effectiveContext,
      contextLocked,
      setContextLocked: handleSetContextLocked,
      contextDismissed,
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
      handleApprovalDecision,
      customDashboards,
      generatedReports,
      generatedScripts,
      savedSkills,
      scheduledTasks,
      mcpApiKeys,
      requestedDashboardTab,
      clearRequestedDashboardTab: () => setRequestedDashboardTab(null),
      requestedReportTab,
      clearRequestedReportTab: () => setRequestedReportTab(null),
      requestedNetworkToolsTab,
      clearRequestedNetworkToolsTab: () => setRequestedNetworkToolsTab(null),
      requestedScriptId,
      clearRequestedScriptId: () => setRequestedScriptId(null),
      navigateToRoute,
      jumpToTopology,
      jumpToDevice,
      jumpToClient,
      jumpToDashboardView,
      jumpToReportView,
      jumpToScriptRunner,
      removeCustomDashboard,
      toggleReportSchedule,
      saveScriptAsSkill,
      toggleCustomSchedule,
      generateMcpApiKey,
      toggleMcpApiKeyStatus,
      triggerExternalClaudeMcpDemo,
      devices: host.devices,
      clients: host.clients,
    }),
    [
      panelOpen,
      setPanelOpen,
      openCopilot,
      viewMode,
      sidebarWidth,
      draftInput,
      agentSource,
      setAgentSource,
      botAppearance,
      setBotAppearance,
      effectiveContext,
      contextLocked,
      handleSetContextLocked,
      contextDismissed,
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
      handleApprovalDecision,
      customDashboards,
      generatedReports,
      generatedScripts,
      savedSkills,
      scheduledTasks,
      mcpApiKeys,
      requestedDashboardTab,
      requestedReportTab,
      requestedNetworkToolsTab,
      requestedScriptId,
      navigateToRoute,
      jumpToTopology,
      jumpToDevice,
      jumpToClient,
      jumpToDashboardView,
      jumpToReportView,
      jumpToScriptRunner,
      removeCustomDashboard,
      toggleReportSchedule,
      saveScriptAsSkill,
      toggleCustomSchedule,
      generateMcpApiKey,
      toggleMcpApiKeyStatus,
      triggerExternalClaudeMcpDemo,
      host.devices,
      host.clients,
    ],
  );

  return (
    <ByosDemoContext.Provider value={value}>{children}</ByosDemoContext.Provider>
  );
};

export function useByosDemo(): ByosDemoContextValue {
  const ctx = useContext(ByosDemoContext);
  if (!ctx) {
    throw new Error('useByosDemo must be used inside <ByosDemoProvider>.');
  }
  return ctx;
}

export function useByosDemoOptional(): ByosDemoContextValue | null {
  return useContext(ByosDemoContext);
}
