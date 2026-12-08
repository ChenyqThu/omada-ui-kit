import type { OmadaAgentRuntime } from '@/omada';
import type { EmulatorClientRecord } from '../clients/clientsData';
import type { EmulatorDeviceRecord } from '../devices/devicesData';
import type { AgUiTurnStage } from './bot-avatar';
import type {
  ActivePageContext,
  AgUiAgentSource,
  AgUiCardPayload,
  AgUiToolStep,
  ByosDashboardArtifact,
  ByosReportArtifact,
  ByosScriptArtifact,
} from './aguiProtocol';

export interface SimulatedTurnCallbacks {
  onStageChange: (stage: AgUiTurnStage, liveStatusText?: string) => void;
  onToolStepUpsert: (step: AgUiToolStep) => void;
  onTextChunk: (fullText: string) => void;
  onCardEmit: (card: AgUiCardPayload) => void;
  onMountDashboard: (artifact: ByosDashboardArtifact) => void;
  onMountReport: (artifact: ByosReportArtifact) => void;
  onMountScript: (artifact: ByosScriptArtifact) => void;
}

export interface SimulatedTurnInput {
  prompt: string;
  agentSource: AgUiAgentSource;
  context: ActivePageContext | null;
  devices: EmulatorDeviceRecord[];
  clients: EmulatorClientRecord[];
  agentRuntime?: OmadaAgentRuntime | null;
  signal?: AbortSignal;
}

type ScenarioIntent =
  | 'daily-site-check'
  | 'client-troubleshoot'
  | 'agui-report'
  | 'agui-dashboard'
  | 'agui-script'
  | 'byoa-claude-push';

function isTestEnv(): boolean {
  return (
    import.meta.env.MODE === 'test' ||
    (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent))
  );
}

function waitMs(
  ms: number,
  signal?: AbortSignal,
  skipInTest = false,
): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  if (isTestEnv()) {
    if (skipInTest) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, 1);
      const onAbort = () => {
        window.clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      };
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function detectIntent(
  prompt: string,
  context: ActivePageContext | null,
): ScenarioIntent {
  const lower = prompt.toLowerCase();

  if (
    lower.includes('__byoa_claude_push__') ||
    (lower.includes('claude code') && lower.includes('mcp'))
  ) {
    return 'byoa-claude-push';
  }
  if (
    lower.includes('/custom-dashboard') ||
    lower.includes('dashboard') ||
    lower.includes('看板') ||
    lower.includes('仪表盘') ||
    lower.includes('大盘')
  ) {
    return 'agui-dashboard';
  }
  if (
    lower.includes('/daily-report') ||
    lower.includes('日报') ||
    lower.includes('周报') ||
    lower.includes('巡检报告') ||
    lower.includes('report')
  ) {
    return 'agui-report';
  }
  if (
    lower.includes('/cli-script') ||
    lower.includes('脚本') ||
    lower.includes('script') ||
    lower.includes('cli') ||
    lower.includes('调优命令')
  ) {
    return 'agui-script';
  }
  if (
    lower.includes('/client-diagnose') ||
    lower.includes('test_pc') ||
    lower.includes('starlight') ||
    lower.includes('client') ||
    lower.includes('终端') ||
    lower.includes('连不上') ||
    lower.includes('速率') ||
    lower.includes('体验') ||
    lower.includes('排障') ||
    context?.entityType === 'client'
  ) {
    return 'client-troubleshoot';
  }
  return 'daily-site-check';
}

function resolveTargetClient(
  prompt: string,
  context: ActivePageContext | null,
  clients: EmulatorClientRecord[],
): EmulatorClientRecord {
  const lower = prompt.toLowerCase();
  const mentioned = clients.find(
    (c) =>
      lower.includes(c.name.toLowerCase()) ||
      lower.includes(c.mac.toLowerCase()) ||
      lower.includes(c.ipAddress),
  );
  if (mentioned) return mentioned;

  if (context?.entityType === 'client' && context.entityKey) {
    const fromContext = clients.find((c) => c.key === context.entityKey);
    if (fromContext) return fromContext;
  }

  return clients.find((c) => c.key === 'test-pc') ?? clients[0];
}

function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function tokenizeForStreaming(text: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    // Preserve newline as its own boundary token
    if (ch === '\n') {
      tokens.push('\n');
      i += 1;
      continue;
    }
    // Keep markdown bold markers ** together
    if (ch === '*' && text[i + 1] === '*') {
      tokens.push('**');
      i += 2;
      continue;
    }
    // Keep short inline code spans (`...`) intact so backticks don't flicker
    if (ch === '`') {
      const closing = text.indexOf('`', i + 1);
      if (closing !== -1 && closing - i <= 28) {
        tokens.push(text.slice(i, closing + 1));
        i = closing + 1;
        continue;
      }
    }
    // Group ASCII words / numbers into 2-5 char tokens
    if (/[A-Za-z0-9._:/-]/.test(ch)) {
      let end = i + 1;
      while (end < text.length && end - i < 5 && /[A-Za-z0-9._:/-]/.test(text[end])) {
        end += 1;
      }
      tokens.push(text.slice(i, end));
      i = end;
      continue;
    }
    // Chinese prose & punctuation: natural 1-3 character tokens
    const step = /[，、。：；！？（）]/.test(ch) ? 1 : (tokens.length % 3 === 0 ? 2 : 3);
    let end = i + 1;
    while (
      end < text.length &&
      end - i < step &&
      text[end] !== '\n' &&
      text[end] !== '`' &&
      text[end] !== '*' &&
      !/[A-Za-z0-9]/.test(text[end])
    ) {
      end += 1;
      if (/[，、。：；！？]/.test(text[end - 1])) {
        break;
      }
    }
    tokens.push(text.slice(i, end));
    i = end;
  }
  return tokens;
}

async function streamMarkdownText(
  fullMarkdown: string,
  callbacks: SimulatedTurnCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  if (isTestEnv()) {
    const mid = Math.ceil(fullMarkdown.length / 2);
    callbacks.onTextChunk(fullMarkdown.slice(0, mid));
    await waitMs(1, signal, true);
    callbacks.onTextChunk(fullMarkdown);
    return;
  }

  const tokens = tokenizeForStreaming(fullMarkdown);
  let accumulated = '';
  for (const token of tokens) {
    accumulated += token;
    callbacks.onTextChunk(accumulated);
    const lastChar = token[token.length - 1] ?? '';
    const delayMs =
      lastChar === '\n' || lastChar === '。' || lastChar === '！'
        ? 115
        : lastChar === '，' || lastChar === '、' || lastChar === '：' || lastChar === '；'
          ? 62
          : 32;
    await waitMs(delayMs, signal);
  }
}

async function emitCardsSequentially(
  cards: AgUiCardPayload[],
  callbacks: SimulatedTurnCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  if (cards.length === 0) return;
  await waitMs(280, signal, true);
  for (let idx = 0; idx < cards.length; idx += 1) {
    callbacks.onCardEmit(cards[idx]);
    if (idx < cards.length - 1) {
      await waitMs(340, signal, true);
    }
  }
}

async function runToolStep(
  step: Omit<AgUiToolStep, 'status'> & { loadingSummary?: string },
  callbacks: SimulatedTurnCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  const { loadingSummary, ...stepPayload } = step;
  callbacks.onStageChange('calling-tool', `正在调用 ${stepPayload.toolName}…`);
  callbacks.onToolStepUpsert({
    ...stepPayload,
    durationMs: 0,
    summary: loadingSummary ?? '正在请求控制器遥测并校验上下文数据…',
    status: 'loading',
  });
  await waitMs(stepPayload.durationMs, signal);
  callbacks.onToolStepUpsert({ ...stepPayload, status: 'success' });
  await waitMs(280, signal, true);
}

export async function runSimulatedAgentTurn(
  input: SimulatedTurnInput,
  callbacks: SimulatedTurnCallbacks,
): Promise<{ finalStage: AgUiTurnStage; intent: ScenarioIntent }> {
  const { prompt, agentSource, context, devices, clients, agentRuntime, signal } = input;
  const intent = detectIntent(prompt, context);
  const stamp = Date.now();
  const timeStr = nowTimeLabel();
  const isByoa = agentSource === 'byoa-claude-mcp';

  callbacks.onStageChange(
    'thinking',
    isByoa
      ? 'Claude Code 正通过 Omada MCP Server 解析意图与授权范围…'
      : 'Omada Agent 正在读取当前页面上下文并规划工具链…',
  );
  await waitMs(920, signal, true);

  const liveBridgeSnapshot = agentRuntime?.snapshot();
  const bridgeControlsCount = liveBridgeSnapshot?.controls.length ?? 0;
  const bridgeActionsCount = liveBridgeSnapshot?.actions.length ?? 0;

  if (intent === 'daily-site-check') {
    const switch2 = devices.find((d) => d.key === 'serverroom-switch-2') ?? devices[0];
    const eap2 = devices.find((d) => d.key === 'breakroom-eap-2') ?? devices[0];
    const gateway2 = devices.find((d) => d.key === 'mainoffice-gateway-2') ?? devices[0];
    const switch3 = devices.find((d) => d.key === 'salesdepartment-switch-3') ?? devices[0];

    await runToolStep(
      {
        id: `step-${stamp}-1`,
        toolName: isByoa ? 'mcp__omada__site_health' : 'omada.site.getHealthSummary',
        title: '读取站点全局健康度快照',
        loadingSummary: '正在拉取 Main Office Floor 实时健康分与设备在线状态…',
        summary: 'Main Office Floor · Overall 86 · 9 Devices / 4 Clients',
        durationMs: 1240,
        riskTier: 'silent',
        inputJson: { site: context?.siteKey ?? 'main-office-floor', window: '24h' },
        outputJson: {
          site: 'Main Office Floor',
          overallHealth: 86,
          devicesOnline: devices.length,
          clientsOnline: clients.length,
          degradedDevices: 2,
          activeIncidents: 2,
        },
      },
      callbacks,
      signal,
    );

    await runToolStep(
      {
        id: `step-${stamp}-2`,
        toolName: isByoa ? 'mcp__omada__list_anomalies' : 'omada.devices.queryAnomalies',
        title: '检索异常设备与端口降速记录',
        loadingSummary: '正在扫描核心交换机端口速率与 AP 射频干扰采样…',
        summary: `命中 ${switch2.name} (Poor - 2) 与 ${eap2.name} (PoE Warning)`,
        durationMs: 1520,
        riskTier: 'silent',
        inputJson: { healthBucket: ['poor', 'fair'], includePoeWarnings: true },
        outputJson: {
          anomalies: [
            {
              name: switch2.name,
              health: switch2.healthLabel,
              issue: 'Port4 降速至 100Mbps，CPU 28% / 内存 64%',
            },
            {
              name: eap2.name,
              health: eap2.healthLabel,
              issue: '2.4GHz 干扰率峰值 80%，PoE 供电告警',
            },
          ],
        },
      },
      callbacks,
      signal,
    );

    await runToolStep(
      {
        id: `step-${stamp}-3`,
        toolName: 'omada.topology.extractAlertPath',
        title: '关联告警事件与核心拓扑路径',
        loadingSummary: '正在构建受影响设备拓扑子图与风险链路映射…',
        summary: '提取 4 节点受影响拓扑子图（含 2 处风险链路）',
        durationMs: 1180,
        riskTier: 'silent',
        inputJson: { focusDevices: [switch2.key, eap2.key] },
        outputJson: {
          rootGateway: gateway2.name,
          alertPaths: [
            `${gateway2.name} -> ${switch2.name} (Poor - 2)`,
            `${gateway2.name} -> ${switch3.name} -> ${eap2.name} (RF Interference 70%)`,
          ],
        },
      },
      callbacks,
      signal,
    );

    callbacks.onStageChange('thinking', '取证完成，正在交叉归纳风险结论…');
    await waitMs(380, signal, true);
    callbacks.onStageChange('writing', '正在逐步生成站点风险结论与快捷实体卡片…');

    const markdown = [
      `**结论先行：Main Office Floor 当前整网健康分 86/100，存在 2 处优先处理风险（1 台核心交换机健康度差 + 1 台 AP 2.4GHz 严重干扰）。**`,
      '',
      `- **高优先级 · ${switch2.name} (${switch2.healthLabel})**：位于机房核心 MLAG 链路，Port 4 协商降速至 \`100M\` 且内存占用 \`${switch2.memory}%\`、PoE 负载 \`${switch2.poeUsedW ?? 68.4}W / ${switch2.poeTotalW ?? 150}W\`。`,
      `- **中优先级 · ${eap2.name} (PoE Warning)**：2.4GHz 信道干扰率在近 15 分钟持续超过 \`70%\`（峰值 \`80%\`），触发 2 条活跃无线告警。`,
      `- **证据与范围**：已核对 \`Main Office Floor\` 全量 9 台设备与 24h 活跃事件；点击下方快捷卡片可直接跳转拓扑图或唤出设备详情抽屉。`,
    ].join('\n');

    await streamMarkdownText(markdown, callbacks, signal);

    await emitCardsSequentially(
      [
        {
          kind: 'topology',
          id: `card-topo-${stamp}`,
          title: '受影响核心拓扑路径 · Main Office Floor',
          subtitle: '高亮 2 条风险链路（MLAG 交换机降速 + 2.4GHz 高干扰 AP）',
          alertCount: 2,
          targetRoute: 'dashboard',
          targetTab: 'topology',
          highlightedNodes: [
            {
              key: gateway2.key,
              name: gateway2.name,
              role: 'gateway',
              productSlug: gateway2.productSlug,
              healthLabel: gateway2.healthLabel,
              severity: 'good',
            },
            {
              key: switch2.key,
              name: switch2.name,
              role: 'switch',
              productSlug: switch2.productSlug,
              healthLabel: switch2.healthLabel,
              severity: 'poor',
            },
            {
              key: switch3.key,
              name: switch3.name,
              role: 'switch',
              productSlug: switch3.productSlug,
              healthLabel: switch3.healthLabel,
              severity: 'fair',
            },
            {
              key: eap2.key,
              name: eap2.name,
              role: 'ap',
              productSlug: eap2.productSlug,
              healthLabel: 'RF Alert',
              severity: 'fair',
            },
          ],
        },
        {
          kind: 'device',
          id: `card-dev-sw-${stamp}`,
          deviceKey: switch2.key,
          name: switch2.name,
          model: switch2.model,
          productSlug: switch2.productSlug,
          ipv4: switch2.ipv4,
          mac: switch2.mac,
          status: 'connected',
          healthBucket: switch2.healthBucket,
          healthLabel: switch2.healthLabel,
          highlightIssue: 'Port 4 降速至 100Mbps · PoE 负载 68.4W / 150W',
          openExpandedPorts: true,
        },
        {
          kind: 'device',
          id: `card-dev-eap-${stamp}`,
          deviceKey: eap2.key,
          name: eap2.name,
          model: eap2.model,
          productSlug: eap2.productSlug,
          ipv4: eap2.ipv4,
          mac: eap2.mac,
          status: 'connected',
          healthBucket: 'fair',
          healthLabel: '2.4G 干扰 70%',
          highlightIssue: '2.4GHz 同频干扰超阈值 + PoE 供电告警',
        },
      ],
      callbacks,
      signal,
    );

    return { finalStage: 'idle', intent };
  }

  if (intent === 'client-troubleshoot') {
    const targetClient = resolveTargetClient(prompt, context, clients);
    const isTestPc = targetClient.key === 'test-pc';
    const isAlreadyFixed = isTestPc && targetClient.experienceBucket === 'good';
    const uplinkDevice =
      devices.find((d) => d.name === targetClient.apOrPort) ??
      devices.find((d) => d.key === 'mainoffice-gateway-2') ??
      devices[0];

    await runToolStep(
      {
        id: `step-${stamp}-1`,
        toolName: 'uiBridge.snapshot',
        title: '读取当前页面 UI Agent Bridge 快照',
        loadingSummary: '正在读取当前视图上下文与绑定终端快照…',
        summary: `已绑定当前终端 @${targetClient.name} (${targetClient.ipAddress}) · ${bridgeControlsCount} controls / ${bridgeActionsCount} actions`,
        durationMs: 1120,
        riskTier: 'silent',
        inputJson: {
          scope: 'activeDrawer',
          route: context?.routeKey ?? 'clients',
          redactSecrets: true,
        },
        outputJson: {
          boundEntity: {
            kind: 'client',
            name: targetClient.name,
            mac: targetClient.mac,
            ip: targetClient.ipAddress,
            experience: targetClient.experienceLabel,
            uplink: targetClient.apOrPort,
          },
          controlsRead: bridgeControlsCount,
          secretMasking: '[REDACTED]',
        },
      },
      callbacks,
      signal,
    );

    await runToolStep(
      {
        id: `step-${stamp}-2`,
        toolName: 'skill.troubleshoot.clientLinkPath',
        title: `调用诊断 Skill 核查 ${targetClient.name} 接入与上联链路`,
        loadingSummary: `正在探测 ${uplinkDevice.name} 上联口协商速率、CRC 错包与 DHCP 时延…`,
        summary: `上联 ${uplinkDevice.name} 物理链路正常，继续检查限速与 QoS 策略`,
        durationMs: 1580,
        riskTier: 'silent',
        inputJson: {
          clientMac: targetClient.mac,
          uplinkDevice: uplinkDevice.name,
          window: '24h',
        },
        outputJson: {
          linkState: 'UP (1000FDX)',
          crcErrors: 0,
          dhcpLatencyMs: 38,
          poorSamples24h: isAlreadyFixed ? 0 : 13,
          currentThroughput: targetClient.downloadThroughput,
        },
      },
      callbacks,
      signal,
    );

    await runToolStep(
      {
        id: `step-${stamp}-3`,
        toolName: 'omada.qos.inspectRateLimitProfile',
        title: '核对终端 QoS 限速策略与历史漫游/事件证据',
        loadingSummary: '正在检索 Rate Limit 模板命中记录与 24h 体验采样…',
        summary: isAlreadyFixed
          ? '限速策略已恢复为 Employee_Unlimited，终端速率与健康度均正常'
          : isTestPc
            ? '命中异常残留策略 Guest_Fallback_20Kbps（下行限速 20 Kbps）'
            : '2.4G/5G 信号边缘波动，RSSI -71 dBm 导致轻度重传',
        durationMs: 1390,
        riskTier: 'silent',
        inputJson: {
          clientIp: targetClient.ipAddress,
          vlan: targetClient.vlan,
        },
        outputJson: isAlreadyFixed
          ? {
              matchedProfile: 'Employee_Unlimited',
              downlinkCap: 'Unlimited',
              diagnosisStatus: 'resolved',
            }
          : isTestPc
            ? {
                matchedProfile: 'Guest_Fallback_20Kbps (Orphaned)',
                downlinkCap: '20 Kbps',
                observedThroughput: targetClient.downloadThroughput,
                rootCauseStatus: 'identified',
                confidence: 0.96,
              }
            : {
                matchedProfile: 'Default',
                rssiDbm: -71,
                retriesPct: 14.2,
                rootCauseStatus: 'suspected',
                confidence: 0.78,
              },
      },
      callbacks,
      signal,
    );

    callbacks.onStageChange('thinking', '已定位关键证据，正在整理排障结论与 Dry-Run 变更方案…');
    await waitMs(380, signal, true);
    callbacks.onStageChange('writing', `正在逐步生成 @${targetClient.name} 根因诊断与受控修复预览…`);

    const markdown = isAlreadyFixed
      ? [
          `**结论先行：终端 \`${targetClient.name}\` 当前状态已恢复健康（\`${targetClient.experienceLabel}\`，实时速率 \`${targetClient.downloadThroughput}\`）。**`,
          '',
          `- 先前触发的异常访客限速策略已解除，目前绑定 \`Employee_Unlimited\` 策略。`,
          `- 上联设备 \`${uplinkDevice.name}\` 与 VLAN ${targetClient.vlan} 转发均无丢包异常。`,
        ].join('\n')
      : isTestPc
        ? [
            `**诊断结论（已定位原因）：\`${targetClient.name}\` 体验仅 \`${targetClient.experienceLabel}\` 且下行卡在 \`${targetClient.downloadThroughput}\`，根因是误绑定了残留限速模板 \`Guest_Fallback_20Kbps\`。**`,
            '',
            `- **核心证据 1（链路排除）**：上联网关 \`${uplinkDevice.name}\` 端口 \`1000FDX\` 无 CRC 错包，DHCP 分配耗时 \`38ms\` 正常。`,
            `- **核心证据 2（策略命中）**：终端虽位于 \`Default (VLAN 1)\` 且以管理员认证，但命中了历史访客限速规则（20 Kbps 封顶），导致近 24h 出现 \`13\` 次 \`Poor\` 健康采样。`,
            `- **受控修复建议**：已生成 **Dry-Run 变更预览卡**，请核对影响范围后决定是否批准解除限速（严格遵循「写操作必须人工确认 + 可回滚」原则）。`,
          ].join('\n')
        : [
            `**诊断结论（疑似原因）：\`${targetClient.name}\` 体验评分 \`${targetClient.experienceLabel}\`，疑似因上联 \`${uplinkDevice.name}\` 所在区域 5GHz 边缘信号衰减（RSSI -71 dBm，重传率 14.2%）。**`,
            '',
            `- 当前接入 SSID \`${targetClient.ssid}\`，下行速率 \`${targetClient.downloadThroughput}\`，认证与 DHCP 均无失败记录。`,
            `- **数据缺口说明**：未采集到终端侧本地网卡漫游阈值，建议先核查 \`${uplinkDevice.name}\` 的发射功率与邻区干扰，或引导切换至 \`COOOffice_Eap_1\`。`,
          ].join('\n');

    await streamMarkdownText(markdown, callbacks, signal);

    const clientTurnCards: AgUiCardPayload[] = [
      {
        kind: 'client',
        id: `card-client-${stamp}`,
        clientKey: targetClient.key,
        name: targetClient.name,
        clientIcon: targetClient.clientIcon,
        ipAddress: targetClient.ipAddress,
        mac: targetClient.mac,
        uplinkDeviceName: uplinkDevice.name,
        uplinkProductSlug: uplinkDevice.productSlug,
        experienceBucket: targetClient.experienceBucket,
        experienceLabel: targetClient.experienceLabel,
        throughput: targetClient.downloadThroughput,
        rootCauseStatus: isTestPc ? 'identified' : 'suspected',
        rootCauseSummary: isAlreadyFixed
          ? '限速策略已解除，体验与吞吐恢复正常'
          : isTestPc
            ? '命中残留限速策略 Guest_Fallback_20Kbps（20 Kbps 封顶）'
            : '边缘信号衰减（-71 dBm）伴随 14.2% 无线重传',
        healthTicks: targetClient.healthTicks,
      },
      {
        kind: 'device',
        id: `card-uplink-${stamp}`,
        deviceKey: uplinkDevice.key,
        name: uplinkDevice.name,
        model: uplinkDevice.model,
        productSlug: uplinkDevice.productSlug,
        ipv4: uplinkDevice.ipv4,
        mac: uplinkDevice.mac,
        status: 'connected',
        healthBucket: uplinkDevice.healthBucket,
        healthLabel: uplinkDevice.healthLabel,
        highlightIssue: `作为 ${targetClient.name} 的上联节点 · 端口 1000FDX 正常`,
        openExpandedPorts: true,
      },
    ];

    if (isTestPc && !isAlreadyFixed) {
      clientTurnCards.push({
        kind: 'approval',
        id: `card-approval-${stamp}`,
        approvalId: `appr-${stamp}`,
        title: `解除 ${targetClient.name} 异常限速策略（Dry-Run 预览）`,
        riskLabel: 'Preview · 可逆配置变更',
        targetLabel: `${targetClient.name} (${targetClient.ipAddress}) · Main Office Floor`,
        actionKind: 'fix-client-ratelimit',
        targetKey: targetClient.key,
        diffBefore: 'Rate Limit Profile: Guest_Fallback_20Kbps (Down: 20 Kbps / Up: 20 Kbps)',
        diffAfter: 'Rate Limit Profile: Employee_Unlimited (Down: Unlimited / Up: Unlimited)',
        impactNote: '仅影响 1 台终端，无需断线重连，执行后支持 1 键回滚并写入审计日志。',
        status: 'pending',
      });
    }

    await emitCardsSequentially(clientTurnCards, callbacks, signal);

    if (isTestPc && !isAlreadyFixed) {
      callbacks.onStageChange('awaiting-approval', '变更预览已就绪，等待人工审批确认');
      return { finalStage: 'awaiting-approval', intent };
    }

    return { finalStage: 'idle', intent };
  }

  if (intent === 'agui-report') {
    await runToolStep(
      {
        id: `step-${stamp}-1`,
        toolName: 'omada.telemetry.aggregate24h',
        title: '聚合站点 24 小时遥测与客户端体验指标',
        loadingSummary: '正在按 15m 粒度聚合 24h WAN/Wi-Fi 遥测与流量数据…',
        summary: '汇总 9 台设备、4 台活跃终端、2,418 MB 总流量',
        durationMs: 1360,
        riskTier: 'silent',
        inputJson: { site: 'main-office-floor', window: '24h', granularity: '15m' },
        outputJson: {
          healthScore: 86,
          uptimeRate: '99.94%',
          onboardingSuccessRate: '98.6%',
          totalTrafficMb: 2418,
        },
      },
      callbacks,
      signal,
    );

    await runToolStep(
      {
        id: `step-${stamp}-2`,
        toolName: 'omada.incidents.summarizeRootCauses',
        title: '归并活跃告警与已闭环事件根因',
        loadingSummary: '正在归并 24h 活跃告警、异常设备与处置建议…',
        summary: '2 条待处理无线/供电告警，2 条已自动恢复历史事件',
        durationMs: 1220,
        riskTier: 'silent',
        inputJson: { includeResolved: true, window: '24h' },
        outputJson: {
          ongoingCount: 2,
          resolvedCount: 2,
          topImpactDevice: 'BreakRoom_Eap_2',
        },
      },
      callbacks,
      signal,
    );

    const reportId = `ai-daily-brief-${stamp}`;
    const reportArtifact: ByosReportArtifact = {
      kind: 'byos-report',
      id: `card-report-${stamp}`,
      reportId,
      title: 'AI Daily Ops Brief',
      periodLabel: '2026-12-07 · Last 24h (Main Office Floor)',
      createdBy: agentSource,
      createdAt: timeStr,
      healthScore: 86,
      summaryBullets: [
        '整网健康度维持在 86 分（优），WAN 出口双链路可用率 99.94%，无全站断网事件。',
        'BreakRoom_Eap_2 在 2.4GHz 频段出现 70%–80% 同频干扰并伴随 PoE 告警，建议切换 20MHz 信道 1。',
        '有线终端 Test_PC 受残留限速策略影响体验跌至 Poor - 3，建议在审批卡一键解除限速。',
      ],
      kpis: [
        { key: 'health', label: 'Site Health Score', value: '86 / 100', delta: '-4 vs 昨日', tone: 'info' },
        { key: 'availability', label: 'WAN & Core Uptime', value: '99.94%', delta: '+0.02%', tone: 'good' },
        { key: 'incidents', label: 'Active Incidents', value: '2 Ongoing', delta: '2 Resolved', tone: 'warning' },
        { key: 'poor-clients', label: 'Degraded Clients', value: '1 Client', delta: 'Test_PC (Poor - 3)', tone: 'error' },
      ],
      anomalyRows: [
        {
          key: 'anom-1',
          entityName: 'BreakRoom_Eap_2',
          entityType: 'device',
          severity: 'Warning',
          finding: '2.4GHz 信道干扰率 70%–80% + PoE 供电告警',
          recommendation: '执行 AI-RRM 信道调优并核查 SalesDepartment_Switch_3 Port 3 供电',
        },
        {
          key: 'anom-2',
          entityName: 'ServerRoom_Switch_2',
          entityType: 'device',
          severity: 'Critical',
          finding: '健康度 Poor - 2，Port 4 协商降速至 100Mbps',
          recommendation: '运行 Cable Test 排查网线线序并检查 MLAG 负载',
        },
        {
          key: 'anom-3',
          entityName: 'Test_PC',
          entityType: 'client',
          severity: 'Warning',
          finding: '体验评分 Poor - 3，下行速率受限于 19.16 Kbps',
          recommendation: '解除残留 Guest_Fallback_20Kbps 限速模板',
        },
      ],
      scheduledWeekly: false,
    };

    await runToolStep(
      {
        id: `step-${stamp}-3`,
        toolName: 'agui.surface.mountReportTab',
        title: '通过 AG-UI 编译日报并挂载到 Insights → Reports',
        loadingSummary: '正在生成日报 Schema 并注册至 Insights → Reports 页签…',
        summary: `已生成结构化报告页签「${reportArtifact.title}」`,
        durationMs: 1180,
        riskTier: 'silent',
        inputJson: {
          schema: 'omada.byos.report/v1',
          mountTarget: '#/report',
          tabTitle: reportArtifact.title,
        },
        outputJson: {
          mounted: true,
          reportId,
          route: '#/report',
          exportFormats: ['HTML', 'PDF', 'CSV'],
        },
      },
      callbacks,
      signal,
    );

    callbacks.onMountReport(reportArtifact);
    callbacks.onStageChange('thinking', '日报视图已挂载，正在汇总执行摘要…');
    await waitMs(380, signal, true);
    callbacks.onStageChange('writing', '日报已挂载至 Reports，正在输出摘要卡片…');

    const markdown = [
      `**已完成生成并挂载至 \`Insights → Reports\`：\`${reportArtifact.title}\`（Main Office Floor · 最近 24 小时）。**`,
      '',
      `- 报告已按照标准巡检结构包含 **4 项核心 KPI、24h 健康与干扰趋势图、3 条根因处置清单**，可直接一键导出。`,
      `- 点击下方快捷卡片可立即跳转 \`Reports\` 页面查看完整视图，或一键将其升级为 **每周一 09:00 自动执行的 Custom Agent 定时任务**。`,
    ].join('\n');

    await streamMarkdownText(markdown, callbacks, signal);
    await emitCardsSequentially([reportArtifact], callbacks, signal);

    return { finalStage: 'idle', intent };
  }

  if (intent === 'agui-dashboard' || intent === 'byoa-claude-push') {
    const isExternalPush = intent === 'byoa-claude-push';
    const effectiveSource: AgUiAgentSource = isExternalPush ? 'byoa-claude-mcp' : agentSource;

    await runToolStep(
      {
        id: `step-${stamp}-1`,
        toolName: isExternalPush
          ? 'mcp__omada__list_ui_catalog'
          : 'omada.catalog.listStandardWidgets',
        title: '读取 Omada 平台标准 AG-UI 组件目录',
        loadingSummary: '正在查询平台支持的 AG-UI / A2UI 原生组件清单…',
        summary: '匹配 4 个原生组件：SChannelUtilization · SChart · STable · STopologyCanvas',
        durationMs: 1180,
        riskTier: 'silent',
        inputJson: { protocol: 'AG-UI/A2UI', themeTokens: 'omada-v6.3' },
        outputJson: {
          availableWidgets: [
            'SChannelUtilization',
            'SChart(bar-poe)',
            'STable(low-exp-clients)',
            'STopologyCanvas(alert-subgraph)',
          ],
        },
      },
      callbacks,
      signal,
    );

    const dashboardId = isExternalPush
      ? `byos-hotel-watch-${stamp}`
      : `byos-rf-poe-${stamp}`;
    const dashboardTitle = isExternalPush
      ? 'Hotel Wi-Fi & PoE (Claude MCP)'
      : 'RF & PoE Watchboard';

    const specJson: Record<string, unknown> = {
      schema: 'omada.byos.dashboard/v1',
      protocol: 'AG-UI + A2UI',
      id: dashboardId,
      title: dashboardTitle,
      author: effectiveSource === 'byoa-claude-mcp' ? 'Claude Code (via Omada MCP)' : 'Omada Agent',
      siteScope: 'main-office-floor',
      layout: { type: 'bento-grid', columns: 2, gap: 16 },
      widgets: [
        {
          id: 'w-rf',
          component: 'SChannelUtilization',
          title: '2.4G / 5G 信道干扰与频谱利用率',
          dataSource: 'omada.rf.channelUtilization',
        },
        {
          id: 'w-poe',
          component: 'SChart',
          chartType: 'bar',
          title: '核心交换机 PoE 供电负载水位 (W)',
          dataSource: 'omada.switch.poeBudget',
        },
        {
          id: 'w-clients',
          component: 'STable',
          title: '低体验终端实时盯盘 (Live)',
          dataSource: 'omada.clients.lowExperience',
        },
        {
          id: 'w-topo',
          component: 'STopologyCanvas',
          title: '告警关联核心拓扑子图',
          dataSource: 'omada.topology.alertSubgraph',
        },
      ],
    };

    const dashboardArtifact: ByosDashboardArtifact = {
      kind: 'byos-dashboard',
      id: `card-dash-${stamp}`,
      dashboardId,
      title: dashboardTitle,
      subtitle: isExternalPush
        ? '外部 Claude Code 经由 Omada MCP 推送的酒店客房无线与 PoE 专属大盘'
        : '聚合 AP 信道干扰、交换机 PoE 供电水位、低体验终端与核心告警拓扑',
      createdBy: effectiveSource,
      createdAt: timeStr,
      widgets: ['rf-interference', 'switch-poe', 'low-exp-clients', 'alert-topology'],
      specJson,
    };

    await runToolStep(
      {
        id: `step-${stamp}-2`,
        toolName: 'agui.dashboard.compileSpec',
        title: '生成声明式 AG-UI JSON Spec 并校验组件契约',
        loadingSummary: '正在编排 2×2 Bento 布局并校验各 Widget 数据源契约…',
        summary: '2×2 Bento 网格 · 4 个原生组件通过 Schema 校验',
        durationMs: 1480,
        riskTier: 'silent',
        inputJson: { format: 'json-spec', layout: 'bento-2x2', widgets: 4 },
        outputJson: specJson,
      },
      callbacks,
      signal,
    );

    await runToolStep(
      {
        id: `step-${stamp}-3`,
        toolName: 'omada.dashboard.mountByosView',
        title: '动态挂载自定义看板至 Site Dashboard 胶囊页签',
        loadingSummary: '正在将 BYOS 看板注册到站点 Dashboard 胶囊导航栏…',
        summary: `已在 #/dashboard 挂载「${dashboardTitle}」`,
        durationMs: 1140,
        riskTier: 'silent',
        inputJson: { targetRoute: '#/dashboard', dashboardId, title: dashboardTitle },
        outputJson: { mounted: true, tabKey: dashboardId, liveSynced: true },
      },
      callbacks,
      signal,
    );

    callbacks.onMountDashboard(dashboardArtifact);

    let pushedReport: ByosReportArtifact | null = null;
    if (isExternalPush) {
      pushedReport = {
        kind: 'byos-report',
        id: `card-report-mcp-${stamp}`,
        reportId: `mcp-hotel-report-${stamp}`,
        title: 'Hotel Morning Brief (MCP)',
        periodLabel: '2026-12-07 · Pushed by Claude Code via MCP',
        createdBy: 'byoa-claude-mcp',
        createdAt: timeStr,
        healthScore: 86,
        summaryBullets: [
          '由外部 Claude Code 通过 Omada MCP Server 自动拉取 24h 站点指标并推送至平台 Reports。',
          '客房覆盖侧 BreakRoom_Eap_2 存在 2.4GHz 干扰，已同步关联到自定义大盘 RF & PoE 卡片。',
          '零定制开发：仅输出标准 AG-UI Schema，即可在 Omada 平台原生渲染与分享。',
        ],
        kpis: [
          { key: 'h1', label: 'Guest Wi-Fi Score', value: '86 / 100', delta: 'MCP Synced', tone: 'info' },
          { key: 'h2', label: 'AP Online Ratio', value: '3 / 3 (100%)', delta: '0 Offline', tone: 'good' },
          { key: 'h3', label: 'RF Interference Peak', value: '80%', delta: 'BreakRoom_Eap_2', tone: 'warning' },
          { key: 'h4', label: 'PoE Peak Load', value: '125.7 W', delta: '28% of 450W', tone: 'good' },
        ],
        anomalyRows: [
          {
            key: 'mcp-anom-1',
            entityName: 'BreakRoom_Eap_2',
            entityType: 'device',
            severity: 'Warning',
            finding: '2.4GHz 频段高干扰（80%）影响楼层边缘终端体验',
            recommendation: '一键切换 20MHz 信道 1 并开启 AI-RRM 自动避让',
          },
          {
            key: 'mcp-anom-2',
            entityName: 'Test_PC',
            entityType: 'client',
            severity: 'Warning',
            finding: '体验分 3/10，速率被残留策略限速',
            recommendation: '在终端诊断卡中审批解除限速',
          },
        ],
        scheduledWeekly: true,
      };
      callbacks.onMountReport(pushedReport);
    }

    callbacks.onStageChange('thinking', '看板组件挂载成功，正在准备说明与快捷跳转卡…');
    await waitMs(380, signal, true);
    callbacks.onStageChange('writing', '自定义看板已渲染挂载，正在生成快捷跳转卡片…');

    const markdown = isExternalPush
      ? [
          `**BYOA → BYOS 外部推送完成：Claude Code 已通过 Omada MCP Server 推送了 1 套自定义看板与 1 份晨间巡检日报。**`,
          '',
          `- 外部 Agent 仅输出约定格式的 **AG-UI JSON Spec**，Omada 平台即刻使用原生组件渲染并挂载到 **Dashboard** 与 **Reports**，无需等待官方发版。`,
          `- 点击下方卡片可立即跳转查看实时交互看板，或点开 **「查看 AG-UI JSON Spec」** 核对协议原文。`,
        ].join('\n')
      : [
          `**已完成 AG-UI 编译并挂载至 \`Dashboard\`：\`${dashboardTitle}\`。**`,
          '',
          `- 本看板由 4 个平台标准组件拼装而成：**AP 频谱干扰监控（\`SChannelUtilization\`）**、**交换机 PoE 负载柱状图（\`SChart\`）**、**低体验终端实时盯盘表** 以及 **告警拓扑子图（\`STopologyCanvas\`）**。`,
          `- 看板数据与当前站点状态实时联动；点击下方快捷卡片即可直达 \`Dashboard\` 新页签查看。`,
        ].join('\n');

    await streamMarkdownText(markdown, callbacks, signal);
    await emitCardsSequentially(
      pushedReport ? [dashboardArtifact, pushedReport] : [dashboardArtifact],
      callbacks,
      signal,
    );

    return { finalStage: 'idle', intent };
  }

  // Scenario 5: AG-UI Custom CLI / Automation Script
  const eap2 = devices.find((d) => d.key === 'breakroom-eap-2') ?? devices[0];

  await runToolStep(
    {
      id: `step-${stamp}-1`,
      toolName: isByoa ? 'mcp__omada__cli_schema' : 'omada.cli.getDeviceCapabilities',
      title: `拉取 ${eap2.name} Agent CLI Schema 与射频基线`,
      loadingSummary: `正在采集 ${eap2.name} 当前 2.4GHz 信道利用率与上联 PoE 供电基线…`,
      summary: `${eap2.model} · Firmware ${eap2.firmwareVersion} · 支持 dry-run 信道调优`,
      durationMs: 1420,
      riskTier: 'silent',
      inputJson: { deviceKey: eap2.key, uplink: 'SalesDepartment_Switch_3' },
      outputJson: {
        cliSchemaVersion: '1.0',
        currentChannel24g: 'Ch 6 (40MHz, util 74%)',
        recommendedChannel24g: 'Ch 1 (20MHz, util 14%)',
        poePort: 'SalesDepartment_Switch_3 / Port 3 (18.4W)',
      },
    },
    callbacks,
    signal,
  );

  const scriptId = `byos-script-rf-${stamp}`;
  const scriptArtifact: ByosScriptArtifact = {
    kind: 'byos-script',
    id: `card-script-${stamp}`,
    scriptId,
    title: 'BreakRoom_Eap_2 射频抗干扰 & PoE 巡检脚本',
    description: '先执行只读射频扫描与上联口 PoE 核查，再以 --dry-run 校验 2.4GHz 切换至信道 1 (20MHz) 的影响范围。',
    targetDevice: eap2.name,
    createdBy: agentSource,
    createdAt: timeStr,
    riskTier: 'preview',
    cliCommands: [
      `omada site select main-office-floor`,
      `omada rf scan --device ${eap2.name} --band 2.4g --detail`,
      `omada switch poe inspect --device SalesDepartment_Switch_3 --port 3`,
      `omada rf tune --device ${eap2.name} --band 2.4g --channel 1 --width 20mhz --dry-run`,
    ],
    dryRunOutput: [
      `[00:00.12] Context locked: Site=main-office-floor (RBAC: Site Admin)`,
      `[00:00.41] RF Scan ${eap2.name} (2.4 GHz): Ch6 util=74% (HIGH), Ch1 util=14% (OPTIMAL), Ch11 util=42%`,
      `[00:00.68] PoE Check SalesDepartment_Switch_3 Port3: Class 4 PoE+ · Draw=18.4W / Budget=30.0W (transient spike cleared)`,
      `[00:00.94] [DRY-RUN] Proposed change: ${eap2.name} 2.4GHz Ch6/40MHz -> Ch1/20MHz`,
      `[00:00.96] Blast radius: 0 active 2.4GHz clients impacted · Rollback token: rb_${String(stamp).slice(-5)}`,
      `[00:01.02] Ready for operator execution in Network Tools -> AI Scripts (BYOS).`,
    ],
    savedAsSkill: false,
  };

  await runToolStep(
    {
      id: `step-${stamp}-2`,
      toolName: 'agui.script.synthesizeAndMount',
      title: '生成 Dry-Run 安全脚本并挂载至 Network Tools 终端',
      loadingSummary: '正在合成 CLI 调优命令并校验 Dry-Run 影响范围…',
      summary: `已生成 4 条 Agent CLI 命令，风险等级 Preview（默认 Dry-Run）`,
      durationMs: 1340,
      riskTier: 'preview',
      inputJson: { runtime: 'omada-agent-cli-v1', dryRunFirst: true, target: eap2.name },
      outputJson: {
        scriptId,
        commandsCount: scriptArtifact.cliCommands.length,
        mountedAt: '#/network-tools (AI Scripts · BYOS)',
      },
    },
    callbacks,
    signal,
  );

  callbacks.onMountScript(scriptArtifact);
  callbacks.onStageChange('thinking', '脚本与预检回显已就绪，正在整理执行说明…');
  await waitMs(380, signal, true);
  callbacks.onStageChange('writing', '脚本已挂载至 Network Tools，正在输出快捷执行卡片…');

  const markdown = [
    `**已为 \`${eap2.name}\` 生成自定义自动化排障与信道调优脚本，并挂载至 \`Network Tools → AI Scripts (BYOS)\`。**`,
    '',
    `- 脚本严格遵循 **只读取证 → PoE 供电校验 → \`--dry-run\` 影响预演** 三步安全护栏，不会未经确认直接变更线上射频配置。`,
    `- 点击下方卡片可一键跳转 \`Network Tools\` 终端直接试跑 Dry-Run 回显，或将其沉淀为个人可复用 **Skill**。`,
  ].join('\n');

  await streamMarkdownText(markdown, callbacks, signal);
  await emitCardsSequentially(
    [
      scriptArtifact,
      {
        kind: 'approval',
        id: `card-approval-rf-${stamp}`,
        approvalId: `appr-rf-${stamp}`,
        title: `应用 ${eap2.name} 2.4GHz 信道调优并闭环干扰告警`,
        riskLabel: 'Preview · 可逆射频调优',
        targetLabel: `${eap2.name} (${eap2.ipv4}) · 2.4 GHz`,
        actionKind: 'optimize-ap-channel',
        targetKey: 'inc-wireless-interference',
        diffBefore: '2.4 GHz Channel: Auto (Ch 6 / 40 MHz) · Interference 70%–80%',
        diffAfter: '2.4 GHz Channel: Fixed Ch 1 / 20 MHz · Est. Utilization 14%',
        impactNote: '当前 2.4GHz 在线客户端 0 台，切换无业务感知，支持随时回滚。',
        status: 'pending',
      },
    ],
    callbacks,
    signal,
  );

  callbacks.onStageChange('awaiting-approval', '脚本已就绪，可前往终端运行或直接审批应用');
  return { finalStage: 'awaiting-approval', intent };
}
