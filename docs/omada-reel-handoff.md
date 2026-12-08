# Omada BYOA → BYOS Concept Film — Handoff Package for `omada-reel`

本文件是把 **`omada-ui-kit` 中已落地的 Omada BYOA → BYOS 交互 Demo** 移交给 **`/Users/chenyuanquan/Documents/omada-reel`**（`skills/omada-promo-director`）制作 **UniFi / Linear 级产品概念宣传片** 的唯一交接索引与制片简报。

> **目标读者**：`omada-reel` 导演 Agent（`omada-promo-director`）与 PMM/制片人。  
> **上游禁改红线**：`omada-reel` 严禁直接修改 `/Users/chenyuanquan/Documents/omada-ui-kit` 仓库文件；如需复用动效/卡片结构，请在 `omada-reel` 内基于 `@chenyqthu/omada-ui-kit` + `@omada-reel/motion-kit` 的 `HeroUIAdapter` 重建确定性 Remotion 镜头组件。

---

## 1. 上游事实源与线上可交互参考

| 类型 | 地址 / 路径 | 用途说明 |
| --- | --- | --- |
| **线上可交互 Demo（主入口）** | `https://pages.chenge.ink/omada-ui-kit/` | Controller v6.3 Emulator + 右下角 3D 生命感 `BotAvatar` 悬浮球 |
| **Client 定向排障路由** | `https://pages.chenge.ink/omada-ui-kit/#/clients` | 点击 `Test_PC` 打开右侧抽屉，体验自动上下文绑定 + Dry-Run 审批实时修复与回滚 |
| **Agent Hub（BYOA MCP 中心）** | `https://pages.chenge.ink/omada-ui-kit/#/ai-agent` | MCP Server 统一端点、Open API Key、Claude Code / Cursor 配置与一键触发外部 MCP 推送 |
| **Dashboard / Reports / Tools** | `#/dashboard` · `#/report` · `#/network-tools` | 观察 AG-UI 动态挂载自定义看板、智能巡检日报、AI Scripts 终端 |
| **完整需求与五层架构规划书** | `/Users/chenyuanquan/Documents/omada-ui-kit/docs/byoa-byos-demo-plan.md` | 汇总 Notion `BYOA → BYOS PPT v6`、AI Agent PRD V2.5、排障 Agent V0.1、Harness 评审与 A2UI 讨论 |
| **本地源码根目录** | `/Users/chenyuanquan/Documents/omada-ui-kit` | 查阅所有组件、数据、协议 JSON Spec 与 3D `BotAvatar` 纯 SVG 数学引擎 |

---

## 2. 核心素材与源码索引（用于 `HeroUIAdapter` 宏距镜头重构）

> **⚠️ 符合 `omada-reel` 红线 3**：严禁把完整 `SEmulatorShell`（含侧边栏 + 12px 小字表格）1:1 塞进 1080p 画布；请直接从下方源码索引抽取 **Hero 视觉主体**，在 `1.8x–2.8x` 宏距下独立成帧，确保成片文字 `≥ 26px`（`≥ 0.04H`）。

### 2.1 3D 参数化生命体 `BotAvatar`（视觉主角）
- **源码目录**：`src/demos/emulator/agent/bot-avatar/`
  - `shapes.ts` / `geometry.ts` / `expressions.ts` / `surfaces.ts`：纯数学 3D 球面/几何体 SVG 投影与 27 种微表情（唤醒、思考微扫视、工具搜索、惊喜/审批、庆祝跳动）。
  - `colors.ts`：双代理官方配色：
    - **Omada Agent（内置）**：`shape: 'sphere'`, `color: 'omada'`（翡翠绿 `#00A870` / `#28C78E`）
    - **BYOA · Claude Code（外部经 MCP 接入）**：`shape: 'sunee'`, `color: 'orange'`（琥珀橙 `#FF7043`）
  - `BotAvatar.tsx` / `AgentTurnPresenceRow.tsx` / `LiveShimmerText.tsx`：头像渲染、思考状态微光字与实时秒表。
- **Remotion 确定性移植提示**：在 `omada-reel` 移植为 Remotion 组件时，去掉 `ticker.ts` 的 `requestAnimationFrame` 与 `Math.random()` 眨眼调度，改为纯函数接收 `timeSec = frame / fps` + `mulberry32` 确定性眨眼与视线目标，100% 满足 `omada-reel` 确定性渲染红线。

### 2.2 工具调用轨迹与 7 张宏距交互卡片（天然的 Hero Shot 单元）
- **工具调用轨迹（ThoughtChain + `[REDACTED]` Evidence）**：
  - `src/demos/emulator/agent/cards/AgentTrajectoryPanel.tsx`
  - 展示旋转 `Loader2` + 实时秒表 → 绿色勾号 + 耗时（`1.24s` / `1.52s`）+ 脱敏 JSON 证据抽屉。
- **7 张高密度宏距卡片**（`src/demos/emulator/agent/cards/`）：
  1. `TopologyQuickCard.tsx`：4 节点风险拓扑链（`MainOffice_Gateway_2 → ServerRoom_Switch_2 → SalesDepartment_Switch_3 → BreakRoom_Eap_2`）+「打开完整拓扑图 →」。
  2. `DeviceQuickCard.tsx`：设备实物图（`<SProductImage>`）+ 状态点 + 端口/PoE 故障摘要 +「端口面板」。
  3. `ClientDiagnosticCard.tsx`：终端图标（`<SClientIcon>`）+ `已定位原因` 徽标 + 24h `<SHealthTrendBar>` + 上联链接。
  4. `DryRunApprovalCard.tsx`：**核心安全护栏高光镜头** — 红/绿 Before/After Diff 预览（`Guest_Fallback_20Kbps` → `Employee_Unlimited`）+「批准并执行」→ 状态翻转 +「一键回滚」。
  5. `ByosDashboardCard.tsx`：AG-UI 声明式看板卡片 + `omada.byos.dashboard/v1` JSON Spec 弹窗 +「在 Dashboard 中打开 →」。
  6. `ByosReportCard.tsx`：4 项 KPI 缩略卡 +「设为每周一 09:00 定时任务」+「在 Reports 中查看日报 →」。
  7. `ByosScriptCard.tsx`：暗黑终端 CLI 代码块（`--dry-run`）+「保存为个人 Skill」+「在 Network Tools 终端运行 →」。

### 2.3 AG-UI 协议 Schema 与动态挂载页面
- **协议与模拟引擎**：
  - `src/demos/emulator/agent/aguiProtocol.ts`
  - `src/demos/emulator/agent/mockAgentEngine.ts`（含完整 `omada.byos.dashboard/v1` JSON Spec、5 场景文案与工具调用输出 JSON）
- **主对话与 Agent Hub**：
  - `src/demos/emulator/agent/OmadaCopilotWidget.tsx`（右下角纯 3D 头像球 → 可调宽右侧栏 / 920px 弹窗；上下文锁定条、`@` 实体 / `/` Skill 补全、流式逐词打字 + 翡翠绿光标）
  - `src/demos/emulator/agent/AiByosHubPage.tsx`（左侧栏 `Agent Hub`：CBC 统一 MCP 端点、Claude Code / Cursor 配置片段、脱敏 API Key 表、一键触发外部 Claude Code MCP 推送）
- **BYOS 动态挂载目标页面**：
  - `src/demos/emulator/dashboard/SiteDashboardPage.tsx`（胶囊栏动态长出 `RF & PoE Watchboard`：`<SChannelUtilization>` + PoE 柱状图 + 实时终端体验表 + 告警设备卡）
  - `src/demos/emulator/insights/ReportsPage.tsx`（动态长出 `AI Daily Ops Brief` 日报页签）
  - `src/demos/emulator/maintenance/NetworkToolsPage.tsx`（动态长出 `AI Scripts (BYOS)` 页签接入 `<STerminalConsole>`）

---

## 3. 脱敏演示数据字典（严禁带入真实客户/生产数据）

以下均为 `omada-ui-kit` 内置虚拟脱敏实体，可直接在宣传片镜头中使用：

| 实体 | 虚构脱敏展示值 | 剧情作用 |
| --- | --- | --- |
| 站点 / 组织 | `Headquarters Building · Main Office Floor` | 统一场景语境（也可在蒙太奇中扩展为 `Grand Horizon Hotel` 等虚构品牌） |
| 异常终端 | `Test_PC` · `192.168.0.101` · `Poor - 3` · `19.16 Kbps` | 场景 2 排障主角；审批后实时跃升为 `Good - 10` · `184.50 Mbps` |
| 问题交换机 | `ServerRoom_Switch_2`（`Poor - 2`，Port 4 降速 100M，PoE `68.4W / 150W`） | 场景 1 巡检与 PoE 盯盘主角 |
| 高干扰 AP | `BreakRoom_Eap_2`（2.4GHz 干扰峰值 `80%`，Ch 6 → Ch 1 / 20MHz） | 场景 4/5 无线射频看板与 CLI `--dry-run` 调优主角 |
| 上联网关 | `MainOffice_Gateway_2`（1000FDX，无 CRC 错包） | 拓扑根节点与终端上联排除证据 |
| 统一 MCP 端点 | `https://mcp.omada.tplinkcloud.com/v1/sse` | BYOA 外部 Agent 接入协议视觉锚点 |
| 脱敏 API Key | `omd_live_9f8a••••••••c41e` · `[REDACTED]` | 安全合规与零明文泄漏视觉锚点 |

---

## 4. 建议双极性分镜节拍弧（75s–90s · 1920×1080）

严格遵循 `omada-promo-director` 的 **浅色宏距实操 UI ↔ 深暗曜石绿 `#08110E` X-Ray 架构世界** 双极张力（暗场 `Luma < 80` 占比 `≥ 25%`；零 PPT 隔断页；零底部白底字幕框；全因果衔接）：

1. **Act 1（0–12s · Dark X-Ray / 概念开篇）—— *The Shift***  
   - 画面：深暗曜石绿空间中，碎片化的商业网络运维需求卡片（酒店、园区、连锁门店、MSP）高速浮现并坍缩；翡翠绿 3D `BotAvatar`（`sphere`）苏醒睁眼，镜头极速推近其瞳孔，因果切入明亮的 Omada Controller 宏距界面。
   - 核心字幕/VO 命题：传统网管软件功能固定、迭代漫长；今天，网络底座向每一个 Agent 敞开。
2. **Act 2（12–28s · Light Macro UI `2.2x`）—— *Contextual Triage & Safe Dry-Run***  
   - 画面：宏距聚焦 `Test_PC`（`Poor - 3` / `19.16 Kbps` 红色指标）→ 右下角纯头像 `BotAvatar` 轻点放大唤起侧栏，顶部自动锁定 `@Test_PC` → `ThoughtChain` 3 步工具链依次亮起旋转取证并闪过 `[REDACTED]` 脱敏徽标 → 逐词流式定位根因（误绑定 `Guest_Fallback_20Kbps`）→ 弹出 **Dry-Run 审批卡**（红/绿 Diff）→ 光标干脆点击「批准并执行」→ 因果弹性翻转：`Test_PC` 24h 健康条瞬间翻绿，速率跃升 `184.50 Mbps`（右侧亮出「一键回滚」徽章）。
3. **Act 3（28–44s · Dark Obsidian X-Ray）—— *BYOA: Open MCP & 5-Layer Architecture***  
   - 画面：从「批准并执行」的脉冲波因果翻转进入深暗 X-Ray 五层架构透视图：`Device / Telemetry` → `Omada CLI & Open API` → `CBC Unified MCP Server` → 左侧翡翠绿 `Omada Agent` 与右侧琥珀橙 `Claude Code (BYOA)` 双球并轨接入，RBAC 权限栅栏与 Dry-Run 安全扫描光束扫过端点 `mcp.omada.tplinkcloud.com/v1/sse`。
4. **Act 4（44–64s · Light Macro UI `2.0x`）—— *BYOS: Declarative AG-UI Materialization***  
   - 画面：外部 `Claude Code`（橙色 `sunee` 头像）在 `Agent Hub` 推送 `omada.byos.dashboard/v1` JSON Spec → 代码块在物理弹簧下折叠变形，**直接在 `Dashboard` 胶囊栏生长出 `RF & PoE Watchboard`**（4 块原生 Omada 卡片逐张弹入：2.4G 频谱干扰条、PoE 负载柱图、实时终端体验行、拓扑卡片）→ 镜头横移，因果切至 `Reports` 生长出 `AI Daily Ops Brief` 与 `Network Tools` 暗色终端跑出 `--dry-run` 调优回显并沉淀为个人 `/rf-poe-tune` Skill。
5. **Act 5（64–76s · Dark ↔ Light 卡拍蒙太奇）—— *One Platform, Infinite Solutions***  
   - 画面：120 BPM 强节拍硬切 3 组宏距定制方案（连锁酒店无线大盘 / 定时巡检日报 / 自动化 CLI Skill），展示「无需等待官方发版，每个团队都能构建自己的 Omada」。
6. **Act 6（76–86s · Dark Hero Lockup）—— *Brand Finale***  
   - 画面：翡翠绿 `Omada Agent` 与琥珀橙 `BYOA Agent` 3D 球体环绕汇入 Omada 品牌字标，定格核心 Slogan：**`Bring Your Own Agent. Build Your Own Solution.`**（尾帧静态保持 `≤ 1.2s`）。

---

## 5. 可直接复制到 `omada-reel` 新会话的启动提示词

### 推荐版（Co-Creation 共创导演模式 — 在 Gate 1/2/3 与你确认分镜与风格帧）

```text
请使用 skills/omada-promo-director，为 TP-Link Omada 的前瞻概念特性「Omada BYOA → BYOS（Bring Your Own Agent → Build Your Own Solution）」制作一条 80–90 秒的旗舰产品概念宣传片（1920×1080，60fps 渲染 + tmix 30fps 光学母带，Linear / UniFi 级电影质感）。

【上游交接材料与源码索引】
1. 完整交接简报与分镜参考：/Users/chenyuanquan/Documents/omada-ui-kit/docs/omada-reel-handoff.md
2. 完整产品规划与五层架构设计：/Users/chenyuanquan/Documents/omada-ui-kit/docs/byoa-byos-demo-plan.md
3. 线上已部署可交互 Demo：https://pages.chenge.ink/omada-ui-kit/（含 #/clients、#/ai-agent、#/dashboard、#/report、#/network-tools）
4. 上游组件与视觉主角参考（只读，禁止修改上游仓库）：
   - 3D 参数化生命体 BotAvatar（需按 Remotion 确定性红线改写为 useCurrentFrame 纯函数驱动）：/Users/chenyuanquan/Documents/omada-ui-kit/src/demos/emulator/agent/bot-avatar/
   - 工具轨迹、Dry-Run 审批卡、拓扑/设备/终端快捷卡及 AG-UI 产物卡：/Users/chenyuanquan/Documents/omada-ui-kit/src/demos/emulator/agent/cards/
   - AG-UI 协议与 JSON Spec：/Users/chenyuanquan/Documents/omada-ui-kit/src/demos/emulator/agent/mockAgentEngine.ts

【核心叙事与视觉要求】
- 协作模式：Co-Creation（共创导演模式），请严格按 Stage 0–6 推进，在 Gate 1（双极节拍弧）、Gate 2（2–3 张 1080p 静态 Styleframe）、Gate 3（镜头卡映射与帧级分镜）暂停给我确认；任何付费外部 API（ElevenLabs 配音 / Google Flow Veo 3.1 实景素材）触发前须先汇报预估消耗并经我确认。
- 核心高光画面必须涵盖：
  1) 右下角纯 3D 生命感 BotAvatar 唤醒 + Client（Test_PC）定向排障 + ThoughtChain 工具取证（带 [REDACTED]）+ Dry-Run Diff 审批后指标瞬间从 Poor-3 / 19.16 Kbps 翻绿至 Good-10 / 184.50 Mbps（含一键回滚）；
  2) 深暗曜石绿 X-Ray 五层架构世界：内置 Omada Agent（翡翠绿 sphere）与外部 Claude Code（琥珀橙 sunee）经统一 CBC MCP Server 双轨接入；
  3) AG-UI 声明式 JSON Spec 坍缩编译，零代码在 Dashboard 长出「RF & PoE Watchboard」、在 Reports 长出「AI Daily Ops Brief」、在 Network Tools 终端运行 --dry-run 脚本并沉淀为个人 Skill。
- 严格遵守 AGENTS.md 全部制片与质检红线（1.8x–2.8x 宏距 UI 拒绝 1:1 裸录屏、零 PPT 隔断页、零常驻字幕条、暗场 ≥ 20%、纯虚拟脱敏数据、交付前跑完 qa_gates.py G0–G4 与独立干净上下文视觉盲检 G5–G6）。

请先阅读上述两份上游文档和 skills/omada-promo-director/SKILL.md，然后输出 Gate 1（创意定位、中英文 VO 稿方向与双极性节拍弧）供我确认。
```

### 极速版（Autonomous Draft — 一键连续跑完初稿与 QA 报告）

```text
请使用 skills/omada-promo-director 的 Autonomous Draft 模式，阅读交接简报 /Users/chenyuanquan/Documents/omada-ui-kit/docs/omada-reel-handoff.md 与架构文档 /Users/chenyuanquan/Documents/omada-ui-kit/docs/byoa-byos-demo-plan.md，以 Omada BYOA → BYOS 概念 Demo（线上预览 https://pages.chenge.ink/omada-ui-kit/）为蓝本，连续跑通 Stage 0–6 制作一条 ~85 秒 1920×1080 概念宣传片初稿（无需付费 API 时先用程序化合成音轨/纯矢量暗场 X-Ray 与 HeroUIAdapter 宏距镜头），完成后执行 60fps → tmix 30fps 母带导出、qa_gates.py (G0–G4) 及独立 Subagent 视觉盲检 (G5–G6)，交付最终 MP4 与 QA_REPORT.md。
```
