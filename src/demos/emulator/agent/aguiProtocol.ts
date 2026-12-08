import type { OmadaClientIconName, OmadaProductName, SHealthTickStatus } from '@/omada';
import type { AgUiTurnStage, BotColor, BotShape } from './bot-avatar';

export type AgUiAgentSource = 'omada-agent' | 'byoa-claude-mcp';

export type AgUiToolRiskTier = 'silent' | 'preview' | 'edit';

export interface AgUiToolStep {
  id: string;
  toolName: string;
  title: string;
  summary: string;
  status: 'loading' | 'success' | 'error';
  durationMs: number;
  riskTier: AgUiToolRiskTier;
  inputJson: Record<string, unknown>;
  outputJson: Record<string, unknown>;
}

export interface TopologyQuickCardData {
  kind: 'topology';
  id: string;
  title: string;
  subtitle: string;
  alertCount: number;
  highlightedNodes: Array<{
    key: string;
    name: string;
    role: 'gateway' | 'switch' | 'ap';
    productSlug: OmadaProductName;
    healthLabel: string;
    severity: 'good' | 'fair' | 'poor';
  }>;
  targetRoute: 'dashboard' | 'map';
  targetTab?: string;
}

export interface DeviceQuickCardData {
  kind: 'device';
  id: string;
  deviceKey: string;
  name: string;
  model: string;
  productSlug: OmadaProductName;
  ipv4: string;
  mac: string;
  status: 'connected' | 'disconnected' | 'heartbeat-missed';
  healthBucket: 'good' | 'fair' | 'poor' | 'no-data';
  healthLabel: string;
  highlightIssue: string;
  openExpandedPorts?: boolean;
}

export interface ClientQuickCardData {
  kind: 'client';
  id: string;
  clientKey: string;
  name: string;
  clientIcon: OmadaClientIconName;
  ipAddress: string;
  mac: string;
  uplinkDeviceName: string;
  uplinkProductSlug: OmadaProductName;
  experienceBucket: 'good' | 'fair' | 'poor' | 'no-data';
  experienceLabel: string;
  throughput: string;
  rootCauseStatus: 'identified' | 'suspected' | 'insufficient';
  rootCauseSummary: string;
  healthTicks: SHealthTickStatus[];
}

export interface DryRunApprovalCardData {
  kind: 'approval';
  id: string;
  approvalId: string;
  title: string;
  riskLabel: string;
  targetLabel: string;
  actionKind: 'fix-client-ratelimit' | 'optimize-ap-channel';
  targetKey: string;
  diffBefore: string;
  diffAfter: string;
  impactNote: string;
  status: 'pending' | 'approved' | 'rejected' | 'rolled-back';
}

export type ByosWidgetKind =
  | 'rf-interference'
  | 'switch-poe'
  | 'low-exp-clients'
  | 'alert-topology';

export interface ByosDashboardArtifact {
  kind: 'byos-dashboard';
  id: string;
  dashboardId: string;
  title: string;
  subtitle: string;
  createdBy: AgUiAgentSource;
  createdAt: string;
  widgets: ByosWidgetKind[];
  specJson: Record<string, unknown>;
}

export interface ByosReportKpi {
  key: string;
  label: string;
  value: string;
  delta: string;
  tone: 'good' | 'warning' | 'error' | 'info';
}

export interface ByosReportAnomalyRow {
  key: string;
  entityName: string;
  entityType: 'device' | 'client';
  severity: 'Critical' | 'Warning' | 'Info';
  finding: string;
  recommendation: string;
}

export interface ByosReportArtifact {
  kind: 'byos-report';
  id: string;
  reportId: string;
  title: string;
  periodLabel: string;
  createdBy: AgUiAgentSource;
  createdAt: string;
  healthScore: number;
  summaryBullets: string[];
  kpis: ByosReportKpi[];
  anomalyRows: ByosReportAnomalyRow[];
  scheduledWeekly: boolean;
}

export interface ByosScriptArtifact {
  kind: 'byos-script';
  id: string;
  scriptId: string;
  title: string;
  description: string;
  targetDevice: string;
  createdBy: AgUiAgentSource;
  createdAt: string;
  riskTier: AgUiToolRiskTier;
  cliCommands: string[];
  dryRunOutput: string[];
  savedAsSkill: boolean;
}

export type AgUiCardPayload =
  | TopologyQuickCardData
  | DeviceQuickCardData
  | ClientQuickCardData
  | DryRunApprovalCardData
  | ByosDashboardArtifact
  | ByosReportArtifact
  | ByosScriptArtifact;

export interface ActivePageContext {
  siteKey: string;
  siteLabel: string;
  routeKey: string;
  routeLabel: string;
  entityType?: 'client' | 'device';
  entityKey?: string;
  entityName?: string;
  entityMeta?: string;
}

export interface AgUiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contextSnapshot?: ActivePageContext | null;
  agentSource: AgUiAgentSource;
  stage: AgUiTurnStage;
  liveStatusText?: string;
  toolSteps: AgUiToolStep[];
  cards: AgUiCardPayload[];
  rating?: number;
  createdAt: string;
}

export interface AgUiConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  agentSource: AgUiAgentSource;
  status: 'idle' | 'running' | 'awaiting-approval' | 'completed';
  unread: boolean;
  messages: AgUiChatMessage[];
}

export interface ByosSkillItem {
  id: string;
  slashCommand: string;
  name: string;
  description: string;
  source: 'official' | 'personal';
  promptTemplate: string;
}

export interface CustomAgentSchedule {
  id: string;
  name: string;
  cronLabel: string;
  scopeLabel: string;
  outputLabel: string;
  enabled: boolean;
  lastRunAt: string;
  reportId?: string;
}

export interface McpApiKeyRecord {
  id: string;
  name: string;
  maskedKey: string;
  scope: string;
  mode: 'Read-Only' | 'Read + Dry-Run';
  status: 'Active' | 'Disabled';
  lastUsed: string;
}

export interface BotAppearanceConfig {
  shape: BotShape;
  color: BotColor;
}

export const DEFAULT_OMADA_BOT_CONFIG: BotAppearanceConfig = {
  shape: 'sphere',
  color: 'omada',
};

export const DEFAULT_BYOA_BOT_CONFIG: BotAppearanceConfig = {
  shape: 'sunee',
  color: 'orange',
};

export const INITIAL_BYOS_SKILLS: ByosSkillItem[] = [
  {
    id: 'skill-site-patrol',
    slashCommand: '/site-health',
    name: '整网健康与风险巡检',
    description: '读取站点健康评分、异常设备、告警与关键拓扑路径',
    source: 'official',
    promptTemplate: '巡检一下当前站点的网络健康度，有哪些异常设备和风险链路？',
  },
  {
    id: 'skill-client-troubleshoot',
    slashCommand: '/client-diagnose',
    name: 'Client 异常与链路排障',
    description: '读取当前终端详情、上联口状态与 QoS 策略定位根因',
    source: 'official',
    promptTemplate: '帮我排查 @Test_PC 体验评分只有 3 分且吞吐慢的根因，并给出修复建议。',
  },
  {
    id: 'skill-daily-report',
    slashCommand: '/daily-report',
    name: '生成运维巡检日报 (AG-UI)',
    description: '汇总 24h 指标与告警，生成结构化日报并挂载至 Reports',
    source: 'official',
    promptTemplate: '按连锁酒店 IT 巡检标准，生成今日站点智能运维日报并发布到 Reports 页面。',
  },
  {
    id: 'skill-custom-dashboard',
    slashCommand: '/custom-dashboard',
    name: '构建自定义看板 (AG-UI)',
    description: '基于标准组件生成「无线干扰 & PoE 供电」看板并挂载至 Dashboard',
    source: 'official',
    promptTemplate: '帮我搭建一个「无线射频干扰与 PoE 供电盯盘」自定义看板，挂载到 Dashboard。',
  },
  {
    id: 'skill-cli-script',
    slashCommand: '/cli-script',
    name: '生成排障调优脚本 (AG-UI)',
    description: '针对 BreakRoom_Eap_2 干扰生成 Dry-Run CLI 脚本并送入终端',
    source: 'official',
    promptTemplate: '针对 BreakRoom_Eap_2 的 2.4G 高干扰和 PoE 告警，生成一段自动诊断与信道调优 CLI 脚本并挂载到 Network Tools。',
  },
];

export const INITIAL_MCP_API_KEYS: McpApiKeyRecord[] = [
  {
    id: 'mcp-key-1',
    name: 'Claude Code · HQ Ops Workstation',
    maskedKey: 'omd_live_9f8a••••••••c41e',
    scope: 'Main Office Floor (Site Admin)',
    mode: 'Read + Dry-Run',
    status: 'Active',
    lastUsed: '2 mins ago',
  },
  {
    id: 'mcp-key-2',
    name: 'Cursor IDE · MSP Automation',
    maskedKey: 'omd_live_3b12••••••••78a0',
    scope: 'All Authorized Sites',
    mode: 'Read-Only',
    status: 'Active',
    lastUsed: '1 hour ago',
  },
];

export const INITIAL_CUSTOM_SCHEDULES: CustomAgentSchedule[] = [
  {
    id: 'sched-weekly-rf',
    name: 'HQ 每周无线射频与漫游体检',
    cronLabel: '每周一 09:00 (Asia/Shanghai)',
    scopeLabel: 'Main Office Floor · 3 APs / 3 Switches',
    outputLabel: '会话历史 + Reports 日报页签',
    enabled: true,
    lastRunAt: '2026-12-07 09:00',
  },
];
