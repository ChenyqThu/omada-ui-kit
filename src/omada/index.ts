// Theme & Providers
export {
  OmadaProvider,
  useOmadaTheme,
  type OmadaMotionMode,
  type OmadaProviderProps,
} from './theme/OmadaProvider';
export {
  buildOmadaAntdTheme,
  type BuildOmadaAntdThemeOptions,
} from './theme/antdTheme';
export {
  OMADA_AGENT_TOOLS,
  OMADA_SECRET_MASK,
  OmadaAgentProvider,
  registerWebMcpTools,
  useOmadaAgent,
  useOmadaAgentAction,
  useOmadaAgentControl,
  type OmadaAgentActAsyncFn,
  type OmadaAgentActFn,
  type OmadaAgentActPayload,
  type OmadaAgentActResult,
  type OmadaAgentActionRegistration,
  type OmadaAgentActionSnapshot,
  type OmadaAgentAllow,
  type OmadaAgentBatchPayload,
  type OmadaAgentBatchResult,
  type OmadaAgentBatchStep,
  type OmadaAgentControlKind,
  type OmadaAgentControlRegistration,
  type OmadaAgentControlSnapshot,
  type OmadaAgentOptionMeta,
  type OmadaAgentPermissionPolicy,
  type OmadaAgentProviderProps,
  type OmadaAgentQuery,
  type OmadaAgentQueryFilter,
  type OmadaAgentRuntime,
  type OmadaAgentSnapshot,
  type OmadaModelContextLike,
  type OmadaWebMcpOptions,
  type OmadaWebMcpToolAnnotations,
  type OmadaWebMcpToolDefinition,
  type OmadaWebMcpToolResult,
  type OmadaWebMcpToolSchema,
} from './agent';
export {
  useControllableState,
  useDragSelect,
  useRovingFocus,
  useSelection,
  type DragSelectItem,
  type DragSelectItemProps,
  type DragSelectStrategy,
  type RovingFocusActivationMode,
  type RovingFocusItem,
  type RovingFocusOrientation,
  type RovingItemProps,
  type SelectionItem,
  type SelectionMode,
  type SetControllableState,
  type ToggleSelectionOptions,
  type UseControllableStateOptions,
  type UseDragSelectOptions,
  type UseDragSelectReturn,
  type UseRovingFocusOptions,
  type UseRovingFocusReturn,
  type UseSelectionOptions,
  type UseSelectionReturn,
} from './behaviors';
export {
  omadaChartPalette,
  omadaFontFamily,
  omadaLayout,
  omadaPortColors,
  omadaPortLabels,
  omadaRadius,
  omadaSemanticTokens,
  omadaSpacing,
  omadaTypography,
  omadaZIndex,
  type PortSpeedKey,
  type ResolvedTheme,
  type SemanticTokenSet,
  type ThemeMode,
} from './theme/tokens';

// Icons, Official Figma Asset Library & Brand
export {
  CentralServiceSvg,
  GuardServiceSvg,
  NetworkServiceSvg,
  OmadaLogo,
  OmadaProLogo,
  SDeviceIcon,
  type OmadaDeviceType,
  type OmadaLogoProps,
  type OmadaServiceSvgProps,
  type SDeviceIconProps,
} from './icons/OmadaLogo';
export { SIcon, hasOmadaIcon, type SIconProps } from './assets/SIcon';
export {
  OMADA_ANIMATED_ILLUSTRATIONS,
  SIllustration,
  hasAnimatedOmadaIllustration,
  hasOmadaIllustration,
  type OmadaAnimatedIllustrationName,
  type SIllustrationProps,
} from './assets/SIllustration';
export { SClientIcon, type SClientIconProps } from './assets/SClientIcon';
export {
  SProductImage,
  hasOmadaProductImage,
  type SProductImageProps,
} from './assets/SProductImage';
export { SBrandAsset, type SBrandAssetProps } from './assets/SBrandAsset';
export {
  GENERIC_TOPOLOGY_ICON_NAMES,
  OMADA_ASSET_CDN_BASE,
  OMADA_GENERIC_TOPOLOGY_ICONS,
  getGenericTopologyIconMeta,
  getGenericTopologyIconSvg,
  getGenericTopologyIconUrl,
  resolveOmadaOnlineModelUrl,
  resolveOmadaProductSlug,
  type GenericTopologyIconMeta,
  type GenericTopologyIconName,
} from './assets/deviceModelMap';
export {
  OMADA_ICON_CATEGORIES,
  OMADA_ICONS,
  type OmadaIconMeta,
  type OmadaIconName,
} from './assets/iconsManifest';
export {
  OMADA_BRAND_ASSETS,
  OMADA_CLIENTS,
  OMADA_ILLUSTRATIONS,
  OMADA_PRODUCTS,
  type OmadaAssetMeta,
  type OmadaBrandAssetName,
  type OmadaClientIconName,
  type OmadaIllustrationName,
  type OmadaProductName,
} from './assets/assetsManifest';

// Layout Shell
export {
  CENTRAL_GUARD_NAV_GROUPS,
  CENTRAL_NAV_GROUPS,
  CENTRAL_NETWORK_GLOBAL_NAV_GROUPS,
  DEFAULT_CENTRAL_SERVICE_TABS,
  DEFAULT_CLOUD_SYSTEM_CATEGORIES,
  SAppShell,
  type SAppShellEdition,
  type SAppShellProps,
  type SAppShellServiceItem,
  type SAppShellTopNavItem,
  type SAppShellVariant,
  type SCloudSystemCategoryItem,
  type SNavGroup,
  type SNavItem,
  type SSiteOption,
} from './layout/SAppShell';
export { SPageHeader, type SPageHeaderProps } from './layout/SPageHeader';

// Omada Components
export { SButton, type SButtonProps, type SButtonVariant } from './components/SButton';
export {
  DEFAULT_PASSWORD_RULES,
  SInput,
  SNumberInput,
  SPasswordInput,
  SSearchInput,
  STextArea,
  type PasswordRuleConfig,
  type SInputProps,
  type SNumberInputProps,
  type SPasswordInputProps,
  type SSearchInputProps,
  type STextAreaProps,
} from './components/SInput';
export {
  SIpInput,
  parseIpValue,
  validateCidr,
  validateIpv4,
  type ParsedIpValue,
  type SIpInputMode,
  type SIpInputProps,
} from './components/SIpInput';
export {
  SMacInput,
  normalizeMac,
  validateMac,
  type MacSeparator,
  type SMacInputProps,
} from './components/SMacInput';
export {
  SForm,
  SFormFooter,
  SFormItem,
  SFormSection,
  type SFormFooterProps,
  type SFormItemProps,
  type SFormProps,
  type SFormSectionProps,
} from './components/SForm';
export {
  SCard,
  SKpiCard,
  type SCardProps,
  type SKpiCardProps,
} from './components/SCard';
export {
  STabs,
  type STabItem,
  type STabsPageSize,
  type STabsProps,
  type STabsVariant,
} from './components/STabs';
export {
  SHealthFilterBar,
  type SHealthFilterBarProps,
  type SHealthFilterItem,
  type SHealthFilterTone,
} from './components/SHealthFilterBar';
export {
  SCustomTag,
  STag,
  type SCustomTagProps,
  type STagColor,
  type STagProps,
} from './components/STag';
export {
  SDeviceStatus,
  type DeviceStatusType,
  type SDeviceStatusProps,
} from './components/SDeviceStatus';
export {
  SEditableCell,
  STable,
  type SEditableCellOption,
  type SEditableCellProps,
  type STableColumnSettingItem,
  type STableDensity,
  type STableProps,
  type STableToolbarProps,
} from './components/STable';
export {
  SModal,
  useOmadaConfirm,
  type OmadaConfirmOptions,
  type SModalProps,
  type SModalSize,
} from './components/SModal';
export {
  SDrawer,
  type SDrawerProps,
  type SDrawerSize,
} from './components/SDrawer';
export {
  SAlert,
  useOmadaFeedback,
  type SAlertProps,
  type SAlertType,
} from './components/SAlert';
export {
  SPortPanel,
  type PortBadgeType,
  type SPortItem,
  type SPortPanelProps,
} from './components/SPortPanel';
export { SChart, type SChartProps } from './components/SChart';
export { SEmpty, type SEmptyProps } from './components/SEmpty';

// Phase 1 Component Modules
export * from './modules/nav-shell';
export * from './modules/select-inputs';
export * from './modules/time-schedule';
export * from './modules/data-charts';
export * from './modules/feedback-overlays';

// Omada Controller v6.4 Emulator Components, Blocks & Deterministic Reel Scenes
export * from './modules/emulator-v6';
export * from './modules/blocks';
export * from './scenes';

// Re-export standard AntD 6 primitives so PRD demos import everything from `@/omada`
export {
  Avatar,
  Badge,
  Breadcrumb,
  Cascader,
  Checkbox,
  Col,
  Collapse,
  DatePicker,
  Descriptions,
  Divider,
  Dropdown,
  Pagination,
  Popover,
  Progress,
  Radio,
  Row,
  Select,
  Slider,
  Space,
  Spin,
  Steps,
  Switch,
  TimePicker,
  Tooltip,
  Transfer,
  TreeSelect,
  Upload,
} from 'antd';
export type { ColumnsType, TableProps } from 'antd/es/table';
export type { MenuProps } from 'antd';
