# Omada BYOA → BYOS 前瞻演示方案与技术架构

> **定位**：基于 `@chenyqthu/omada-ui-kit`（Omada Controller v6.3 仿真器）构建的 **Omada BYOA（Bring Your Own Agent）→ BYOS（Build Your Own Solution）** 交互式前瞻演示，完整串联日常问答、指定页面排障、受控 Dry-Run 修复、AG-UI 声明式方案生成（日报 / 自定义 Dashboard / 自定义 CLI 脚本）以及外部 Agent MCP 接入。

---

## 一、战略背景与 Notion 需求沉淀

### 1.1 从 GUI → AUI，从 BYOA → BYOS
- **交互范式演进**：网络运维入口正从「人在 GUI 上逐页点击配置」转向「Agent 跨模块取数、诊断与编排，人负责审批决策（AUI）」。
- **BYOA（Bring Your Own Agent）**：开放平台能力，允许客户携带 Claude Code、Codex、Cursor、ChatGPT 或自研 Agent，通过 **Omada MCP Server（复用 Open API Key）** 安全接入 Controller；不愿自建 Agent 的用户直接使用内置 **Omada Agent（通用 Harness）+ Custom Agent（巡检/排障）**。内外共享同一套 Tool Schema 与权限边界。
- **BYOS（Build Your Own Solution）**：面向连锁酒店 IT、K-12/高校网管、SI 与 MSP，用户基于开放能力与标准组件按需拼装千人千面的专属运维方案（运维日报、场景化监控大盘、自动化巡检脚本、外部告警推送），无需等待官方版本迭代。

### 1.2 五层平台架构与信任治理纵轴

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ 5. 方案层 BYOS  │ 巡检与日报 · 排障与优化 · 自定义 Dashboard · 自动化脚本   │  ▲
├─────────────────┼───────────────────────────────────────────────────────────┤  │ 信任与治理
│ 4. Agent 层     │ BYOA（Claude / Cursor / 自研） ↔ Omada Agent + Custom Agent│  │ · RBAC 权限分级
├─────────────────┼───────────────────────────────────────────────────────────┤  │ · Dry-run 预览
│ 3. 能力层       │ Tools（只读 / 建议 / 写入）· Skills SOP · 知识与页面上下文 │  │ · 人工审批确认
├─────────────────┼───────────────────────────────────────────────────────────┤  │ · 一键回滚
│ 2. 接入层 OPEN  │ OpenAPI & SDK · Omada MCP Server · Agent CLI · Event Stream│  │ · 全程审计脱敏
├─────────────────┼───────────────────────────────────────────────────────────┤  │
│ 1. 底座层 BASE  │ Controller / Cloud Portal / App · Gateway / Switch / AP   │  ▼
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.3 版本演进与 AG-UI / 类 A2UI 共识
- **演进节奏**：`6.5 / 6.6` 内部测试 → `7.0` 开放基建（内置只读 MCP + Open API Key + Omada Agent 灰度 + Custom Agent）→ `7.1` 写工具审批流 + 官方 Skills → `7.2` BYOA + AaaS 正式上线 + **AI 构建的仪表盘与报告架构** + 插件体系 → `7.3 / 7.4` BYOS 垂直场景与 Skill 市场。
- **AG-UI / 类 A2UI 机制（Power BI + AI 模式）**：Omada 平台沉淀标准 UI 组件目录（拓扑、仪表盘 Widget、ECharts 图表、KPI 卡片、报告模版、CLI 终端），Agent 只需按约定 Schema（JSON / Spec / Markdown）输出，平台即动态编译渲染为原生可交互界面并挂载到 `Dashboard`、`Insights → Reports`、`Network Tools` 等业务页面中。

### 1.4 交互与排障基线（对齐 PRD V2.5 & 排障 Agent PRD V0.1）
1. **三态统一会话（对标 Notion AI）**：
   - 右下角常驻 AI 入口按钮，展示实时表情状态、后台运行脉冲与未读结果角标（**收起 ≠ 停止**）。
   - 支持 **右侧可拖拽调宽侧栏（380–740px）↔ 居中宽屏弹窗 Modal ↔ 左侧导航下方独立全页面（`#/ai-agent`）** 无缝切换，不重跑、不丢草稿。
2. **页面上下文绑定与 `@` / `/` 输入**：
   - 输入框顶部常驻**当前页面上下文引用条**（如 `Main Office Floor · Client Detail · @Test_PC`），支持锁定或移除。
   - 支持 `@` 检索设备 / 终端，`/` 唤起诊断、日报、看板与脚本 Skill。
3. **真实执行轨迹（对标 DeepSeek Harness Trajectory）**：
   - 摒弃虚假思考动画，逐步呈现每个工具调用步骤、状态、耗时、入参 JSON、脱敏返回证据（`[REDACTED]`）。
4. **排障结果契约**：结论先行、证据可回查、根因状态明确分级（`已定位原因` / `疑似原因` / `证据不足`），并附带可点击跳转的快捷实体卡片与 Dry-Run 审批回滚卡。

---

## 二、技术选型与架构设计

### 2.1 对话组件库与动态头像选型
| 模块 | 选型方案 | 选型依据 |
| :--- | :--- | :--- |
| **Agent 对话 UI** | `@ant-design/x@^2.10.0` + `@ant-design/x-markdown@^2.10.0`（装于 `devDependencies`） | 与 `omada-ui-kit` 的 `antd@6.7.1` + `react@19.3.1` 同源零冲突，天然继承 `--omada-*` 亮/暗色主题；开箱提供 `Bubble`、`ThoughtChain`、`Sender`、`Suggestion`、`Prompts`、`Conversations`、`XProvider`；隔离在 `devDependencies` 确保 `@chenyqthu/omada-ui-kit` 核心发布包零膨胀 |
| **动态 AI 形象** | 移植自 MailAgent 的 3D 参数化 `BotAvatar` 引擎（零外部依赖） | 纯 TypeScript + SVG 3D 曲面投影，支持全局指针跟随（`mouseInteractive`）、自然眨眼、思考微扫视及全阶段表情（`idle` / `thinking` / `searching` / `writing` / `notifying` / `celebrate`）；支持 Omada 品牌绿（`omada`）与 BYOA 外部 Agent 橙（`orange`）双身份区分 |
| **协议与 UI 桥接** | AG-UI 事件状态机 + `window.__OMADA_AGENT__` (`@chenyqthu/omada-ui-kit/agent`) | 工具链真实调用页面 Agent Bridge `snapshot()` 读取受控 UI 状态，并通过结构化 `AgUiCardPayload` 驱动快捷卡片与动态业务页签挂载 |

### 2.2 模块目录结构
```text
src/demos/emulator/agent/
├── bot-avatar/                   # 3D 参数化动态 BotAvatar 引擎 + TurnPresence 状态行
├── aguiProtocol.ts               # AG-UI 事件、工具调用步骤、7 类快捷卡片/产物契约
├── byosStore.tsx                 # 全局 BYOS 状态中心（多会话、后台运行/未读、挂载产物、BYOA 切换）
├── mockAgentEngine.ts            # 5 大核心剧本 + 自由提问路由 + 外部 Claude Code MCP 推送模拟
├── OmadaCopilotWidget.tsx        # 右下角悬浮按钮 + 可调宽右侧栏 ↔ 居中 Modal 容器
├── AiByosHubPage.tsx             # 左侧底部独立全页面（#/ai-agent）：工作台 / BYOS 资产库 / MCP 接入中心
└── cards/
    ├── AgentTrajectoryPanel.tsx  # ThoughtChain 工具轨迹 + 参数/证据/计时检查器
    ├── TopologyQuickCard.tsx     # 拓扑快捷卡片 → 跳转 Dashboard Topology
    ├── DeviceQuickCard.tsx       # 设备快捷卡片 → 唤出 DevicePropertiesDrawer / 端口面板
    ├── ClientDiagnosticCard.tsx  # 终端诊断卡片 → 跳转 Clients 并打开 ClientPropertiesDrawer
    ├── DryRunApprovalCard.tsx    # 变更预览审批卡（批准实时生效 + 支持一键回滚）
    ├── ByosDashboardCard.tsx     # 自定义看板卡片（Spec 检视 + 跳转 Dashboard 动态 Tab）
    ├── ByosReportCard.tsx        # 运维日报卡片（定时 Custom Agent 开关 + 跳转 Reports 动态 Tab）
    └── ByosScriptCard.tsx        # CLI 脚本卡片（保存 Skill + 跳转 Network Tools 终端运行）
```

---

## 三、五大核心演示场景矩阵

| # | 场景 | 唤起方式与上下文 | 模拟工具调用链 | 生成的快捷卡片与联动落点 |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **日常整网巡检与风险询问** | 任意页点击右下角 `Omada AI` 悬浮按钮 | `site.getHealthSummary` → `devices.queryAnomalies` → `incidents.listActive` → `topology.extractAlertPath` | **拓扑快捷卡**（跳 `#/dashboard` Topology）+ **设备快捷卡 ×2**（`ServerRoom_Switch_2`、`BreakRoom_Eap_2`，直接唤出右侧设备详情/端口抽屉） |
| **2** | **指定页面唤出 · Client 异常排障** | 进入 `#/clients` 点开 `Test_PC`（`Poor - 3`、`19.16 Kbps`）抽屉后右下角唤出（或点抽屉内 AI 诊断按钮） | `uiBridge.snapshot`（真读 `window.__OMADA_AGENT__`）→ `skill.wiredLinkCheck` → `qos.inspectClientPolicy` | **Client 诊断卡**（`已定位原因` + 24h 健康条）+ **网关上联设备卡** + **Dry-Run 审批修复卡**（点击批准后页面内 `Test_PC` 实时恢复为 `Good - 10` / `184.50 Mbps`，并支持一键回滚） |
| **3** | **AG-UI → BYOS · 运维巡检日报** | 输入 `/daily-report` 或要求生成站点巡检日报 | `telemetry.aggregate24h` → `incidents.summarizeRootCauses` → `agui.compileReportSpec` | **日报快捷卡**（支持一键设为每周一 09:00 Custom Agent）→ **动态挂载至 `Insights → Reports` (`#/report`) 新增 `✨ AI Daily Ops Brief` 页签** |
| **4** | **AG-UI → BYOS · 自定义 Dashboard** | 输入 `/custom-dashboard` 或要求搭建「无线干扰 & PoE 盯盘看板」 | `catalog.listStandardWidgets` → `agui.generateDashboardSpec` → `dashboard.mountByosView` | **自定义看板卡**（可查看声明式 AG-UI JSON Spec）→ **动态挂载至 `Dashboard` (`#/dashboard`) 新增 `✨ RF & PoE Watchboard` 胶囊 Tab**，以原生 `SChannelUtilization`、`SChart`、`STopologyCanvas` 实时渲染 |
| **5** | **AG-UI → BYOS · 自定义脚本 & BYOA MCP** | 输入 `/cli-script` 或在 `#/ai-agent` 触发「模拟外部 Claude Code (MCP) 推送方案」 | `mcp.getDeviceCliSchema` → `agui.synthesizeCliScript`（`dry-run` 优先） | **CLI 脚本卡**（可保存为可复用 Skill）→ **动态挂载至 `Network Tools` (`#/network-tools`) 新增 `AI Scripts (BYOS)` 页签**，直接在 `<STerminalConsole>` 演练 Dry-Run 与执行输出 |

---

## 四、验证门禁与交付标准

1. **AST / 组件规范校验**：`node skills/omada-ui-kit/scripts/verify-demo.mjs` 全量通过（0 违规、无废弃 AntD v4/v5 属性、无 `<||` 遮挡、完整 `aria-label`）。
2. **TypeScript 类型检查**：`pnpm typecheck` 覆盖全部 4 份 `tsconfig.*.json` 零错误通过。
3. **单元与集成测试**：`pnpm test` 保证原有 31 组测试零回归，并新增 `src/tests/byoa-byos-demo.test.tsx` 覆盖 5 大场景闭环。
4. **生产构建验证**：`pnpm build:app` 完整构建通过，且 `src/omada/` 与 `src/lib/` 零侵入改动。
