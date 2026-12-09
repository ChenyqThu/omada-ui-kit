# Deterministic Frame-Controlled Scenes (`@chenyqthu/omada-ui-kit/scenes`)

Zero-backend, pure-props Omada Controller v6.4 Scene models designed for Remotion (`omada-reel`) concurrent frame rendering and macro-camera PRD showcases. Pair with `<OmadaProvider motionMode="deterministic">` to disable AntD `rc-motion`, CSS transitions, and ECharts animations.

### `AiIntelliRecoverScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 AI Incident Attribution → IntelliRecover PoE Self-Healing scene.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `AiIntelliRecoverStep` | No | Storyboard step driving incident status, IntelliRecover stage, and telemetry rebound. |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `highlightedRowKey` | `string` | No | Optional highlighted monitored PoE device key. |
| `recoveryProgress` | `number` | No | Optional `0..100` progress percentage while `activeStep === 'poe-cycling'`. |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `telemetrySnapshot` | `{ packetLossPct?: number; latencyMs?: number; poeDrawWatts?: number; }` | No | Fine-grained telemetry readout overrides. |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `AiRfOptimizationScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 AI WLAN Optimization (`AIRFPlanning`) & Batch Provisioning scene.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `AiRfOptimizationStep` | No | Storyboard step controlling plan state and batch provisioning toast. |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `batchProgress` | `number` | No | Provisioning progress percentage (`0..100`) when `activeStep === 'applying'`. |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `highlightedRowKey` | `string` | No | Optional highlighted AP key. |
| `selectedBand` | `SAiRfBandFilter` | No | Active radio band filter pill. |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `DevicePortInspectorScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 Device Inventory & 2-Stage Switch Port Inspector scene. Supports continuous `drawerProgress` (`0..1`) interpolation so Remotion can scrub drawer opening and `420px <-> 860px` stage expansion smoothly frame-by-frame with zero async portal lag.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeDrawerTab` | `'overview' \| 'ports' \| 'traffic'` | No | Active inspector tab (`'overview'` \| `'ports'` \| `'traffic'`). |
| `activeStep` | `DevicePortInspectorStep` | No | Storyboard step (`'inventory'` \| `'quick-drawer'` \| `'expanded-ports'`). |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `className` | `string` | No |  |
| `drawerOpen` | `boolean` | No | Explicit open toggle override for the 2-stage inspector drawer. |
| `drawerProgress` | `number` | No | Continuous `0..1` interpolation progress for zero-flicker Remotion drawer slide & expand scrubbing. |
| `drawerStage` | `'compact' \| 'expanded'` | No | Explicit 2-stage width preset (`'compact'` `420px` vs `'expanded'` `860px`). |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `highlightedRowKey` | `string` | No | Highlighted device row key in the inventory table (defaults to `'sg6654xhp'`). |
| `selectedPort` | `number` | No | Highlighted physical port index on `SG6654XHP` (`1..16`). |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `OltPonManagementScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 GPON / XGS-PON OLT & ONU Optical Power Management scene.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `OltPonManagementStep` | No | Storyboard step (`'overview'` \| `'attenuation-warning'` \| `'onu-detail'` \| `'balanced'`). |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `highlightedRowKey` | `string` | No | Highlighted ONU row key in the ONU inventory table. |
| `selectedPortId` | `string` | No | Controlled active PON port ID (`'pon-0-1' \| 'pon-0-2' \| 'pon-0-3' \| 'pon-0-4'`). |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `SiteHealthHeroScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 Site Health Hero Dashboard scene for `omada-reel` and PRD prototypes. Combines 180-degree `SHealthGauge`, 4-axis `SHealthRadar`, 24h `SHealthTrendBar`, 4-domain `SDeviceHealthSummary` (`ER8411`, `SG6654XHP`, `EAP783`, `DS-P7001-08`), multi-band `SChannelUtilization`, and WAN throughput `SLineChart`.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `SiteHealthHeroStep` | No | Deterministic storyboard state (`'overview'` \| `'degraded'` \| `'optimized'`). |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `healthScore` | `number` | No | Optional explicit override for the 180-degree health score gauge (`0..100`). |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `telemetrySnapshot` | `SiteHealthTelemetrySnapshot` | No | Fine-grained numeric overrides for frame-by-frame telemetry scrubbing. |
| `timeRange` | `'1D' \| '1W' \| '1M'` | No | Active time range pill (`'1D'` \| `'1W'` \| `'1M'`). |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `TopologyBlastRadiusScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 Hierarchical Topology & Blast-Radius Isolation scene. Showcases `ER8411` → `SG6654XHP` / `DS-P7001-08` → `EAP783` / `ONU` / `VIGI C540` with link-rate badges, frame-scrubbable SDF traffic flows, and anomaly callouts.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `TopologyBlastRadiusStep` | No | Deterministic topology storyboard step. |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `anomalyNodeId` | `string` | No | Node ID highlighted as the blast-radius anomaly source (defaults to `'eap783-atrium'`). |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `layout` | `TopologyLayoutMode` | No | Horizontal or vertical tree orientation. |
| `selectedNodeId` | `string` | No | Currently selected node ID shown in the bottom telemetry callout card. |
| `showTrafficFlow` | `boolean` | No | Enable or disable WebGL2 SDF particle traffic flows (defaults to `true`). |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `trafficPalette` | `TopologySceneTrafficPalette` | No | Active traffic flow color preset. |
| `trafficTimeSec` | `number` | No | Deterministic particle displacement time in seconds for frame-scrubbed reels. |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `VigiOpenApiEcosystemScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 VIGI Surveillance Convergence & OpenAPI Ecosystem scene.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `VigiOpenApiEcosystemStep` | No | Storyboard step (`'overview'` \| `'ipc-isolated'` \| `'apikey-issued'`). |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `batchStatus` | `'hidden' \| 'processing' \| 'completed'` | No | Visibility & progress state of the Surveillance VLAN batch notification. |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `portIsolationEnabled` | `boolean` | No | Explicit override for `Port Isolation for IPCs`. |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `Wifi7MloConfigScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 Wi-Fi 7 MLO (`802.11be`) & 6 GHz 320 MHz Configuration scene. Uses authentic `WIRELESS_NETWORKS.HELP_MLO` and `PMF_INVALID_TIP` guidance from Controller v6.4.0.41.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `Wifi7MloConfigStep` | No | Deterministic storyboard state driving band selection, MLO toggle, and dirty/applied state. |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `bands` | `readonly ('2.4GHz' \| '5GHz' \| '6GHz')[]` | No | Controlled active bands (`'2.4GHz' \| '5GHz' \| '6GHz'`). |
| `channelWidth6g` | `'80MHz' \| '160MHz' \| '320MHz'` | No | Controlled 6 GHz channel width (`'80MHz' \| '160MHz' \| '320MHz'`). |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `hotspotPortalEnabled` | `boolean` | No | Controlled Hotspot Portal guest onboarding toggle. |
| `mloEnabled` | `boolean` | No | Controlled Multi-Link Operation (802.11be) toggle override. |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `ssidName` | `string` | No | Controlled SSID name. |
| `style` | `React.CSSProperties` | No |  |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

### `ZoneAclPolicyScene` (`component` · `@chenyqthu/omada-ui-kit/scenes`)
Deterministic Omada Controller v6.4 Zone-Based ACL Policy Builder scene (`SAclRuleBuilder` + `SInlineRuleEditorLayout`).

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStep` | `ZoneAclPolicyStep` | No | Storyboard step controlling selected endpoints, policy arrow, and binding badge. |
| `agentId` | `string` | No | Optional Agent Bridge prefix identifier attached to primary scene controls. |
| `className` | `string` | No |  |
| `focusRegion` | `string` | No | Optional `data-reel-anchor` ID to highlight with a crisp focus ring for macro camera shots. |
| `policy` | `'permit' \| 'deny'` | No | Controlled traffic policy (`'permit'` \| `'deny'`). |
| `ruleName` | `string` | No | Controlled rule description / name. |
| `siteName` | `string` | No | Displayed site name in `<SEmulatorShell>` when `withShell={true}`. |
| `style` | `React.CSSProperties` | No |  |
| `withShell` | `boolean` | No | When `true` (default), renders inside `<SEmulatorShell>` with proper `<\|\|` quick-drawer clearance. Set `false` for bare canvas/card macro crops. |

## Remotion / `omada-reel` Deterministic Usage Pattern

```tsx
import '@chenyqthu/omada-ui-kit/style.css';
import { OmadaProvider } from '@chenyqthu/omada-ui-kit/core';
import { DevicePortInspectorScene, OMADA_SCENE_MANIFEST } from '@chenyqthu/omada-ui-kit/scenes';

export const PortMacroShot = ({ progress }: { progress: number }) => (
  <OmadaProvider defaultThemeMode="light" motionMode="deterministic">
    <DevicePortInspectorScene
      activeStep="expanded-ports"
      drawerProgress={progress}
      selectedPort={1}
      focusRegion="port-inspector.port-graphic"
    />
  </OmadaProvider>
);
```

All 9 scenes stamp stable `data-reel-scene`, `data-reel-step`, and `data-reel-anchor="<scene>.<target>"` attributes listed in `OMADA_SCENE_MANIFEST`.
