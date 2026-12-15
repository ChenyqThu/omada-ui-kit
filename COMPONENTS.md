# Omada UI Kit — Complete Component & Asset Catalog (Ant Design 6 + React 19)

All components, blocks, scenes, hooks, Agent Bridge primitives, asset helpers, theme utilities, design tokens, and standard Ant Design 6 primitives are exported from **`@chenyqthu/omada-ui-kit`** (or `@/omada` inside this repository) as well as tree-shakeable ESM subpaths (`/core`, `/blocks`, `/charts`, `/emulator`, `/assets`, `/agent`, `/scenes`).

- **Stack**: React `19.3.1` · TypeScript `5.8` · Ant Design `6.7.1` · `@ant-design/cssinjs` · Tailwind CSS v4 · ECharts `5.6` · `@fontsource/manrope`
- **Theming**: Full **Light / Dark / System** theme switching via `<OmadaProvider>` + `--omada-*` CSS variables, plus micro-frontend scoped mode (`syncDocumentTheme={false}` + `@chenyqthu/omada-ui-kit/style.scoped.css`)

```tsx
import {
  OmadaProvider,
  useOmadaTheme,
  OmadaAgentProvider,
  useOmadaAgent,
  SEmulatorShell,
  SFilterTableBlock,
  SPageHeader,
  SIcon,
  SIllustration,
  SProductImage,
  SButton,
  STable,
  SLineChart,
  STileGroup,
  SSelect,
  SSchedule,
  SModal,
  SStepModal,
  SDrawer,
  useOmadaFeedback,
  useOmadaNotification,
  useOmadaConfirm,
  useControllableState,
  useSelection,
  useDragSelect,
  useRovingFocus,
} from '@chenyqthu/omada-ui-kit';
```

---

## 1. Theme, Headless Behavior Primitives & Agent Bridge Foundation

| Symbol | Kind | Purpose | Key Props / API |
|---|---|---|---|
| `OmadaProvider` | Component | Root theme, Ant Design 6 token, CSS layer & deterministic motion provider | `defaultThemeMode`, `syncDocumentTheme`, `motionMode`, `disableTransitions`, `children` |
| `useOmadaTheme` | Hook | Reads/updates active theme mode and semantic tokens | Returns `{ themeMode, resolvedTheme, tokens, setThemeMode }` |
| `buildOmadaAntdTheme` | Helper | Builds Ant Design 6 `ThemeConfig` for Light or Dark mode | `(resolvedTheme: 'light' \| 'dark') => ThemeConfig` |
| `useControllableState` | Hook | Headless controlled / uncontrolled state primitive (`Object.is` dedup, functional updater, stale-free `onChange`) | `value`, `defaultValue`, `onChange` → `[state, setState]` |
| `useSelection` | Hook | Headless single/multi selection state machine (`Shift+Click` range, `selectAll`, `clear`, `invert`, `isAllSelected`, `isPartiallySelected`) | `items`, `mode`, `selectedKeys`, `defaultSelectedKeys`, `disallowEmpty`, `onSelectionChange` |
| `useDragSelect` | Hook | Orthogonal pointer brush-paint / range-sweep hook for port matrices, 7×24 schedules & RF channel strips | `items`, `selectedKeys`, `onSelectionChange`, `strategy` (`'paint' \| 'range'`), `disabled` |
| `useRovingFocus` | Hook | Headless WAI-ARIA roving `tabIndex` keyboard primitive (`horizontal` / `vertical` / `both`, `Home` / `End`, loop, fallback `tabIndex={0}`) | `items`, `activeKey`, `onActivate`, `orientation`, `activationMode`, `loop` |
| `OmadaAgentProvider` | Component | Deterministic UI-SDK-style Agent Bridge & WebMCP context (`snapshot()` / `query()` / `act()` / `actAsync()` / `allow` + `[REDACTED]` secret masking) | `allow`, `exposeWindowBridge`, `registerWebMcp`, `children` |
| `useOmadaAgent` / `useOmadaAgentControl` / `useOmadaAgentAction` / `registerWebMcpTools` | Hooks & Helpers | Accesses Agent Bridge runtime, registers controls/actions, or binds WebMCP `document.modelContext` tools | `OMADA_AGENT_TOOLS`, `OMADA_SECRET_MASK` (`'[REDACTED]'`) |

---

## 2. Official Figma & Omada v6.4 Asset Library (`2,452` Files across `1,697` Slugs + `18` Generic Topology SVGs)

All official Figma & Omada Controller v6.4 icons, illustrations, client badges, product thumbnails, and brand marks are bundled in `src/assets/` and exposed via typed components (`@chenyqthu/omada-ui-kit/assets`):

| Component / Manifest | Unique Slugs (Files) | Purpose & Theme Behavior | Key Props / API |
|---|---|---|---|
| `SIcon` / `OMADA_ICONS` | `610` slugs (`610` SVGs, `17` categories) | Inline SVG icons; monochrome & duotone outlines adapt via `currentColor` while preserving `#00A870` green accents | `name`, `size`, `color`, `title`, `className`, `style` |
| `SIllustration` / `OMADA_ILLUSTRATIONS` | `180` slugs (`330` Light/Dark files) | Auto-switches Light/Dark illustrations (`no-data`, `intellirecover-64`, `speed-test`, `deep-packet-inspection`, etc.) with inline SVG micro-animations across all SVG slugs (`OMADA_ANIMATED_ILLUSTRATIONS`) | `name`, `animated`, `width`, `height`, `theme`, `alt`, `loading`, `fallback` |
| `SClientIcon` / `OMADA_CLIENTS` | `275` slugs (`319` Light/Dark files) | Client OS, device & vendor badges (`apple`, `android-phone`, `macbook`, etc.) | `name`, `size`, `theme`, `alt`, `loading`, `fallback` |
| `SProductImage` / `OMADA_PRODUCTS` | `585` slugs (`1,112` Light/Dark files) | Hardware gateway, switch, Wi-Fi 7 EAP, GPON OLT/ONU, VIGI NVR & IPC product thumbnails with Controller 6.4 SKU resolution & online CDN fallback | `name`, `model`, `roleHint`, `onlineFallback`, `size`, `theme`, `alt`, `loading`, `fallback` |
| `SBrandAsset` / `OMADA_BRAND_ASSETS` | `47` slugs (`81` Light/Dark files) | Official Omada / Pro logos & OAuth brand pills | `name`, `width`, `height`, `theme`, `alt`, `loading`, `fallback` |
| `OmadaLogo` / `OmadaProLogo` / `CentralServiceSvg` / `NetworkServiceSvg` / `GuardServiceSvg` / `SDeviceIcon` | `6` core SVG components | Top Bar wordmarks, Central service glyphs & semantic device icon badge | `height`, `size`, `className` / `type`, `size` |

Lookup guards & helpers: `hasOmadaIcon(name)`, `hasOmadaIllustration(name)`, `hasAnimatedOmadaIllustration(name)`, `hasOmadaProductImage(name)`, animated slug list `OMADA_ANIMATED_ILLUSTRATIONS`, category filter constant `OMADA_ICON_CATEGORIES`, `OMADA_GENERIC_TOPOLOGY_ICONS` (`GENERIC_TOPOLOGY_ICON_NAMES`, `18` vendor-neutral `currentColor` SVGs), `resolveOmadaProductSlug(modelOrSku, roleHint?)`, `resolveOmadaOnlineModelUrl(modelOrSku, theme?, cdnBase?)`, and `OMADA_ASSET_CDN_BASE` (`'https://assets.omada.ink'`).

---

## 3. Component Reference (`137` Components total — including `12` Blocks & `9` Scenes — plus `11` Hooks)

### Reusable Page Blocks (`@chenyqthu/omada-ui-kit/blocks`)
| Component / Constant | Purpose | Key Props / API |
|---|---|---|
| `SEmulatorShell` / `EMULATOR_NAV_GROUPS` / `EMULATOR_GLOBAL_NAV_GROUPS` | Omada Controller v6.4 shell (`56px` Top Bar with native Light/Dark/System switcher, `216px`/`52px` Sidebar, grouped mega-popovers, `scope="site" \| "global"`, `<||` quick-drawer handle) | `activeKey`, `onSelect`, `scope`, `extraNavItems`, `activeSite`, `onSiteChange`, `onRefresh`, `onOpenShowcase`, `onToggleQuickDrawer`, `showQuickDrawerHandle`, `collapsed`, `onCollapsedChange` |
| `SCloudOrgManagerBlock` | Omada Cloud Portal (`#/orgManager`) organization & controller manager with search, Card/Table view toggle, tier/MSP tags, alert pills & service quick-launch footers | `agentId`, `organizations`, `viewMode`, `defaultViewMode`, `onViewModeChange`, `searchValue`, `onSearchChange`, `onAddClick`, `onLaunchOrg`, `favoriteIds`, `defaultFavoriteIds`, `onFavoriteIdsChange`, `onToggleFavorite`, `onOrgAction` |
| `SCentralSiteOverviewBlock` | Omada Central / Network multi-site overview combining hardware KPI strip, `Site List`/`Site Map` tabs, `SHealthFilterBar`, and converged Network + Guard row actions | `agentId`, `mode`, `title`, `sites`, `hardwareSummary`, `activeView`, `onViewChange`, `healthFilter`, `onHealthFilterChange`, `searchValue`, `onSearchChange`, `onAddSite`, `onSelectSite`, `onCloneSite`, `onLaunchSiteService`, `favoriteIds`, `defaultFavoriteIds`, `onFavoriteIdsChange`, `onToggleFavorite` |
| `SFilterTableBlock` | Controller list + underline tabs + search/filter toolbar + `<||` clearance + batch action strip + `<STable>` | `title`, `subtitle`, `tabs`, `activeTab`, `onTabChange`, `searchPlaceholder`, `searchValue`, `onSearchChange`, `filters`, `primaryAction`, `extraActions`, `selectedCount`, `batchActions`, `onClearSelection`, `tableProps`, `clearQuickDrawer`, `agentId` |
| `SInlineRuleEditorLayout` / `SInlineFormRow` | Full-pane Back + Title inline rule/profile editor with `210px` aligned rows & sticky Submit/Cancel footer | `title`, `onBack`, `onSubmit`, `onCancel`, `primaryText`, `cancelText`, `submitting`, `onHelpClick`, `footerExtra` / `label`, `tooltip`, `htmlFor` |
| `SDetailInspectorDrawer` | 2-stage expandable inspector drawer (`420px` quick view ↔ `1040px` full detail view) with status badge & tabs (`content` / `children`) | `open`, `onClose`, `title`, `subtitle`, `icon`, `status`, `statusLabel`, `expandable`, `defaultWidth`, `expandedWidth`, `tabs`, `activeTab`, `onTabChange`, `headerExtra`, `footer`, `agentId` |
| `SMasterDetailSplitBlock` | Split `260px` vertical `listbox` master rail (with `useRovingFocus`) + detail pane | `masterTitle`, `masterExtra`, `items`, `activeKey`, `onSelect`, `searchable`, `searchPlaceholder`, `masterWidth`, `detailTitle`, `detailExtra`, `emptyDetail` |
| `SWizardModal` | Stepped modal wizard with `SSteps` header, step guard & Back/Next/Finish footer | `open`, `onCancel`, `title`, `steps`, `onBeforeNext`, `onFinish`, `finishText`, `loading`, `size` |
| `SSwitchPortPicker` | Interactive multi-switch physical port selector built on `<SPortPanel selectable />` | `switches`, `value`, `defaultValue`, `onChange`, `showLegend` |
| `SBatchResultNotification` | Omada v6.4 batch provisioning progress & grouped Failed/Successful result notification card (`400px`) | `agentId`, `operationName`, `status`, `processedCount`, `totalCount`, `results`, `maxPreviewItems`, `onClose`, `onViewDetails` |
| `SOpenApiScopeCard` | Omada v6.4 OpenAPI credential mode, UTC daily call quota & Network/Guard scope matrix (`[REDACTED]` secret safety) | `agentId`, `appName`, `mode`, `clientId`, `apiKeyPreview`, `secretValue`, `validity`, `enabled`, `defaultEnabled`, `onEnabledChange`, `dailyCallsUsed`, `dailyCallsLimit`, `scopes`, `onScopeChange`, `onRotateKey` |

### Layout & Navigation (`@chenyqthu/omada-ui-kit/core`)
| Component | Purpose | Key Props / API |
|---|---|---|
| `SAppShell` | `56px` Top Bar (`controller`, `central` 网安一体 concave tabs, `cloud-portal`, `portal`, `account`) + `216px`/`52px` collapsible Sidebar with nested submenus & integrated site scope | `navGroups`, `activeKey`, `onSelect`, `edition`, `shellVariant`, `sites`, `activeSite`, `topNavItems`, `serviceTabs`, `activeServiceKey`, `onServiceChange`, `systemCategories`, `activeSystemCategory`, `sidebarScopes`, `agentId` |
| `SPageHeader` | Standard page header with optional Back, Tabs & Actions | `title`, `description`, `subtitle`, `onBack`, `tabs`, `extra` |
| `SDropdown` | Action, searchable, grouped, checkable & multi-level dropdown menu | `items`, `widthPreset`, `searchable`, `selectable`, `selectedKeys`, `header`, `footer` |
| `SPagination` | Omada pagination bar (`default`, `simple`, `minimal`) | `variant`, `total`, `current`, `pageSize`, `showSummary`, `summaryRender`, `onChange` |
| `SSteps` | Horizontal/vertical wizard steps (`130px` H / `96px` V connector) | `items`, `current`, `orientation`, `type`, `loading`, `status` |
| `SBreadcrumb` | Text, icon-only, `...` dropdown collapse (`maxItems`) & overflow tooltip | `items`, `separatorVariant`, `maxItems`, `maxItemWidth` |
| `SAnchor` | Right-rail TOC anchor (single, titled, multi-level, vertical/horizontal) | `items`, `direction`, `title` |
| `SDivider` | `1px` hairline divider (`solid`/`dashed`/`dotted`, titled, inset `24px`, vertical) | `variant`, `orientation`, `titlePlacement`, `inset`, `children` |

### Inputs & Forms (`@chenyqthu/omada-ui-kit/core`)
| Component | Purpose | Key Props / API |
|---|---|---|
| `SButton` | 8 button variants (`32px` default, `40px` large) with ref forwarding | `variant`, `size`, `icon`, `loading`, `disabled` |
| `SInput` / `SNumberInput` / `STextArea` | Filled inputs (`#F4F4F4` Light / `#272727` Dark) with `forwardRef` | `variant`, `value`, `defaultValue`, `onChange`, `placeholder`, `disabled`, `agentId`, `secret` |
| `SSearchInput` | Search box (`260px` default, clearable) with `forwardRef` | `width`, `value`, `onChange`, `allowClear`, `placeholder` |
| `SPasswordInput` | Filled password input with 4-bar strength meter, live checklist & default `secret: true` masking | `showStrength`, `showRules`, `rules`, `agentId`, `secret` |
| `SIpInput` | Segmented IPv4 / CIDR / IP:Port input with paste & octet clamping | `mode`, `value`, `onChange`, `status`, `size` |
| `SMacInput` | 6-pair hex MAC input (auto-uppercase, paste, `-` or `:`) | `separator`, `value`, `onChange`, `status`, `size` |
| `SForm` | Horizontal Omada form (`200px` label, `labelAlign="start"`, `colon={false}`) | AntD 6 `FormProps`; exposes `.useForm`, `.useWatch`, `.List` |
| `SFormItem` | Form row item with `350px` default field cap, tooltip & `(Optional)` badge | `label`, `name`, `rules`, `tooltip`, `optional`, `fieldWidth`, `hint` |
| `SFormSection` / `SFormFooter` | Collapsible form section divider & `56px` sticky Apply/Cancel action bar | `title`, `collapsible`, `onApply`, `onCancel`, `sticky`, `align` |

### Selectors, Toggles & Sliders (`@chenyqthu/omada-ui-kit/core`)
| Component | Purpose | Key Props / API |
|---|---|---|
| `SSelect` | Filled Select (8 visible items, single/multiple/`tags`, `SCustomTag`, sticky `Add New` footer, `forwardRef`) | `options`, `showSearch`, `addNewLabel`, `onAddNew`, `agentId` |
| `SCascader` | Filled multi-level hierarchical Cascader (`forwardRef`) | `options`, `multiple`, `displaySeparator` |
| `STreeSelect` | Filled 2–3 level tree selector (`treeCheckable` + popup filter bar, `forwardRef`) | `treeData`, `treeCheckable`, `popupSearch` |
| `SCheckbox` / `SCheckboxGroup` | Checkboxes with `description`, `showSelectAll` (`indeterminate`), `itemWidth`, & `variant="button"` | `variant`, `description`, `showSelectAll`, `itemWidth`, `options`, `agentId` |
| `SRadio` / `SRadioGroup` | Radio controls (`default`, linear `button`, segmented `capsule` + `pill`) | `variant`, `pill`, `direction`, `options`, `agentId` |
| `SSwitch` | Exact `36×22` medium / `28×16` small pill switch with `aria-describedby` & `forwardRef` | `label`, `description`, `layout`, `labelPlacement`, `gap`, `size`, `agentId` |
| `SSlider` | `3px` track + `18px` thumb, blur-clamped numeric `showInput`, `range`, stepped marks & gradients (`forwardRef`) | `range`, `showInput`, `unit`, `stepPreset`, `segmented`, `handleVariant`, `preset` |
| `SColorPicker` | `32px` filled color trigger (`171px` min width) + curated Omada brand/chart palette presets | `presets`, `showText`, `status`, `value`, `onChange` |

### Time, Transfer, Upload & Schedule (`@chenyqthu/omada-ui-kit/core`)
| Component | Purpose | Key Props / API |
|---|---|---|
| `SDatePicker` / `SRangePicker` | Filled DatePicker & RangePicker, plus dashboard `capsule` mode (`1D · 1W · 1M` + Custom) | `capsule`, `capsulePresets`, `presets`, `activePreset`, `onPresetChange`, `value`, `onChange`, `agentId` |
| `STimePicker` / `STimeRangePicker` | Filled 24h / 12h time selector (`350×32` / `165×32` range, `240×280` popup) | `use12Hours`, `format`, `status`, `value`, `onChange` |
| `STransfer` | Dual `240×368px` Transfer with search, pagination, icons, `<SEmpty>` & accessible `grouped` 2-level tree mode | `dataSource`, `targetKeys`, `showSearch`, `pagination`, `grouped`, `showIcon` |
| `SUpload` | Button (`Download Template`) & drag-drop `dragger` with `firmware`/`config`/`image` validation | `variant`, `preset`, `maxSizeMB`, `templateText`, `onDownloadTemplate` |
| `SSchedule` | Custom 7×24h (`Mon`–`Sun` × `00`–`23`) weekly schedule matrix with click/pointer-drag paint & erase | `value`, `onChange`, `presets`, `readOnly`, `disabled`, `showPresets`, `showSummary` |

### Data Display, Tables & Charts (`@chenyqthu/omada-ui-kit/core` & `/charts`)
| Component | Purpose | Key Props / API |
|---|---|---|
| `SCard` / `SKpiCard` | Hairline `8px` card + tabular KPI card with optional click filter | `title`, `subtitle`, `extra`, `padding` / `value`, `meta`, `accentColor`, `active` |
| `STabs` | 4-variant Omada Tabs (`line`, `capsule`, `page`, `filter`) with `useRovingFocus` & `tabpanel` ARIA | `variant`, `size`, `bordered`, `block`, `pill`, `items`, `activeKey`, `onChange`, `agentId` |
| `SHealthFilterBar` | Omada Central / Network `32px` segmented health filter pill bar (`All \| Good \| Fair \| Poor \| No Data`) with status dots & roving focus | `agentId`, `items`, `value`, `defaultValue`, `onChange`, `ariaLabel` |
| `STag` / `SCustomTag` | Semantic status pill (`20px`) & closable multi-select chip (`24px`) | `color`, `variant`, `closable` |
| `STable` | Data table with toolbar, `filters`, `columnSettings`, `densityToggle`, expandable rows & selection | `toolbar`, `columnSettings`, `densityToggle`, `expandable`, `rowSelection`, `columns`, `dataSource`, `agentId`, `agentLabel` |
| `SEditableCell` | Inline `28px` table cell editor (`text`, `number`, `select`) | `value`, `type`, `options`, `onSave`, `placeholder`, `disabled` |
| `SChart` | Modular `echarts/core` theme-synced canvas wrapper with loading skeleton & `<SEmpty>` | `option`, `height`, `loading`, `empty` |
| `SLineChart` / `SBarChart` | 5-tick default & 6-tick `%` area/line & vertical/stacked/horizontal bar presets (`containLabel: true`) | `xData` / `categories`, `series`, `percentage`, `yUnit` / `unit`, `stacked`, `layout` |
| `SDonutChart` / `SSparkChart` | Ring donut with center KPI overlay & compact 2-tick (`min`/`max`) sparkline widget | `data`, `centerValue`, `centerLabel` / `variant`, `showAxisTicks` |
| `SDescriptions` | Read-only key/value tables (`bordered`/`filled`/`borderless`, `200px` label, `mono` support) | `items`, `variant`, `layout`, `column`, `labelWidth` |
| `SCollapse` | Accordion panels (`default`/`card`/`ghost`) with right status/subtitle slot | `items`, `variant`, `accordion` |
| `STile` / `STileGroup` | Single (`radiogroup` roving focus) & multi-select option cards | `mode`, `layout`, `columns`, `options`, `value`, `onChange`, `checked`, `title` |
| `SAvatar` / `SAvatarGroup` | `20`/`32`/`48px` user avatar (image/initial/guest + status dot) & overflow stack | `size`, `name`, `guest`, `status`, `maxCount` |
| `SBadge` / `SRate` | Capsule counts (`20px`, `99+`), status dots & 5-star rating (`12`/`20`/`32px`, half-star) | `count`, `dot`, `status`, `tone` / `size`, `allowHalf`, `showCaption`, `readonly` |

### Feedback, Overlays & Loading (`@chenyqthu/omada-ui-kit/core`)
| Component / Hook | Purpose | Key Props / API |
|---|---|---|
| `SModal` / `useOmadaConfirm` | Dialog presets (`sm`: 480, `confirm`: 540, `default`: 640, `centered`: 764, `form`: 880, `xl`: 1040) | `size`, `danger`, `subtitle`, `icon`, `destroyOnHidden`, `open`, `agentId` |
| `SInfoDialog` / `SStepModal` | Status/illustration result dialog & multi-step wizard modal (`Back`/`Next`/`Finish`) | `status`, `illustration`, `animated` / `steps`, `current`, `defaultCurrent`, `onBeforeNext`, `onFinish`, `agentId` |
| `SDrawer` / `SDrawerFooter` | Slide-over drawer (`sm`: 480, `md`: 640, `lg`: 880, AntD 6 `size`) with loading skeleton | `size`, `loading`, `subtitle`, `statusSlot`, `headerTabs`, `agentId` / `onOk`, `onCancel` |
| `SAlert` / `useOmadaFeedback` | Borderless 12%-tinted banner alert & theme-aware `toast` / `notify` API | `type`, `title`, `description`, `closable`, `action` |
| `SNotification` / `useOmadaNotification` | Static preview notification banner & imperative AntD 6 `{ title, description }` notifications | `type`, `title`, `description`, `actions` |
| `SPopover` / `SPopconfirm` | Hover/click Popover & 4-combo Confirm Popover (`16px` offset) | `title`, `subtitle`, `icon`, `footer` / `description`, `okText`, `cancelText` |
| `STooltip` / `STruncatedText` | `400ms` auxiliary Tooltip & `200ms` overflow-only ellipsis text | `mouseEnterDelay`, `title`, `placement` / `text`, `lines`, `maxWidth`, `tooltip`, `forceTooltip` |
| `SProgress` | `6px` linear bars & `112px` rings (`normal`, `active`, `success`, `warning`, `exception`, `indeterminate`, `budget`) | `type`, `status`, `variant`, `used`, `total`, `unit`, `label` |
| `SLoading` / `SSkeleton` / `SMask` | `16`/`20`/`32px` Figma conic spinners, gradient skeletons & Light/Dark mask | `size`, `description`, `layout`, `tone` / `preset`, `rows`, `loading` / `open`, `blur`, `scope` |
| `SEmpty` | Dashed empty state defaulting to official Figma `no-data` Light/Dark illustration (with opt-in `animated` SVG motion) | `illustration`, `illustrationWidth`, `animated`, `title`, `description`, `icon`, `action` |

### Omada Controller v6.4 Domain Widgets (`@chenyqthu/omada-ui-kit/emulator`)
| Component / Constant | Purpose | Key Props / API |
|---|---|---|
| `SDeviceStatus` | 7-state controller device connectivity indicator | `status`, `label` |
| `SPortPanel` | Switch/Gateway RJ45/SFP/WAN/LAN port matrix (`11` speed colors, PoE/Uplink badges) | `ports`, `size`, `layout`, `selectable`, `selectedIds`, `onSelectChange`, `showLegend` |
| `SDevicePortGraphic` / `PortBadgeTile` / `PortStatusLegend` / `LagGlyph` / `SfpGlyph` | Compact (`32px`) & full (`40px`) physical switch/gateway port matrix with floating connected-device thumbnails, SFP/PoE/Uplink/LAG glyphs & 10-item legend | `ports`, `mode`, `showConnectedDevices`, `showLegend`, `selectedPort`, `onSelectPort` |
| `SHealthGauge` / `SHealthRadar` | 180° semi-circular Network Health gauge (`0..100` ticks) & 4-axis concentric radar (`Wi-Fi`, `Client`, `WAN`, `Device`) | `score`, `maxScore`, `label`, `tooltip` / `wifi`, `client`, `wan`, `device`, `wanTooltip` |
| `SHealthTrendBar` | Multi-row 24h Network Health Trend timeline (`~96` vertical status ticks per row) | `rows`, `tickLabels` |
| `SApDistributionRuler` | `-90dBm..-30dBm` rainbow RSSI distribution ruler with clustered AP bubbles & count badges | `clusters`, `minDbm`, `maxDbm`, `step` |
| `SChannelUtilization` | `2.4 GHz`, `5 GHz`, and `6 GHz` wireless channel utilization mini-bar chart | `bands` |
| `SDeviceHealthSummary` | 4-column Gateway / Switches / APs / OLTs health summary strip with `Good/Fair/Poor/No Data` breakdown & `200×4px` segmented bar | `items`, `onCategoryClick` |
| `SClientOverviewStrip` | 4-column client overview KPI strip (`Online Clients`, `Mobile`, `Others`, `Office`) with `SClientIcon` artwork | `items`, `activeKey`, `onItemClick` |
| `STopologyCanvas` | Interactive declarative YAML/JSON & hierarchical network topology canvas with WebGL2 SDF particle traffic flows, 4 palettes, MC-LAG/STP links & Generic/Omada icon modes | `root`, `graph`, `layout`, `onLayoutChange`, `searchQuery`, `healthFilter`, `networkFilter`, `ssidFilter`, `displayOptions`, `showTrafficFlow`, `defaultShowTrafficFlow`, `onShowTrafficFlowChange`, `trafficPalette`, `defaultTrafficPalette`, `onTrafficPaletteChange`, `iconMode`, `defaultIconMode`, `onIconModeChange`, `trafficTimeSec`, `selectedId`, `onOpenDeviceByName`, `onSelectNode`, `onSelectLink`, `showInspector`, `showFooterTelemetry`, `agentId`, `height` |
| `SDonutSummaryCard` | ECharts ring donut summary card with centered KPI overlay & vertical or side-by-side legend | `title`, `centerValue`, `centerLabel`, `data`, `layout`, `legendColumns`, `closable`, `onClose`, `onItemClick` |
| `SCategoryKpiCarousel` | Horizontal scrollable 10-card incident category KPI strip (`Overview`..`Security`) with `useRovingFocus` | `items`, `activeKey`, `defaultActiveKey`, `onSelect` |
| `SAclRuleBuilder` | Source → Policy Arrow (`Permit` / `Deny`) → Destination dual-card ACL rule builder with searchable object pickers | `policy`, `source`, `onSourceChange`, `destination`, `onDestinationChange`, `sourceTypeOptions`, `destinationTypeOptions`, `getItemsForType`, `onCreateGroup`, `onInspectItem` |
| `SExpandableSection` | Collapsible "Advanced Settings" disclosure section with animated chevron | `agentId`, `title`, `defaultExpanded`, `expanded`, `onExpandedChange`, `children` |
| `SSettingsPageShell` / `SSettingsSection` / `SSettingsRow` / `SSettingsInfoBanner` | Reusable Omada v6.4 configuration page container (`20px` title + `(?)` Help popover, `<STabs variant="page">`, `clearQuickDrawer`, sticky `Apply` / `Cancel` footer) | `title`, `tabs`, `activeTab`, `onTabChange`, `dirty`, `onApply`, `onCancel`, `helpTitle`, `helpDescription`, `clearQuickDrawer`, `agentId` |
| `STerminalConsole` | Split diagnostic output & interactive CLI console (`200px` `Device List` rail, monospace terminal, search highlight, command history) | `title`, `sessions`, `activeKey`, `interactive`, `onSubmitCommand`, `onClear`, `onDownload`, `emptyText` |
| `SIncidentCard` | Omada v6.4 AI Incident attribution card with root cause, recommendation, blast-radius topology chain & resolution actions | `agentId`, `incidentId`, `title`, `category`, `severity`, `status`, `defaultStatus`, `onStatusChange`, `rootCause`, `recommendation`, `occurrences`, `lastOccurred`, `affectedDevices`, `affectedClients`, `topologyChain`, `onInspectHop`, `onAction` |
| `SIntelliRecoverPanel` | Omada v6.4 IntelliRecover hero panel (`intellirecover-64` Light/Dark art), PoE auto-reboot policy & 4-stage self-healing flow | `agentId`, `title`, `description`, `enabled`, `defaultEnabled`, `onEnabledChange`, `activeStage`, `defaultStage`, `onStageChange`, `autoRebootTimeoutSec`, `poeCycleIntervalSec`, `maxRetries`, `devices`, `onTriggerRecovery` |
| `SAiRfChannelPlanCard` | Omada v6.4 AI WLAN Optimization experience delta (`Previous` → `Optimized`), 2.4/5/6 GHz filter & per-AP before/after diff | `agentId`, `title`, `previousIndex`, `optimizedIndex`, `selectedBand`, `defaultBand`, `onBandChange`, `applied`, `defaultApplied`, `onAppliedChange`, `rows`, `onApplyRecommended`, `onApplyPrevious` |
| `SOltPonOverview` | Omada v6.4 GPON/XGS-PON OLT splitter ratio tiles, ONU online rate, DDM telemetry & `-30..-5 dBm` optical attenuation ruler | `agentId`, `oltName`, `oltModel`, `productSlug`, `ports`, `selectedPortId`, `defaultSelectedPortId`, `onSelectPort`, `minRxDbm`, `maxRxDbm`, `optimalRangeDbm` |
| `SVigiConvergenceStrip` | Omada Guard VIGI IPC/NVR convergence strip with Surveillance VLAN, 802.3x Flow Control & Port Isolation toggle | `agentId`, `title`, `ipcOnline`, `ipcTotal`, `nvrOnline`, `nvrTotal`, `surveillanceVlan`, `portIsolationEnabled`, `defaultPortIsolationEnabled`, `onPortIsolationChange`, `flowControlEnabled`, `poeExtendPorts`, `devices`, `onRescanIpcs`, `onLaunchVms` |

### Deterministic Frame-Controlled Scenes (`@chenyqthu/omada-ui-kit/scenes`)
| Component / Constant | Purpose | Key Props / API |
|---|---|---|
| `SiteHealthHeroScene` | Site Health Hero Dashboard (`SHealthGauge`, 4-axis `SHealthRadar`, 24h `SHealthTrendBar`, `SChannelUtilization`, WAN chart) | `agentId`, `activeStep`, `healthScore`, `timeRange`, `telemetrySnapshot`, `focusRegion`, `withShell`, `siteName` |
| `TopologyBlastRadiusScene` | Hierarchical Campus Topology (`ER8411` → `SG6654XHP` / `DS-P7001-08` → `EAP783` / `ONU` / `VIGI`) & blast-radius isolation with live traffic flow | `agentId`, `activeStep`, `anomalyNodeId`, `selectedNodeId`, `layout`, `showTrafficFlow`, `trafficPalette`, `trafficTimeSec`, `focusRegion`, `withShell`, `siteName` |
| `DevicePortInspectorScene` | Managed Devices inventory paired with continuous `drawerProgress` (`0..1`) 2-stage switch port inspector | `agentId`, `activeStep`, `highlightedRowKey`, `selectedPort`, `drawerOpen`, `drawerStage`, `drawerProgress`, `activeDrawerTab`, `focusRegion`, `withShell`, `siteName` |
| `Wifi7MloConfigScene` | Wi-Fi 7 MLO (`802.11be`) & 6 GHz 320 MHz + WPA3-SAE/PMF configuration workspace (`EAP783`) | `agentId`, `activeStep`, `ssidName`, `bands`, `mloEnabled`, `channelWidth6g`, `hotspotPortalEnabled`, `focusRegion`, `withShell`, `siteName` |
| `AiIntelliRecoverScene` | AI Incident attribution → IntelliRecover PoE++ self-healing → RTT telemetry rebound flow | `agentId`, `activeStep`, `highlightedRowKey`, `recoveryProgress`, `telemetrySnapshot`, `focusRegion`, `withShell`, `siteName` |
| `AiRfOptimizationScene` | AI WLAN Optimization (`64% -> 94%`) paired with live `SBatchResultNotification` provisioning status | `agentId`, `activeStep`, `selectedBand`, `batchProgress`, `highlightedRowKey`, `focusRegion`, `withShell`, `siteName` |
| `OltPonManagementScene` | GPON / XGS-PON OLT optical DDM attenuation monitoring & ONU (`XN020-G3v`) fleet inventory | `agentId`, `activeStep`, `selectedPortId`, `highlightedRowKey`, `focusRegion`, `withShell`, `siteName` |
| `ZoneAclPolicyScene` | Zone-based ACL `Source -> Policy Arrow -> Destination` builder with `ER8411` / `SG6654XHP` binding | `agentId`, `activeStep`, `policy`, `ruleName`, `focusRegion`, `withShell`, `siteName` |
| `VigiOpenApiEcosystemScene` | Omada Guard VIGI surveillance convergence, scoped OpenAPI card & Surveillance VLAN batch notification | `agentId`, `activeStep`, `portIsolationEnabled`, `batchStatus`, `focusRegion`, `withShell`, `siteName` |

### Pure Validators & Helpers
- **IP / MAC**: `parseIpValue`, `validateIpv4`, `validateCidr`, `normalizeMac`, `validateMac`
- **Date / Upload / Schedule**: `createPickerDate`, `toNativeDate`, `formatOmadaDateRange`, `validateUploadFile`, `formatFileSize`, `createEmptySchedule`, `createSchedulePreset`, `normalizeScheduleValue`, `formatSlotRange`, `formatScheduleSummary`
- **Port, Agent, Topology & Asset Guards**: `resolveConnectedProductSlug`, `registerWebMcpTools`, `hasOmadaIcon`, `hasOmadaIllustration`, `hasAnimatedOmadaIllustration`, `hasOmadaProductImage`, `resolveOmadaProductSlug`, `resolveOmadaOnlineModelUrl`, `parseTopologySeed`, `normalizeTopologyGraph`, `computeTopologyLayout`, `buildLinkPath`, `buildOverlayRoute`, `nudgeOverlayPillsFromZoneHeaders`, `decomposePath`, `stripWidthForMbps`, `treeToTopologyGraph`, `TOPOLOGY_TRAFFIC_PALETTES`, `ENTERPRISE_HA_TOPOLOGY_SEED`, `ENTERPRISE_HA_TOPOLOGY_YAML`

---

## 4. Application Routes (`src/App.tsx` + `src/demos/emulator/EmulatorApp.tsx`)

| Hash Route | View | Key Interactions |
|---|---|---|
| `#/dashboard` *(default)* | `EmulatorApp` → `SiteDashboardPage` | `Overview` / `Topology` (`TopologyTabView` + `<STopologyCanvas>`) / `Wi-Fi` / `Clients` / `Traffic` tabs, `1D` / `1W` / `1M` range switcher, clickable `MainOffice_Gateway_2` & topology device nodes open `420px` `DevicePropertiesDrawer` |
| `#/devices` | `EmulatorApp` → `DeviceListPage` | `Device List` / `Device Group` / `Configuration Result` sub-tabs, live filters, `2217px` horizontally scrollable table, clicking any row opens `420px` Quick Drawer; `Manage Device` expands to `1224px` (`Ports` tab); `<||` handle reopens active drawer |
| `#/clients` | `EmulatorApp` → `ClientListPage` + `ClientPropertiesDrawer` | `Online` / `Offline` / `Blocked` / `All` tabs, `<SClientOverviewStrip>`, search + type + experience filters, row click opens `420px` `ClientPropertiesDrawer` |
| `#/map` | `EmulatorApp` → `MapPage` | `Heat Map` (CAD office floorplan SVG, `2.4/5/6 GHz`, opacity slider, `Edit`/`Simulate`) & `Device Map` (`48px` sticky header + `.omada-map-floating-card` overlay) |
| `#/insights` or `#/statistics` | `EmulatorApp` → `ApplicationAnalyticsPage` | `230×230` ECharts traffic donut, 20 interactive categories, `Categories` (`<SDonutSummaryCard>` grid) / `Apps` / `Users` tabs |
| `#/report` | `EmulatorApp` → `ReportsPage` | `Summary` / `Wired` / `Wireless` / `Client & Application` tabs, `1D` / `1W` / `1M` picker, 3-col Client & SSID donuts |
| `#/logs` or `#/log` | `EmulatorApp` → `LogsPage` | `Alerts` / `Events` / `Audit Logs` tabs, module filter, clickable inline client & device links opening drawers |
| `#/incidents` or `#/abnormal` | `EmulatorApp` → `IncidentsPage` + `IncidentDetailDrawer` | `Incident Analysis` / `Notification` / `Settings` tabs, `<SCategoryKpiCarousel>`, row click opens `800px` `IncidentDetailDrawer` |
| `#/intelli-recover` or `#/intellirecover` | `EmulatorApp` → `IntelliRecoverPage` | `intellirecover-2` hero banner + policy editor modal, `Devices` / `Clients` filter, monitored PoE table |
| `#/site-settings`, `#/setting/site`, `#/network-config` | `EmulatorApp` → `SiteSettingsPage` | 5 horizontal configuration sections, Inform URL copy, collapsible Time/Location blocks, dirty-state Apply/Cancel |
| `#/internet` or `#/setting/internet` | `EmulatorApp` → `InternetPage` | `Mode Config` (`ER7412-M2 v1.0`), 13-row `Port Config` table, `Load Balancing`, `Link Backup` |
| `#/lan` or `#/setting/network-settings/lan` | `EmulatorApp` → `LanPage` | `VLAN` (7 VLAN master list, interactive VLAN Topology SVG, `Ports` view), `Multicast Snooping`, `Isolation Settings`, `LAN DNS` |
| `#/wlan` or `#/setting/wireless` | `EmulatorApp` → `WlanPage` | `SSID`, `WLAN Optimization`, `Optimization History` |
| `#/acl` or `#/setting/acl` | `EmulatorApp` → `AclPage` | `Gateway ACL` / `Switch ACL` / `EAP ACL` tabs, `<SAclRuleBuilder>`, drag-and-drop & keyboard row reordering |
| `#/switch-ports`, `#/setting/deviceConfigSwitchPort`, `#/device-config` | `EmulatorApp` → `SwitchPortsConfigPage` | `Port Settings` (`Overview`/`PoE`/`Counters` & link-status segmented filters) & `Port Profile` |
| `#/dns` or `#/setting/dns` | `EmulatorApp` → `DnsConfigPage` | `Dynamic DNS`, `DNS Proxy`, `DNS Cache` |
| `#/ssh`, `#/schedule`, `#/routing`, `#/nat`, … *(41 submodules)* | `EmulatorApp` → `ConfigSubmodulePage` | Schema-driven `Network Config` & `Device Config` workspaces |
| `#/hotspot*` | `HotspotPortalApp` | Standalone `56px` Hotspot Management Portal |
| `#/network-tools` or `#/networkAnalyze` | `EmulatorApp` → `NetworkToolsPage` | `Network Check` (`Ping`/`Traceroute`/`DNS Lookup` + `<STerminalConsole>`), `Packet Capture`, `Terminal`, `Cable Test`, `Interference Detection`, `Remote Access (BETA)` |
| `#/maintenance` or `#/setting/maintenance` | `EmulatorApp` → `MaintenancePage` | `Site Restore` & `Site Backup` |
| `#/showcase` | `ShowcaseApp` | Full Component, Block, Template, Agent Skill & Asset Library |

---

## 5. Dual Agent-UI Design Paradigm & PRD Verification Rules

1. **Pillar 1 — Build Better**: Follow `COMPONENT_CONTRACT.md` and `skills/omada-ui-kit/SKILL.md` (load progressive-disclosure `references/docs/*.md` slices, compose high-level `S*` Blocks & templates, use AntD v6 `classNames`/`styles`, `variant="filled"`, `<SButton variant="primary">`, `var(--omada-*)` tokens, and `padding: '20px 44px 24px 24px'` inside `<SEmulatorShell>`).
2. **Pillar 2 — Read & Operate Better**: Wrap pages and templates in `<OmadaAgentProvider exposeWindowBridge>` (exposing `window.__OMADA_AGENT__` + standard WebMCP `snapshot`/`query`/`act` tools), bind interactive controls/tables/drawers/modals via `agentId`, keep credentials masked as `[REDACTED]`, and register 2–3 page domain actions via `useOmadaAgentAction`.
3. **Closed-Loop Gates**: Run `node skills/omada-ui-kit/scripts/verify-demo.mjs --render <demo>` (Headless Chrome + `axe-core` WCAG 2.1 A/AA + `<||` geometry check) plus `pnpm typecheck && pnpm test && pnpm test:agent-eval && pnpm test:agent-bench` to guarantee zero drift or regressions.
