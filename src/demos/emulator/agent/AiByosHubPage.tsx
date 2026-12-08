import React, { useMemo, useState } from 'react';
import { Input, Select, Switch } from 'antd';
import {
  ArrowRight,
  CalendarClock,
  Copy,
  FileBarChart2,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  Plug,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  SButton,
  SCard,
  SModal,
  SPageHeader,
  STable,
  STabs,
  STag,
  useOmadaNotification,
} from '@/omada';
import type { McpApiKeyRecord } from './aguiProtocol';
import { BOT_AVATAR_SHAPES, BotAvatar, type BotColor, type BotShape } from './bot-avatar';
import { useByosDemo } from './byosStore';

const AVATAR_COLOR_SWATCHES: Array<{ key: BotColor; label: string; hex: string }> = [
  { key: 'omada', label: 'Omada Green', hex: '#00A870' },
  { key: 'orange', label: 'Claude Orange', hex: '#FF7043' },
  { key: 'blue', label: 'Cloud Blue', hex: '#3D8BFF' },
  { key: 'purple', label: 'Violet', hex: '#8F6BFF' },
  { key: 'teal', label: 'Teal', hex: '#2BBBAD' },
];

const MCP_ENDPOINT_URL = 'https://mcp.omada.tplinkcloud.com/v1/sse';

/**
 * Dedicated `#/ai-agent` Hub Page showcasing the full Omada BYOA → BYOS architecture:
 * - Tab 1: Conversations, Custom Agent Schedules & Living BotAvatar Studio
 * - Tab 2: Mounted BYOS Solutions (Dashboards, Reports, CLI Scripts, Skills)
 * - Tab 3: BYOA · Omada MCP Server (Shared Open API Keys, Claude Code / Cursor config & 1-click push demo)
 */
export const AiByosHubPage: React.FC = () => {
  const notification = useOmadaNotification();
  const {
    conversations,
    selectConversation,
    openCopilot,
    botAppearance,
    setBotAppearance,
    agentSource,
    setAgentSource,
    customDashboards,
    generatedReports,
    generatedScripts,
    savedSkills,
    scheduledTasks,
    toggleCustomSchedule,
    mcpApiKeys,
    generateMcpApiKey,
    toggleMcpApiKeyStatus,
    jumpToDashboardView,
    jumpToReportView,
    jumpToScriptRunner,
    triggerExternalClaudeMcpDemo,
  } = useByosDemo();

  const [activeTab, setActiveTab] = useState<string>('byoa-mcp');
  const [clientGuideTab, setClientGuideTab] = useState<'claude' | 'cursor'>('claude');

  // Generate MCP API Key modal state
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('Claude Code · Branch Site Ops');
  const [newKeyScope, setNewKeyScope] = useState('Main Office Floor (Site Admin)');
  const [newKeyMode, setNewKeyMode] = useState<McpApiKeyRecord['mode']>('Read + Dry-Run');
  const [revealedKey, setRevealedKey] = useState<string | null>(null);

  const claudeSnippet = useMemo(
    () =>
      JSON.stringify(
        {
          mcpServers: {
            'omada-controller': {
              url: MCP_ENDPOINT_URL,
              headers: {
                Authorization: `Bearer ${revealedKey ?? 'omd_live_9f8a_your_api_key'}`,
                'X-Omada-Site': 'main-office-floor',
              },
            },
          },
        },
        null,
        2,
      ),
    [revealedKey],
  );

  const cursorSnippet = useMemo(
    () =>
      `# Cursor ~/.cursor/mcp.json\n` +
      `claude mcp add --transport sse omada-controller ${MCP_ENDPOINT_URL} \\\n` +
      `  --header "Authorization: Bearer ${revealedKey ?? 'omd_live_3b12_your_api_key'}"`,
    [revealedKey],
  );

  const handleCopy = (text: string, label: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    notification.success({
      title: '已复制',
      description: `${label} 已复制到剪贴板。`,
    });
  };

  const handleCreateKey = () => {
    const full = generateMcpApiKey(newKeyName, newKeyScope, newKeyMode);
    setRevealedKey(full);
    notification.success({
      title: 'MCP API Key 已生成',
      description: '请立即复制保存完整密钥，关闭弹窗后仅展示脱敏前缀。',
    });
  };

  const apiKeyColumns = [
    {
      title: 'Name / Client',
      dataIndex: 'name',
      key: 'name',
      render: (val: string) => (
        <span className="font-medium text-[var(--omada-text-primary)]">{val}</span>
      ),
    },
    {
      title: 'API Key (Shared Open API)',
      dataIndex: 'maskedKey',
      key: 'maskedKey',
      render: (val: string) => (
        <code className="rounded bg-[var(--omada-bg-field)] px-2 py-0.5 font-mono text-[12px]">
          {val}
        </code>
      ),
    },
    {
      title: 'RBAC Scope',
      dataIndex: 'scope',
      key: 'scope',
    },
    {
      title: 'Execution Guardrail',
      dataIndex: 'mode',
      key: 'mode',
      render: (mode: McpApiKeyRecord['mode']) => (
        <STag color={mode === 'Read-Only' ? 'green' : 'blue'}>{mode}</STag>
      ),
    },
    {
      title: 'Last Used',
      dataIndex: 'lastUsed',
      key: 'lastUsed',
    },
    {
      title: 'Status',
      key: 'status',
      render: (_: unknown, rec: McpApiKeyRecord) => (
        <Switch
          size="small"
          checked={rec.status === 'Active'}
          aria-label={`Toggle ${rec.name}`}
          onChange={() => toggleMcpApiKeyStatus(rec.id)}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '20px 44px 24px 24px' }} data-testid="ai-byos-hub-page">
      <SPageHeader
        title="Omada AI · BYOA → BYOS Hub"
        subtitle="自带 AI 代理（Bring Your Own Agent）经统一 MCP 协议直连 Omada 能力，按需构建专属网络方案（Build Your Own Solution）"
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <SButton
              variant="secondary"
              icon={<MessageSquare size={14} />}
              onClick={() => openCopilot()}
            >
              唤起右下角 AI 侧栏
            </SButton>
            <SButton
              variant="primary"
              icon={<Zap size={14} />}
              onClick={triggerExternalClaudeMcpDemo}
            >
              模拟外部 Claude Code 通过 MCP 推送方案
            </SButton>
          </div>
        }
      />

      <STabs
        variant="page"
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'byoa-mcp',
            label: (
              <span className="inline-flex items-center gap-1.5">
                <Plug size={14} />
                BYOA · Omada MCP Server
              </span>
            ),
            children: (
              <div className="space-y-4 pt-2">
                {/* Hero BYOA -> BYOS Live Push Banner */}
                <div className="rounded-xl border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <BotAvatar
                        config={{ shape: 'sunee', color: 'orange' }}
                        state="happy"
                        size={48}
                        animated
                        mouseInteractive
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-semibold text-[var(--omada-text-primary)]">
                            BYOA → BYOS 跨代理实时协作演示
                          </span>
                          <STag color="orange">Claude Code · MCP Connected</STag>
                          <STag color="green">AG-UI / A2UI Ready</STag>
                        </div>
                        <p className="mt-1 mb-0 text-[12.5px] text-[var(--omada-text-secondary)]">
                          外部 Claude Code / Cursor 通过 Omada MCP Server 读取站点实时拓扑与告警，自动声明式生成自定义看板与运维日报并实时挂载到当前 Controller 界面。
                        </p>
                      </div>
                    </div>

                    <SButton
                      variant="primary"
                      icon={<Zap size={14} />}
                      onClick={triggerExternalClaudeMcpDemo}
                    >
                      立即触发 Claude Code MCP 推送
                    </SButton>
                  </div>
                </div>

                {/* Endpoint + Config Guide */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <SCard title="Omada CBC 统一 MCP 接入端点">
                    <div className="space-y-3">
                      <div className="text-[12px] text-[var(--omada-text-secondary)]">
                        云端统一暴露只读查询 + Dry-Run 预检能力，与现有 Open API Key 与 RBAC 权限体系完全打通：
                      </div>
                      <div className="flex items-center gap-2 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-3 py-2">
                        <code className="flex-1 truncate font-mono text-[12px] text-[var(--omada-text-primary)]">
                          {MCP_ENDPOINT_URL}
                        </code>
                        <SButton
                          size="small"
                          variant="secondary"
                          icon={<Copy size={12} />}
                          onClick={() => handleCopy(MCP_ENDPOINT_URL, 'MCP Endpoint URL')}
                        >
                          复制
                        </SButton>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[
                          'omada_get_site_health',
                          'omada_list_devices',
                          'omada_diagnose_client',
                          'omada_dryrun_remediation',
                          'agui_mount_dashboard',
                          'agui_publish_report',
                        ].map((tool) => (
                          <code
                            key={tool}
                            className="rounded bg-[var(--omada-bg-field)] px-2 py-0.5 font-mono text-[11px] text-[var(--omada-text-secondary)]"
                          >
                            {tool}
                          </code>
                        ))}
                      </div>
                    </div>
                  </SCard>

                  <SCard
                    title="快速接入外部 Agent 客户端"
                    extra={
                      <div className="inline-flex gap-1">
                        <SButton
                          size="small"
                          variant={clientGuideTab === 'claude' ? 'primary' : 'secondary'}
                          onClick={() => setClientGuideTab('claude')}
                        >
                          Claude Code
                        </SButton>
                        <SButton
                          size="small"
                          variant={clientGuideTab === 'cursor' ? 'primary' : 'secondary'}
                          onClick={() => setClientGuideTab('cursor')}
                        >
                          Cursor / CLI
                        </SButton>
                      </div>
                    }
                  >
                    <pre className="m-0 max-h-[170px] overflow-auto rounded-lg bg-[#14171C] p-3 font-mono text-[11px] leading-5 text-[#D8F3E6]">
                      {clientGuideTab === 'claude' ? claudeSnippet : cursorSnippet}
                    </pre>
                    <div className="mt-2 flex justify-end">
                      <SButton
                        size="small"
                        variant="secondary"
                        icon={<Copy size={12} />}
                        onClick={() =>
                          handleCopy(
                            clientGuideTab === 'claude' ? claudeSnippet : cursorSnippet,
                            'MCP 配置片段',
                          )
                        }
                      >
                        复制配置
                      </SButton>
                    </div>
                  </SCard>
                </div>

                {/* API Keys Table */}
                <SCard
                  title="MCP API Key 管理（复用 Omada Open API 体系）"
                  extra={
                    <SButton
                      size="small"
                      variant="primary"
                      icon={<KeyRound size={13} />}
                      onClick={() => {
                        setRevealedKey(null);
                        setKeyModalOpen(true);
                      }}
                    >
                      生成新 API Key
                    </SButton>
                  }
                >
                  <STable
                    rowKey="id"
                    columns={apiKeyColumns}
                    dataSource={mcpApiKeys}
                    pagination={false}
                  />
                </SCard>
              </div>
            ),
          },
          {
            key: 'solutions',
            label: (
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={14} />
                BYOS 方案资产 ({customDashboards.length + generatedReports.length + generatedScripts.length})
              </span>
            ),
            children: (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  {/* Custom Dashboards */}
                  <SCard
                    title={`自定义看板 (${customDashboards.length})`}
                    extra={<LayoutDashboard size={15} className="text-[var(--omada-brand)]" />}
                  >
                    {customDashboards.length === 0 ? (
                      <div className="space-y-3 py-2">
                        <p className="m-0 text-[12px] text-[var(--omada-text-secondary)]">
                          尚未挂载自定义看板。可通过 AI 对话一键生成并实时出现在 Dashboard 胶囊栏。
                        </p>
                        <SButton
                          size="small"
                          variant="primary"
                          onClick={() =>
                            openCopilot({
                              prefillPrompt:
                                '帮我搭建一个「无线射频干扰与 PoE 供电盯盘」自定义看板，挂载到 Dashboard。',
                              autoSubmit: true,
                            })
                          }
                        >
                          一键生成示例看板
                        </SButton>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {customDashboards.map((dash) => (
                          <div
                            key={dash.dashboardId}
                            className="rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[var(--omada-text-primary)]">
                                {dash.title}
                              </span>
                              <STag color={dash.createdBy === 'byoa-claude-mcp' ? 'orange' : 'green'}>
                                {dash.createdBy === 'byoa-claude-mcp' ? 'MCP' : 'AG-UI'}
                              </STag>
                            </div>
                            <p className="mt-1 mb-2 text-[11.5px] text-[var(--omada-text-secondary)]">
                              {dash.subtitle}
                            </p>
                            <SButton
                              size="small"
                              variant="secondary"
                              onClick={() => jumpToDashboardView(dash.dashboardId)}
                            >
                              <span className="inline-flex items-center gap-1">
                                跳转 Dashboard
                                <ArrowRight size={12} />
                              </span>
                            </SButton>
                          </div>
                        ))}
                      </div>
                    )}
                  </SCard>

                  {/* Reports */}
                  <SCard
                    title={`智能巡检日报 (${generatedReports.length})`}
                    extra={<FileBarChart2 size={15} className="text-[var(--omada-color-info)]" />}
                  >
                    {generatedReports.length === 0 ? (
                      <div className="space-y-3 py-2">
                        <p className="m-0 text-[12px] text-[var(--omada-text-secondary)]">
                          尚未生成 AI 日报。点击下方按钮触发 AG-UI 生成并挂载至 Insights → Reports。
                        </p>
                        <SButton
                          size="small"
                          variant="primary"
                          onClick={() =>
                            openCopilot({
                              prefillPrompt:
                                '按连锁酒店 IT 巡检标准，生成今日站点智能运维日报并发布到 Reports 页面。',
                              autoSubmit: true,
                            })
                          }
                        >
                          一键生成运维日报
                        </SButton>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {generatedReports.map((rep) => (
                          <div
                            key={rep.reportId}
                            className="rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[var(--omada-text-primary)]">
                                {rep.title}
                              </span>
                              <STag color="blue">{rep.healthScore} 分</STag>
                            </div>
                            <div className="mt-1 mb-2 text-[11.5px] text-[var(--omada-text-secondary)]">
                              {rep.periodLabel}
                            </div>
                            <SButton
                              size="small"
                              variant="secondary"
                              onClick={() => jumpToReportView(rep.reportId)}
                            >
                              <span className="inline-flex items-center gap-1">
                                前往 Reports 查看
                                <ArrowRight size={12} />
                              </span>
                            </SButton>
                          </div>
                        ))}
                      </div>
                    )}
                  </SCard>

                  {/* CLI Scripts */}
                  <SCard
                    title={`运维调优脚本 (${generatedScripts.length})`}
                    extra={<Terminal size={15} className="text-[var(--omada-color-warning)]" />}
                  >
                    {generatedScripts.length === 0 ? (
                      <div className="space-y-3 py-2">
                        <p className="m-0 text-[12px] text-[var(--omada-text-secondary)]">
                          尚未生成自定义 CLI 脚本。生成后会自动挂载至 Network Tools → AI Scripts。
                        </p>
                        <SButton
                          size="small"
                          variant="primary"
                          onClick={() =>
                            openCopilot({
                              prefillPrompt:
                                '针对 BreakRoom_Eap_2 的 2.4G 高干扰和 PoE 告警，生成一段自动诊断与信道调优 CLI 脚本并挂载到 Network Tools。',
                              autoSubmit: true,
                            })
                          }
                        >
                          一键生成调优脚本
                        </SButton>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {generatedScripts.map((script) => (
                          <div
                            key={script.scriptId}
                            className="rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[var(--omada-text-primary)]">
                                {script.title}
                              </span>
                              <STag color="orange">Dry-Run</STag>
                            </div>
                            <div className="mt-1 mb-2 text-[11.5px] text-[var(--omada-text-secondary)]">
                              目标：{script.targetDevice}
                            </div>
                            <SButton
                              size="small"
                              variant="secondary"
                              onClick={() => jumpToScriptRunner(script.scriptId)}
                            >
                              <span className="inline-flex items-center gap-1">
                                在终端运行
                                <ArrowRight size={12} />
                              </span>
                            </SButton>
                          </div>
                        ))}
                      </div>
                    )}
                  </SCard>
                </div>

                {/* Skills Directory */}
                <SCard title={`可用 Skills 目录（官方 + 个人沉淀 · ${savedSkills.length}）`}>
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                    {savedSkills.map((sk) => (
                      <div
                        key={sk.id}
                        className="flex flex-col justify-between rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <code className="font-mono text-[12px] font-semibold text-[var(--omada-brand)]">
                              {sk.slashCommand}
                            </code>
                            <STag color={sk.source === 'personal' ? 'purple' : 'green'}>
                              {sk.source === 'personal' ? '个人 Skill' : '官方 Skill'}
                            </STag>
                          </div>
                          <div className="mt-1 text-[13px] font-medium text-[var(--omada-text-primary)]">
                            {sk.name}
                          </div>
                          <p className="mt-0.5 mb-2 text-[11.5px] text-[var(--omada-text-secondary)]">
                            {sk.description}
                          </p>
                        </div>
                        <SButton
                          size="small"
                          variant="secondary"
                          onClick={() =>
                            openCopilot({
                              prefillPrompt: sk.promptTemplate,
                              autoSubmit: true,
                            })
                          }
                        >
                          立即执行 Skill
                        </SButton>
                      </div>
                    ))}
                  </div>
                </SCard>
              </div>
            ),
          },
          {
            key: 'conversations',
            label: (
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock size={14} />
                会话历史 · Custom Agent · 动态形象
              </span>
            ),
            children: (
              <div className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-3">
                {/* Recent Conversations */}
                <SCard title={`历史会话 (${conversations.length})`}>
                  <div className="space-y-2">
                    {conversations.map((conv) => (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => {
                          selectConversation(conv.id);
                          openCopilot();
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] px-3 py-2 text-left transition-colors hover:border-[var(--omada-brand)]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-medium text-[var(--omada-text-primary)]">
                            {conv.title}
                          </div>
                          <div className="text-[11px] text-[var(--omada-text-secondary)]">
                            {conv.messages.length} 条消息 · 更新于 {conv.updatedAt}
                          </div>
                        </div>
                        <ArrowRight size={14} className="shrink-0 text-[var(--omada-text-tertiary)]" />
                      </button>
                    ))}
                  </div>
                </SCard>

                {/* Scheduled Custom Agents */}
                <SCard title="Custom Agent 定时巡检任务">
                  <div className="space-y-2.5">
                    {scheduledTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-[var(--omada-text-primary)]">
                              {task.name}
                            </div>
                            <div className="mt-0.5 text-[11.5px] text-[var(--omada-text-secondary)]">
                              {task.cronLabel}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[var(--omada-text-tertiary)]">
                              输出：{task.outputLabel}
                            </div>
                          </div>
                          <Switch
                            size="small"
                            checked={task.enabled}
                            aria-label={`Toggle schedule ${task.name}`}
                            onChange={() => toggleCustomSchedule(task.id)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </SCard>

                {/* Living BotAvatar Customizer */}
                <SCard title="动态 BotAvatar 形象工坊">
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex h-[96px] w-full items-center justify-center rounded-xl border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)]">
                      <BotAvatar
                        config={botAppearance}
                        state="happy"
                        size={72}
                        animated
                        mouseInteractive
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <SButton
                        size="small"
                        variant={agentSource === 'omada-agent' ? 'primary' : 'secondary'}
                        onClick={() => setAgentSource('omada-agent')}
                      >
                        Omada Agent
                      </SButton>
                      <SButton
                        size="small"
                        variant={agentSource === 'byoa-claude-mcp' ? 'primary' : 'secondary'}
                        onClick={() => setAgentSource('byoa-claude-mcp')}
                      >
                        BYOA Claude
                      </SButton>
                    </div>
                    <div className="w-full">
                      <div className="mb-1 text-[11.5px] font-medium text-[var(--omada-text-secondary)]">
                        3D 形态（跟随光标视线 + 动态微表情）
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {BOT_AVATAR_SHAPES.map((shape: BotShape) => (
                          <button
                            key={shape}
                            type="button"
                            onClick={() => setBotAppearance({ ...botAppearance, shape })}
                            className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] capitalize transition-colors ${
                              botAppearance.shape === shape
                                ? 'border-[var(--omada-brand)] bg-[var(--omada-brand-bg-subtlest)] font-medium text-[var(--omada-brand)]'
                                : 'border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] text-[var(--omada-text-secondary)]'
                            }`}
                          >
                            {shape}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="w-full">
                      <div className="mb-1 text-[11.5px] font-medium text-[var(--omada-text-secondary)]">
                        主题色
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {AVATAR_COLOR_SWATCHES.map((swatch) => (
                          <button
                            key={swatch.key}
                            type="button"
                            aria-label={`Select color ${swatch.label}`}
                            onClick={() =>
                              setBotAppearance({ ...botAppearance, color: swatch.key })
                            }
                            className="h-6 w-6 cursor-pointer rounded-full border-2 transition-transform hover:scale-110"
                            style={{
                              backgroundColor: swatch.hex,
                              borderColor:
                                botAppearance.color === swatch.key
                                  ? 'var(--omada-text-primary)'
                                  : 'transparent',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </SCard>
              </div>
            ),
          },
        ]}
      />

      {keyModalOpen ? (
        <SModal
          open={keyModalOpen}
          title="生成 Omada MCP API Key"
          footer={null}
          destroyOnHidden
          onCancel={() => setKeyModalOpen(false)}
        >
          <div className="space-y-3">
            <div>
              <div className="mb-1 text-[12px] font-medium text-[var(--omada-text-secondary)]">
                Key 名称 / 客户端标识
              </div>
              <Input
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="例如：Claude Code · HQ Ops"
              />
            </div>
            <div>
              <div className="mb-1 text-[12px] font-medium text-[var(--omada-text-secondary)]">
                权限范围 (RBAC)
              </div>
              <Select
                className="w-full"
                value={newKeyScope}
                onChange={setNewKeyScope}
                options={[
                  { value: 'Main Office Floor (Site Admin)', label: 'Main Office Floor (Site Admin)' },
                  { value: 'All Authorized Sites', label: 'All Authorized Sites (Org Viewer)' },
                ]}
              />
            </div>
            <div>
              <div className="mb-1 text-[12px] font-medium text-[var(--omada-text-secondary)]">
                变更护栏模式
              </div>
              <Select
                className="w-full"
                value={newKeyMode}
                onChange={setNewKeyMode}
                options={[
                  { value: 'Read + Dry-Run', label: 'Read + Dry-Run (写操作需人类审批)' },
                  { value: 'Read-Only', label: 'Read-Only (仅允许只读巡检与 AG-UI 渲染)' },
                ]}
              />
            </div>

            {revealedKey ? (
              <div className="rounded-lg border border-[var(--omada-brand)] bg-[var(--omada-brand-bg-subtlest)] p-3">
                <div className="text-[11.5px] font-semibold text-[var(--omada-brand)]">
                  一次性展示密钥（请立即复制）
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <code className="flex-1 break-all font-mono text-[12px] text-[var(--omada-text-primary)]">
                    {revealedKey}
                  </code>
                  <SButton
                    size="small"
                    variant="primary"
                    icon={<Copy size={12} />}
                    onClick={() => handleCopy(revealedKey, 'MCP API Key')}
                  >
                    复制
                  </SButton>
                </div>
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <SButton variant="secondary" onClick={() => setKeyModalOpen(false)}>
                关闭
              </SButton>
              {!revealedKey ? (
                <SButton variant="primary" onClick={handleCreateKey}>
                  立即生成
                </SButton>
              ) : null}
            </div>
          </div>
        </SModal>
      ) : null}
    </div>
  );
};
