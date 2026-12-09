# Omada Controller v6.4 Domain Widgets (`@chenyqthu/omada-ui-kit/emulator`)

Topology canvas, AI Incident attribution (`SIncidentCard`), IntelliRecover PoE self-healing (`SIntelliRecoverPanel`), AI WLAN RF optimization (`SAiRfChannelPlanCard`), GPON/XGS-PON OLT DDM optical overview (`SOltPonOverview`), VIGI surveillance convergence (`SVigiConvergenceStrip`), ACL rule builder, settings shells, CLI terminal, AP distribution ruler, and port graphics.

### `buildLinkPath` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Orthogonal rounded elbow SVG path builder (`r = 5`, `M -> L -> Q -> L`). Produces a single unified route with exact pill anchor coordinates.

### `buildOverlayRoute` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Geometry-aware overlay router for STP-blocked, HA-sync, and cross-tier peer arcs.

### `computeTopologyLayout` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Computes deterministic tidy hierarchical positions, orthogonal rounded link paths, collapsible subtree hubs, and initial zone boxes for a normalized topology graph.

### `decomposePath` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Decomposes an `M/L/Q` orthogonal SVG path into rectilinear SDF flow segments, reading adjacent `Q` control points `(qx, qy)` (`zeroBetweenQ`-compatible) and assigning `squareCorners: [TL, TR, BL, BR]` so 90° elbows have zero overlap/moiré.

### `LagGlyph` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Link Aggregation (LAG) stacked-port badge glyph.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `size` | `number` | No |  |

### `normalizeTopologyGraph` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Normalizes a `TopologyGraphSeed`, `TopologyNodeData` tree, or JSON/YAML seed string into a rank-ordered BFS spanning forest plus overlay edges.

### `nudgeOverlayPillsFromZoneHeaders` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Keeps vertical overlay link pills (such as STP Blocked in horizontal layout) clear of zone header labels and dashed borders.

### `parseTopologySeed` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Parses a declarative topology seed from an object, JSON string, or YAML string (`schemaVersion: 1`).

### `PortBadgeTile` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Single physical port square tile used in port graphics, connection rows, and port tables.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `interactive` | `boolean` | No |  |
| `onClick` | `() => void` | No |  |
| `port` | `Pick< DrawerPortItem, \| 'port' \| 'name' \| 'linkStatus' \| 'isSfp' \| 'isUplink' \| 'isPoe' \| 'isMirroring' \| 'isBlocking' \| 'isLag' >` | Yes |  |
| `selected` | `boolean` | No |  |
| `size` | `number` | No |  |

### `PortStatusLegend` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
10-item horizontal port speed & attribute legend matching Omada Controller v6.3.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `ports` | `DrawerPortItem[]` | No |  |

### `resolveConnectedProductSlug` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Resolves a valid `SProductImage` slug for a connected neighbor device.

### `SAclRuleBuilder` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Omada Controller v6.3 visual `Source → Policy Arrow → Destination` dual-card selector used in Gateway ACL, Switch ACL, and EAP ACL rule configuration.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `destination` | `SAclEndpointValue` | Yes | Current Destination card type + checked item values. |
| `destinationError` | `boolean` | No | Marks Destination type selector with validation error border when true. |
| `destinationTooltip` | `string` | No | Optional tooltip shown next to the Destination card heading. |
| `destinationTypeOptions` | `SAclEndpointTypeOption[]` | Yes | Selectable endpoint types for the Destination card. |
| `getItemsForType` | `(type: string, side: 'source' \| 'destination') => SAclObjectOption[]` | Yes | Returns checklist items belonging to the chosen endpoint type. |
| `onCreateGroup` | `(type: string, side: 'source' \| 'destination') => void` | No | Invoked when `+ Create` in a card footer is clicked (for creatable Group types). |
| `onDestinationChange` | `(next: SAclEndpointValue) => void` | Yes | Callback invoked when Destination type or checked item values change. |
| `onInspectItem` | `(type: string, item: SAclObjectOption, side: 'source' \| 'destination') => void` | No | Invoked when the per-row detail icon button is clicked inside either card. |
| `onSourceChange` | `(next: SAclEndpointValue) => void` | Yes | Callback invoked when Source type or checked items change. |
| `policy` | `SAclPolicy` | Yes | Traffic rule policy governing the visual center arrow (`Deny` vs `Permit`). |
| `source` | `SAclEndpointValue` | Yes | Current Source card type + checked item values. |
| `sourceError` | `boolean` | No | Marks Source type selector with validation error border when true. |
| `sourceTooltip` | `string` | No | Optional tooltip shown next to the Source card heading (e.g., EAP ACL). |
| `sourceTypeOptions` | `SAclEndpointTypeOption[]` | Yes | Selectable endpoint types for the Source card. |

### `SAiRfChannelPlanCard` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Omada Controller v6.4 AI WLAN Optimization (`AIRFPlanning`) Channel & Power Comparison Card. Displays Previous vs. Optimized Experience Index, 2.4/5/6 GHz radio filter tabs, per-AP before/after channel & Tx power diffs, interference bars, and Apply/Rollback actions.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `agentId` | `string` | No | Optional Agent Bridge control identifier. |
| `applied` | `boolean` | No | Controlled applied state (`true` after recommended settings are provisioned). |
| `className` | `string` | No |  |
| `defaultApplied` | `boolean` | No |  |
| `defaultBand` | `SAiRfBandFilter` | No |  |
| `onAppliedChange` | `(applied: boolean) => void` | No |  |
| `onApplyPrevious` | `() => void` | No | Invoked when clicking `Apply Previous Settings`. |
| `onApplyRecommended` | `() => void` | No | Invoked when clicking `Apply Recommended Settings`. |
| `onBandChange` | `(band: SAiRfBandFilter) => void` | No |  |
| `optimizedIndex` | `number` | No | Projected or applied Experience Index after optimization (`0..100`). |
| `previousIndex` | `number` | No | Site wireless Experience Index before optimization (`0..100`). |
| `rows` | `readonly SAiRfApPlanRow[]` | No | Per-AP before/after channel, power, and interference comparison rows. |
| `selectedBand` | `SAiRfBandFilter` | No | Controlled active radio band filter. |
| `style` | `React.CSSProperties` | No |  |
| `title` | `React.ReactNode` | No | Card title (defaults to `'AI WLAN Optimization'`). |

### `SApDistributionRuler` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
RSSI AP Distribution ruler (`-90dBm` to `-30`) with rainbow signal-quality gradient bar, 5 dBm tick marks, and circular AP device cluster markers with green count badges.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `clusters` | `SApDistributionCluster[]` | Yes | AP signal distribution clusters plotted along the `-90dBm .. -30dBm` ruler. |
| `maxDbm` | `number` | No | Maximum scale value in dBm (defaults to `-30`). |
| `minDbm` | `number` | No | Minimum scale value in dBm (defaults to `-90`). |
| `step` | `number` | No | Step between ruler tick marks (defaults to `5`). |
| `style` | `React.CSSProperties` | No |  |

### `SCategoryKpiCarousel` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Horizontal scrollable KPI category strip with `<` / `>` scroll arrows, roving keyboard focus, active `#00A870` border + subtle tint highlight, and Light/Dark theme support.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeKey` | `string` | No | Controlled active category key. |
| `className` | `string` | No |  |
| `defaultActiveKey` | `string` | No | Uncontrolled initial active category key (defaults to `'overview'`). |
| `items` | `CategoryKpiItem[]` | No | Category KPI cards rendered horizontally inside the carousel. |
| `onSelect` | `(key: string) => void` | No | Fired when a category card is selected. |

### `SClientOverviewStrip` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
4-column client overview KPI strip displayed above the Emulator Clients toolbar. Shows client category artwork (`SClientIcon`) paired with count and category label.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeKey` | `string \| null` | No | Optional currently active category filter key. |
| `className` | `string` | No |  |
| `items` | `ClientOverviewItem[]` | No | 4 horizontal client overview KPI blocks (`Online Clients`, `Mobile`, `Others`, `Office`). |
| `onItemClick` | `(key: string) => void` | No | Optional click handler invoked when a KPI block is clicked. |

### `SDeviceHealthSummary` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
4-column device health summary strip displayed above the Emulator Devices toolbar. Shows category icon, health score or `Good / Fair / Poor / No Data` counts, and a 200x4px segmented bar.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `items` | `DeviceHealthSummaryItem[]` | No | Health summary items across device categories (defaults to Gateway / Switches / APs / OLTs). |
| `onCategoryClick` | `(key: string) => void` | No | Optional click handler when a category block is clicked. |

### `SDevicePortGraphic` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Interactive physical port strip for Omada Quick Properties (`mode="compact"`) and Expanded Manage Device Ports view (`mode="full"` with floating connected device thumbnails).

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `mode` | `'compact' \| 'full'` | No | `compact` renders 32px tiles + Used Port header; `full` renders 40px tiles + optional connected devices + legend. |
| `onSelectPort` | `(port: DrawerPortItem) => void` | No | Callback fired when a port tile is clicked. |
| `ports` | `DrawerPortItem[]` | Yes | Ordered list of physical ports on the device. |
| `selectedPort` | `number \| null` | No | Currently selected port number for table/graphic synchronization. |
| `showConnectedDevices` | `boolean` | No | Displays floating connected device thumbnails with vertical stem lines above connected ports in `full` mode. |
| `showHeader` | `boolean` | No | Controls the `Used Port: X/Y` + info icon header row (defaults to `true` in `compact` mode). |
| `showLegend` | `boolean` | No | Controls the 10-item horizontal port legend below the graphic (defaults to `true` in `full` mode). |
| `totalPorts` | `number` | No | Override count of total ports shown in compact header. |
| `usedPorts` | `number` | No | Override count of used ports shown in compact header. |

### `SDeviceStatus` (`component` · `@chenyqthu/omada-ui-kit/core`)
Semantic network device connectivity/provisioning indicator with colored status dot.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `label` | `string` | No |  |
| `status` | `DeviceStatusType` | Yes |  |

### `SExpandableSection` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Omada Controller v6.3 square `[+]` / `[-]` expandable settings section (used for `Advanced Settings`, `ACL Binding`, and progressive disclosure blocks).

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `agentId` | `string` | No | Optional deterministic ID for Agent Bridge state inspection and actions. |
| `children` | `React.ReactNode` | Yes |  |
| `className` | `string` | No |  |
| `defaultExpanded` | `boolean` | No | Initial uncontrolled expanded state (default `false`). |
| `expanded` | `boolean` | No | Controlled expanded state. |
| `extra` | `React.ReactNode` | No | Optional trailing content rendered on the same row as the toggle header. |
| `onExpandedChange` | `(expanded: boolean) => void` | No | Invoked when the section toggle is clicked. |
| `title` | `React.ReactNode` | Yes | Section heading displayed next to the `[+]` / `[-]` toggle square. |

### `SfpGlyph` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Crisp white/monochrome SFP fiber transceiver module icon matching Omada Controller v6.3.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `size` | `number` | No |  |

### `SIncidentCard` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Omada Controller v6.4 Intelligent O&M Incident Attribution Card (`abnormal` / `IncidentDetailMsg`). Surfaces severity, root-cause diagnosis, blast-radius micro-topology chain, and one-click resolution controls.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `affectedClients` | `number` | No | Affected client count. |
| `affectedDevices` | `number` | No | Affected managed device count. |
| `agentId` | `string` | No | Optional Agent Bridge control identifier. |
| `category` | `string` | No | Domain category badge (e.g. `'Wireless'`, `'PoE & Switching'`, `'Optical GPON'`). |
| `className` | `string` | No |  |
| `defaultStatus` | `SIncidentResolutionStatus` | No |  |
| `incidentId` | `string` | No | Stable incident reference ID (e.g. `'INC-6402'`). |
| `lastOccurred` | `string` | No | Human-readable last seen timestamp. |
| `occurrences` | `number` | No | Total occurrence count for this incident signature. |
| `onAction` | `(action: 'resolve' \| 'ignore' \| 'reopen') => void` | No | Invoked on Resolve / Ignore / Reopen actions. |
| `onInspectHop` | `(hopKey: string) => void` | No | Invoked when an operator selects or inspects a hop in the blast-radius chain. |
| `onStatusChange` | `(next: SIncidentResolutionStatus) => void` | No |  |
| `recommendation` | `React.ReactNode` | No | Recommended remediation guidance. |
| `rootCause` | `React.ReactNode` | Yes | Primary root-cause attribution statement. |
| `severity` | `SIncidentSeverity` | No | Severity tier determining the semantic accent indicator. |
| `status` | `SIncidentResolutionStatus` | No | Controlled resolution lifecycle state. |
| `style` | `React.CSSProperties` | No |  |
| `title` | `React.ReactNode` | Yes | Incident summary headline. |
| `topologyChain` | `readonly SIncidentTopologyHop[]` | No | Blast-radius micro-topology chain from gateway down to faulty edge node. |

### `SIntelliRecoverPanel` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Omada Controller v6.4 IntelliRecover Self-Healing Panel (`INTELLI_RECOVER`). Pairs the official Light/Dark `intellirecover-64` illustration with PoE auto-reboot policy settings, a deterministic 4-stage self-healing state flow, and monitored PoE device recovery actions.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeStage` | `SIntelliRecoverStage` | No | Controlled 4-stage self-healing workflow phase. |
| `agentId` | `string` | No | Optional Agent Bridge control identifier. |
| `autoRebootTimeoutSec` | `number` | No | Auto Reboot Timeout threshold in seconds (`INTELLI_RECOVER.AUTO_REBOOT_TIMEOUT`). |
| `className` | `string` | No |  |
| `defaultEnabled` | `boolean` | No |  |
| `defaultStage` | `SIntelliRecoverStage` | No |  |
| `description` | `React.ReactNode` | No | Brief feature explanation shown under the title. |
| `devices` | `readonly SIntelliRecoverDeviceItem[]` | No | Monitored PoE-powered devices (EAPs, VIGI IPCs). |
| `enabled` | `boolean` | No | Controlled global IntelliRecover enabled toggle. |
| `maxRetries` | `number` | No | Maximum automatic PoE reboot retries per outage. |
| `onEnabledChange` | `(enabled: boolean) => void` | No |  |
| `onStageChange` | `(stage: SIntelliRecoverStage) => void` | No |  |
| `onTriggerRecovery` | `(deviceKey?: string) => void` | No | Invoked when clicking `Trigger PoE Recovery`. |
| `poeCycleIntervalSec` | `number` | No | Interval before PoE power re-application in seconds. |
| `style` | `React.CSSProperties` | No |  |
| `title` | `React.ReactNode` | No | Panel title (defaults to `'IntelliRecover'`). |

### `SOltPonOverview` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Omada Controller v6.4 GPON / XGS-PON OLT Optical Overview & DDM Attenuation Ruler (`olt_settings` / `dpms` `DDMStatus`). Surfaces PON port splitter ratios, ONU online rates, DDM optical metrics, and a `-30..-5 dBm` Rx attenuation ruler.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `agentId` | `string` | No | Optional Agent Bridge control identifier. |
| `className` | `string` | No |  |
| `defaultSelectedPortId` | `string` | No |  |
| `maxRxDbm` | `number` | No | Maximum optical Rx ruler scale bound in dBm (default `-5`). |
| `minRxDbm` | `number` | No | Minimum optical Rx ruler scale bound in dBm (default `-30`). |
| `oltModel` | `string` | No | OLT hardware model string. |
| `oltName` | `string` | No | Managed OLT display name. |
| `onSelectPort` | `(portId: string) => void` | No |  |
| `optimalRangeDbm` | `readonly [number, number]` | No | Optimal optical Rx power operating window `[low, high]` in dBm (default `[-25, -8]`). |
| `ports` | `readonly SOltPonPortRecord[]` | No | PON port records with splitter ratio, ONU online counts, and DDM optical metrics. |
| `productSlug` | `OmadaProductName` | No | Verified `SProductImage` hardware slug (defaults to `'ds-p7001-08'`). |
| `selectedPortId` | `string` | No | Controlled selected PON port ID. |
| `style` | `React.CSSProperties` | No |  |

### `SPortPanel` (`component` · `@chenyqthu/omada-ui-kit/core`)
Interactive Switch / Gateway physical port matrix matching Omada Figma port speed colors (11 states). Supports single-row or double-row (odd top / even bottom) layout, port badges, tooltips, and selection.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `layout` | `'double-row' \| 'single-row'` | No |  |
| `onSelectChange` | `(ids: number[]) => void` | No |  |
| `ports` | `SPortItem[]` | Yes |  |
| `selectable` | `boolean` | No |  |
| `selectedIds` | `number[]` | No |  |
| `showLegend` | `boolean` | No |  |
| `size` | `'sm' \| 'lg'` | No |  |

### `SSettingsInfoBanner` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Soft blue `#F0F5FA` (Light) / `#1D2939` (Dark) informational banner for Omada settings pages.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `children` | `React.ReactNode` | Yes | Numbered or rich informational items displayed inside the soft blue banner. |
| `className` | `string` | No |  |

### `SSettingsPageShell` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Reusable Omada Controller v6.3 configuration page container providing: - `20px` title header + optional top-right circular green `(?)` Help trigger - Optional `18px` underline sub-tab bar (`<STabs variant="page" />`) - Automatic `>=44px` right clearance (`clearQuickDrawer`) for `<SEmulatorShell>`'s `<||` handle - Clean borderless content workspace + optional dirty-state sticky `Apply` / `Cancel` footer bar

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeTab` | `string` | No | Controlled active tab key. |
| `agentId` | `string` | No | Optional deterministic Agent Bridge control ID. |
| `applyDisabled` | `boolean` | No | Disables the sticky `Apply` button while keeping `Cancel` active. |
| `applying` | `boolean` | No | Loading state for the sticky `Apply` button. |
| `applyText` | `string` | No | Custom primary action label (defaults to `'Apply'`). |
| `cancelText` | `string` | No | Custom secondary action label (defaults to `'Cancel'`). |
| `children` | `React.ReactNode` | Yes |  |
| `className` | `string` | No |  |
| `clearQuickDrawer` | `boolean` | No | Adds `>=44px` right clearance on top header/tab rows so `(?)` Help clears `<SEmulatorShell>`'s `<\|\|` quick-drawer handle. Default `true`. |
| `defaultActiveTab` | `string` | No | Initial uncontrolled active tab key. |
| `dirty` | `boolean` | No | Shows the sticky bottom `Apply` / `Cancel` bar when `true`. |
| `footerExtra` | `React.ReactNode` | No | Optional auxiliary content shown on the right of the sticky footer bar. |
| `headerExtra` | `React.ReactNode` | No | Extra controls placed left of the `(?)` Help button in the header bar. |
| `helpDescription` | `React.ReactNode` | No | Body description inside the Help popover when `(?)` is clicked. |
| `helpTitle` | `React.ReactNode` | No | Heading inside the Help popover when `(?)` is clicked. |
| `onApply` | `() => void` | No | Callback invoked when the sticky `Apply` button is clicked. |
| `onCancel` | `() => void` | No | Callback invoked when the sticky `Cancel` button is clicked. |
| `onHelpClick` | `() => void` | No | Optional click callback overriding default Help popover behavior. |
| `onTabChange` | `(key: string) => void` | No | Invoked when an underline sub-tab is clicked. |
| `showHelp` | `boolean` | No | Optional top-right circular green `(?)` Help icon (defaults to `true`). |
| `tabAriaLabel` | `string` | No | Accessible `aria-label` for the underline sub-tabs tablist. |
| `tabs` | `SSettingsTabItem[]` | No | Optional underline sub-tabs (`18px` Omada tab bar). |
| `title` | `React.ReactNode` | No | Optional 20px page heading (omitted on tab-first pages like LAN). |

### `SSettingsRow` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Horizontal Omada settings field row (`210px` left label / `350px` right filled control).

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `after` | `React.ReactNode` | No | Optional trailing text or element rendered immediately right of the control box. |
| `align` | `'center' \| 'start'` | No | Vertical alignment of label relative to control (`'center'` or `'start'`). |
| `children` | `React.ReactNode` | Yes |  |
| `className` | `string` | No |  |
| `controlWidth` | `number \| 'auto' \| 'full'` | No | Width constraint for the control column (`350` default, or `'auto' \| 'full'`). |
| `hint` | `React.ReactNode` | No | Optional muted helper description rendered directly below the control. |
| `label` | `React.ReactNode` | Yes | Left column label (`210px` default width). |
| `labelWidth` | `number` | No | Width of left label column in px (defaults to `210`). |
| `tooltip` | `React.ReactNode` | No | Optional tooltip shown via inline `(i)` icon next to the label. |

### `SSettingsSection` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Borderless Omada settings section block with optional hairline top divider and `16px` title.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `children` | `React.ReactNode` | Yes |  |
| `className` | `string` | No |  |
| `description` | `React.ReactNode` | No | Optional muted subtitle rendered below the section title. |
| `dividerTop` | `boolean` | No | Renders a hairline horizontal divider above this section. |
| `extra` | `React.ReactNode` | No | Optional right-aligned header action slot. |
| `title` | `React.ReactNode` | Yes | Section title (`16px` medium weight). |

### `STerminalConsole` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Reusable Omada v6.3 split diagnostic terminal console featuring: - Header bar with title, right-aligned filled search input, and Clear / Download / `A+` controls - Left `Device List` rail (`200px` wide) displaying active session/output device pills - Right dark monospace terminal surface (`#242424`) with centered empty prompt and optional interactive CLI input

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `activeKey` | `string \| null` | No | Controlled active session key. |
| `className` | `string` | No |  |
| `defaultActiveKey` | `string \| null` | No | Initial active session key for uncontrolled usage. |
| `emptyText` | `React.ReactNode` | No | Centered muted message displayed inside the dark terminal box when empty. |
| `interactive` | `boolean` | No | Enables an interactive CLI command input prompt inside the terminal body. |
| `minHeight` | `number` | No | Minimum height in pixels for the split `Device List` + dark terminal body. |
| `onClear` | `() => void` | No | Callback fired when the Clear (broom) icon button is clicked. |
| `onCloseSession` | `(key: string) => void` | No | Optional callback fired when the close icon on a device pill is clicked. |
| `onDownload` | `(activeSession: STerminalSessionItem \| null) => void` | No | Callback fired when the Download icon button is clicked. |
| `onSearchChange` | `(query: string) => void` | No | Callback fired when the search input changes. |
| `onSelectSession` | `(key: string) => void` | No | Callback fired when a device in `Device List` is clicked. |
| `onSubmitCommand` | `(sessionKey: string, command: string) => void` | No | Callback fired when the user submits a CLI command in interactive mode. |
| `searchPlaceholder` | `string` | No | Placeholder for the right-aligned filled search field. |
| `searchQuery` | `string` | No | Controlled search query string. |
| `sessions` | `STerminalSessionItem[]` | No | Diagnostic device outputs or interactive CLI sessions. |
| `title` | `React.ReactNode` | No | Section title on the left of the header bar (e.g. `'Device Output'` or `'Sessions'`). |

### `STopologyCanvas` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Interactive Omada v6.4 Network Topology Canvas (`Dashboard -> Topology`). Supports both legacy `TopologyNodeData` trees and declarative JSON/YAML `graph` seeds (`schemaVersion: 1`), deterministic tidy layout with orthogonal rounded SVG links, cased double-line MC-LAG trunks, DOM-fitted zones, dual-mode Omada/Generic icons, and a WebGL2 Instanced SDF micro-packet traffic flow engine (+ HiDPI Canvas 2D fallback).

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `agentId` | `string` | No | Deterministic agent control ID registered via `useOmadaAgentControl`. |
| `className` | `string` | No |  |
| `defaultIconMode` | `TopologyIconMode` | No | Initial uncontrolled icon rendering mode. |
| `defaultShowTrafficFlow` | `boolean` | No | Initial uncontrolled traffic flow toggle (defaults to `true` when links carry traffic). |
| `defaultTrafficPalette` | `TopologyTrafficPalette` | No | Initial uncontrolled SDF traffic palette preset. |
| `displayOptions` | `Partial<TopologyDisplayOptions>` | No | Display toggles controlled from top-bar Display popover. |
| `graph` | `TopologyGraphSeed \| string` | No | Declarative graph seed object, JSON string, or YAML string (`schemaVersion: 1`). |
| `healthFilter` | `TopologyHealthFilter` | No | Optional health bucket highlight filter. |
| `height` | `number \| string` | No | Height of canvas container (defaults to `576`). |
| `iconMode` | `TopologyIconMode` | No | Controlled icon rendering mode (`'auto' \| 'omada' \| 'generic'`). |
| `layout` | `TopologyLayoutMode` | No | Layout orientation (`'horizontal'` left-to-right or `'vertical'` top-to-bottom). |
| `networkFilter` | `string` | No | Optional network filter value (`'all'` shows all). |
| `onIconModeChange` | `(mode: TopologyIconMode) => void` | No | Invoked when icon rendering mode changes. |
| `onLayoutChange` | `(layout: TopologyLayoutMode) => void` | No | Invoked when user toggles layout mode via bottom-left control. |
| `onOpenDeviceByName` | `(deviceName: string) => void` | No | Invoked when a device node is clicked (opens DevicePropertiesDrawer). |
| `onSelectLink` | `(link: NormalizedTopologyLink) => void` | No | Invoked when any link or link pill is clicked. |
| `onSelectNode` | `(node: TopologyNodeData) => void` | No | Invoked when any node (device, client, controller, internet) is clicked. |
| `onShowTrafficFlowChange` | `(enabled: boolean) => void` | No | Invoked when traffic flow visibility changes. |
| `onTrafficPaletteChange` | `(palette: TopologyTrafficPalette) => void` | No | Invoked when traffic palette preset changes. |
| `root` | `TopologyNodeData` | No | Root topology tree node (defaults to Headquarters Building hierarchy). |
| `searchQuery` | `string` | No | Filter query matched against node name, IP, model, or MAC. |
| `selectedId` | `string \| null` | No | Controlled selected node or link ID. |
| `showFooterTelemetry` | `boolean` | No | Show bottom traffic palette legend & aggregate telemetry bar (defaults to `true` in `graph` mode). |
| `showInspector` | `boolean` | No | Show embedded selection inspector overlay (defaults to `true` in `graph` mode). |
| `showTrafficFlow` | `boolean` | No | Controlled WebGL2 SDF traffic particle flow toggle. |
| `ssidFilter` | `string` | No | Optional SSID filter value (`'all'` shows all). |
| `trafficPalette` | `TopologyTrafficPalette` | No | Controlled SDF traffic color palette preset. |
| `trafficTimeSec` | `number` | No | Deterministic simulation clock in seconds (`distance = trafficTimeSec * 28.8`). |

### `stripWidthForMbps` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Maps total throughput (Mbps) to exact multiples of the 4.0px SDF particle pitch: `<= 0 -> 0`, `< 10 -> 8`, `10..5000 -> 12`, `> 5000 -> 16`.

### `SVigiConvergenceStrip` (`component` · `@chenyqthu/omada-ui-kit/emulator`)
Omada Controller v6.4 Unified Network + VIGI Surveillance Convergence Strip (`ipc_settings` / `nvr_settings`). Summarizes IPC/NVR online health, Surveillance VLAN, 802.3x Flow Control, PoE Extend ports, Port Isolation for IPCs toggle, and Omada Guard VMS launch actions.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `agentId` | `string` | No | Optional Agent Bridge control identifier. |
| `className` | `string` | No |  |
| `defaultPortIsolationEnabled` | `boolean` | No |  |
| `devices` | `readonly SVigiDeviceSummaryItem[]` | No | Representative converged VIGI IPC & NVR devices shown in the strip. |
| `flowControlEnabled` | `boolean` | No | Indicates whether 802.3x Flow Control anti-frame-drop is enabled on camera switch ports. |
| `ipcOnline` | `number` | No | Online IPC camera count. |
| `ipcTotal` | `number` | No | Total managed IPC camera count. |
| `nvrOnline` | `number` | No | Online NVR recorder count. |
| `nvrTotal` | `number` | No | Total managed NVR recorder count. |
| `onLaunchVms` | `() => void` | No | Invoked when clicking `Launch Omada Guard`. |
| `onPortIsolationChange` | `(enabled: boolean) => void` | No |  |
| `onRescanIpcs` | `() => void` | No | Invoked when clicking `Rescan for IPCs`. |
| `poeExtendPorts` | `number` | No | Count of long-distance camera ports using PoE Extend Mode. |
| `portIsolationEnabled` | `boolean` | No | Controlled `Port Isolation for IPCs` policy switch state. |
| `style` | `React.CSSProperties` | No |  |
| `surveillanceVlan` | `number` | No | Dedicated surveillance VLAN ID (e.g. `40`). |
| `title` | `React.ReactNode` | No | Header title (defaults to `'Omada Guard · Surveillance Convergence'`). |

### `treeToTopologyGraph` (`helper` · `@chenyqthu/omada-ui-kit/emulator`)
Converts a legacy `TopologyNodeData` hierarchy into a declarative `TopologyGraphSeed`.
