import React, { useEffect, useMemo, useState } from 'react';
import { Dropdown, Popover, Tooltip, type MenuProps } from 'antd';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Download,
  Globe,
  LogOut,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Star,
} from 'lucide-react';
import { useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import type { OmadaIconName } from '../assets/iconsManifest';
import { useControllableState } from '../behaviors';
import {
  CentralServiceSvg,
  GuardServiceSvg,
  NetworkServiceSvg,
  OmadaLogo,
  OmadaProLogo,
  type OmadaServiceSvgProps,
} from '../icons/OmadaLogo';
import { useOmadaTheme } from '../theme/OmadaProvider';
import { omadaLayout, type ThemeMode } from '../theme/tokens';

export {
  CentralServiceSvg,
  GuardServiceSvg,
  NetworkServiceSvg,
  OmadaProLogo,
  type OmadaServiceSvgProps,
};

export type SAppShellEdition = 'standard' | 'pro' | 'msp';
export type SAppShellVariant =
  | 'controller'
  | 'central'
  | 'portal'
  | 'cloud-portal'
  | 'account';

export interface SNavItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  /** Optional nested submenu items rendered as an indented collapsible Level-2 list. */
  children?: SNavItem[];
  disabled?: boolean;
}

export interface SNavGroup {
  key: string;
  label?: string;
  items: SNavItem[];
}

export interface SSiteOption {
  key: string;
  label: string;
  subtitle?: string;
  /** Optional status/tier tag displayed alongside the site or organization label (e.g. `Cluster`, `MSP`). */
  tag?: string;
  /** Optional service family icon shown in Central's organization switcher dropdown. */
  serviceType?: 'central' | 'network' | 'guard';
  /** Marks favorite organizations in the switcher dropdown. */
  favorite?: boolean;
}

export interface SAppShellTopNavItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SAppShellServiceItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  /** Optional unread alert badge shown on top-right of the 48x48 service tab. */
  alertCount?: number;
}

export interface SCloudSystemCategoryItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

export interface SAppShellProps {
  /** Optional deterministic Agent Bridge control ID. */
  agentId?: string;
  /** Sidebar navigation sections and items (see `CENTRAL_NAV_GROUPS`, `CENTRAL_NETWORK_GLOBAL_NAV_GROUPS`, `CENTRAL_GUARD_NAV_GROUPS`). */
  navGroups: SNavGroup[];
  activeKey: string;
  onSelect: (key: string) => void;
  sites?: SSiteOption[];
  activeSite?: string;
  /** Initial active site key in uncontrolled mode. */
  defaultSite?: string;
  onSiteChange?: (siteKey: string) => void;
  userName?: string;
  userEmail?: string;
  /** Unread notification badge count displayed in Top Bar (defaults to `3`; set `0` to hide). */
  notificationCount?: number;
  onNotificationClick?: () => void;
  onSearchClick?: () => void;
  onSignOut?: () => void;
  topBarExtra?: React.ReactNode;
  /** Top Bar branding & tier presentation (`standard`, `pro` using `<OmadaProLogo />`, or `msp`). */
  edition?: SAppShellEdition;
  /** Shell presentation variant (`controller`, `central`, `portal`, `cloud-portal`, or `account`). */
  shellVariant?: SAppShellVariant;
  /** Context title shown next to the logo when `shellVariant="account"`. */
  accountTitle?: React.ReactNode;
  /** Horizontal top-bar navigation tabs used when `shellVariant="portal"`. */
  topNavItems?: SAppShellTopNavItem[];
  activeTopNavKey?: string;
  /** Initial portal top-bar navigation key in uncontrolled mode. */
  defaultTopNavKey?: string;
  onTopNavSelect?: (key: string) => void;
  /** Service switcher tabs used when `shellVariant="central"` (defaults to `DEFAULT_CENTRAL_SERVICE_TABS`). */
  serviceTabs?: SAppShellServiceItem[];
  activeServiceKey?: string;
  /** Initial Central service tab key in uncontrolled mode. */
  defaultServiceKey?: string;
  onServiceChange?: (key: string) => void;
  /** System category switcher options used when `shellVariant="cloud-portal"` (defaults to `DEFAULT_CLOUD_SYSTEM_CATEGORIES`). */
  systemCategories?: SCloudSystemCategoryItem[];
  activeSystemCategory?: string;
  /** Initial Cloud Portal system category key in uncontrolled mode. */
  defaultSystemCategory?: string;
  onSystemCategoryChange?: (categoryKey: string) => void;
  /** Callback for `+ Add New System` footer action in the Cloud Portal system dropdown. */
  onAddSystemClick?: () => void;
  /** Shows `Design Hub BETA` entry in the Cloud Portal header (default `true` for `cloud-portal`). */
  showDesignHub?: boolean;
  onDesignHubClick?: () => void;
  /** Optional global quick-add action button (`+`) rendered in Top Bar when provided. */
  onGlobalAddClick?: () => void;
  /** Optional refresh utility button rendered in Top Bar when provided. */
  onRefresh?: () => void;
  /** Optional desktop app download utility button rendered in Top Bar when provided. */
  onDownloadAppClick?: () => void;
  /** Optional overflow more (`⋮`) action button rendered in Top Bar when provided. */
  onMoreClick?: () => void;
  /** Footer link in Central's Organization switcher dropdown. */
  onManageOrganizations?: () => void;
  /** Integrated Global/Site selector options rendered inside the Left Sidebar (used in Central Network mode). */
  sidebarScopes?: SSiteOption[];
  activeSidebarScope?: string;
  /** Initial sidebar scope key in uncontrolled mode. */
  defaultSidebarScope?: string;
  onSidebarScopeChange?: (scopeKey: string) => void;
  /** Places sidebar collapse toggle at `'top'` (Central default) or `'bottom'` (Controller default). */
  sidebarCollapsePlacement?: 'top' | 'bottom';
  /** Optional organization tags displayed in the Top Bar (e.g. `['Cluster', 'MSP']`). */
  orgTags?: string[];
  /** Controlled sidebar collapsed state. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Whether to display the left sidebar (defaults to `false` for `cloud-portal`, `true` otherwise). */
  showSidebar?: boolean;
  /** Bounded container mode (`h-[540px]`) for embedded previews and showcase demos. */
  embedded?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Default Omada Central service tabs (`Central`, `Network`, `Guard`) with `20px` bottom-concave glyphs.
 */
export const DEFAULT_CENTRAL_SERVICE_TABS: SAppShellServiceItem[] = [
  { key: 'central', label: 'Central', icon: <CentralServiceSvg size={20} /> },
  { key: 'network', label: 'Network', icon: <NetworkServiceSvg size={20} /> },
  { key: 'guard', label: 'Guard', icon: <GuardServiceSvg size={20} /> },
];

const CbcSystemSvg: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M9.5 5C11.7 5.08 13.6 6.4 14.5 8.3C17 8.4 19 10.3 19 12.6C19 14.7 17.4 16.4 15.4 16.8H5.4C3.6 16.7 2.2 15.3 2.2 13.5C2.2 11.6 3.7 10.1 5.6 10.1C6 7.2 7.8 5 9.5 5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

const CacSystemSvg: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="5" width="16" height="5.5" stroke="currentColor" strokeWidth="1.3" />
    <rect x="4" y="13.5" width="16" height="5.5" stroke="currentColor" strokeWidth="1.3" />
    <path d="M6.5 10.5V13.5M17.5 10.5V13.5" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

const AioSystemSvg: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M6.4 7.1H17.6C17.9 7.1 18.1 7.3 18.2 7.5L19.8 10.9H4.2L5.8 7.5C5.9 7.3 6.1 7.1 6.4 7.1Z"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <rect x="4" y="10.9" width="16" height="5.4" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/**
 * Default Omada Cloud Portal system categories (`CBC`, `CAC`, `AIO`) for `shellVariant="cloud-portal"`.
 */
export const DEFAULT_CLOUD_SYSTEM_CATEGORIES: SCloudSystemCategoryItem[] = [
  { key: 'cbc', label: 'Cloud Based Systems', icon: <CbcSystemSvg /> },
  { key: 'cac', label: 'Cloud Assisted Controllers', icon: <CacSystemSvg /> },
  { key: 'aio', label: 'All-in-One Controllers', icon: <AioSystemSvg /> },
];

/**
 * Default Central Home sidebar navigation groups (`Dashboard`, `Devices`, `Licenses`, `Logs`, `Accounts`, `Settings`).
 */
export const CENTRAL_NAV_GROUPS: SNavGroup[] = [
  {
    key: 'central-main',
    items: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        icon: <SIcon name="sidebar-icon-icon-dashboard-off" size={18} />,
      },
      {
        key: 'devices',
        label: 'Devices',
        icon: <SIcon name="sidebar-icon-icon-device-off" size={18} />,
      },
      {
        key: 'licenses',
        label: 'Licenses',
        icon: <SIcon name="sidebar-icon-icon-license-off" size={18} />,
      },
      {
        key: 'logs',
        label: 'Logs',
        icon: <SIcon name="sidebar-icon-icon-log-off" size={18} />,
      },
      {
        key: 'accounts',
        label: 'Accounts',
        icon: <SIcon name="sidebar-icon-icon-account-off" size={18} />,
      },
      {
        key: 'settings',
        label: 'Settings',
        icon: <SIcon name="sidebar-icon-icon-settings-off" size={18} />,
        children: [
          { key: 'org-info', label: 'Organization Info' },
          { key: 'sso', label: 'SSO & Security' },
        ],
      },
    ],
  },
];

/**
 * Default Central -> Network Global View sidebar navigation groups.
 */
export const CENTRAL_NETWORK_GLOBAL_NAV_GROUPS: SNavGroup[] = [
  {
    key: 'central-network-global',
    items: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        icon: <SIcon name="sidebar-icon-icon-dashboard-off" size={18} />,
      },
      {
        key: 'site-template',
        label: 'Site Template',
        icon: <SIcon name="sidebar-icon-icon-site-template-off" size={18} />,
      },
      {
        key: 'devices',
        label: 'Devices',
        icon: <SIcon name="sidebar-icon-icon-device-off" size={18} />,
      },
      {
        key: 'logs',
        label: 'Logs',
        icon: <SIcon name="sidebar-icon-icon-log-off" size={18} />,
      },
      {
        key: 'firmware',
        label: 'Firmware',
        icon: <SIcon name="sidebar-icon-icon-firmware-off" size={18} />,
      },
      {
        key: 'security',
        label: 'Security',
        icon: <SIcon name="sidebar-icon-icon-security-off" size={18} />,
      },
      {
        key: 'settings',
        label: 'Settings',
        icon: <SIcon name="sidebar-icon-icon-settings-off" size={18} />,
      },
    ],
  },
];

/**
 * Default Central -> Guard surveillance sidebar navigation groups.
 */
export const CENTRAL_GUARD_NAV_GROUPS: SNavGroup[] = [
  {
    key: 'central-guard',
    items: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        icon: <SIcon name="sidebar-icon-icon-dashboard-off" size={18} />,
      },
      {
        key: 'videos',
        label: 'Videos',
        icon: <SIcon name="sidebar-icon-icon-video-off" size={18} />,
      },
      {
        key: 'devices',
        label: 'Devices',
        icon: <SIcon name="sidebar-icon-icon-device-off" size={18} />,
      },
      {
        key: 'events',
        label: 'Events',
        icon: <SIcon name="sidebar-icon-icon-events-guard-off" size={18} />,
      },
      {
        key: 'smart-search',
        label: 'Smart Search',
        icon: <SIcon name="sidebar-icon-icon-smart-off" size={18} />,
      },
      {
        key: 'rules',
        label: 'Rules',
        icon: <SIcon name="sidebar-icon-icon-rules-off" size={18} />,
      },
      {
        key: 'application',
        label: 'Application',
        icon: <SIcon name="sidebar-icon-icon-insight-off" size={18} />,
        children: [
          { key: 'people-counting', label: 'People Counting' },
          { key: 'vehicle-access', label: 'Vehicle Access' },
        ],
      },
      {
        key: 'admin',
        label: 'Admin',
        icon: <SIcon name="sidebar-icon-icon-account-off" size={18} />,
        children: [
          { key: 'guard-users', label: 'Users & Roles' },
          { key: 'guard-storage', label: 'Storage Policy' },
        ],
      },
    ],
  },
];

const DEFAULT_SITES: SSiteOption[] = [
  {
    key: 'hq',
    label: 'Headquarters Building',
    subtitle: '48 Devices · 412 Clients',
    serviceType: 'central',
  },
  {
    key: 'west',
    label: 'Branch Office - West',
    subtitle: '19 Devices · 128 Clients',
    serviceType: 'network',
  },
  {
    key: 'global',
    label: 'Global View',
    subtitle: 'All Sites (2)',
    serviceType: 'network',
  },
];

const DEFAULT_PORTAL_NAV: SAppShellTopNavItem[] = [
  { key: 'cloud', label: 'Cloud-Based System' },
  { key: 'on-prem', label: 'On-premises Systems' },
  { key: 'account', label: 'Account Manager' },
  { key: 'sd-wan', label: 'SD WAN' },
];

const THEME_LABELS: Record<ThemeMode, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

const THEME_MENU_ICONS: Record<ThemeMode, OmadaIconName> = {
  light: 'topbar-property-1-light',
  dark: 'topbar-property-1-dark',
  system: 'topbar-property-1-follow-system',
};

function hasActiveDescendant(item: SNavItem, activeKey: string): boolean {
  if (!item.children?.length) return false;
  return item.children.some(
    (child) => child.key === activeKey || hasActiveDescendant(child, activeKey),
  );
}

function collectAncestorKeys(groups: SNavGroup[], activeKey: string): string[] {
  const keys: string[] = [];
  const visit = (item: SNavItem) => {
    if (item.children?.length && hasActiveDescendant(item, activeKey)) {
      keys.push(item.key);
      item.children.forEach(visit);
    }
  };
  groups.forEach((group) => group.items.forEach(visit));
  return keys;
}

function findEnabledNavItem(groups: SNavGroup[], targetKey: string): SNavItem | undefined {
  const stack: SNavItem[] = [];
  for (const group of groups) {
    stack.push(...group.items);
  }
  while (stack.length > 0) {
    const cur = stack.shift()!;
    if (cur.children?.length) {
      if (!cur.disabled) {
        stack.push(...cur.children);
      }
      continue;
    }
    if (cur.key === targetKey) {
      return cur.disabled ? undefined : cur;
    }
  }
  return undefined;
}

function renderNavBadge(badge: string | number) {
  const isBeta = typeof badge === 'string' && badge.toUpperCase() === 'BETA';
  if (isBeta) {
    return (
      <span className="rounded-[3px] bg-[var(--omada-color-warning-bg)] px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide text-[var(--omada-color-warning)]">
        {badge}
      </span>
    );
  }
  return (
    <span className="rounded bg-[var(--omada-brand-bg-subtle)] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-[var(--omada-brand-text)]">
      {badge}
    </span>
  );
}

function renderBrandLogo(edition: SAppShellEdition) {
  if (edition === 'pro') {
    return (
      <span className="inline-flex items-center text-[var(--omada-topbar-text)]" data-edition="pro">
        <OmadaProLogo height={34} />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 text-[var(--omada-topbar-text)]" data-edition={edition}>
      <OmadaLogo height={30} />
      {edition === 'msp' && (
        <span className="inline-flex h-4 items-center rounded-[3px] border border-[var(--omada-topbar-tab-hover)] bg-[var(--omada-topbar-pill-bg)] px-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--omada-topbar-text)]">
          MSP
        </span>
      )}
    </span>
  );
}

function renderServiceGlyph(serviceType?: 'central' | 'network' | 'guard') {
  if (serviceType === 'guard') return <GuardServiceSvg size={15} />;
  if (serviceType === 'network') return <NetworkServiceSvg size={15} />;
  return <CentralServiceSvg size={15} />;
}

interface SidebarNavItemProps {
  item: SNavItem;
  depth?: number;
  collapsed: boolean;
  activeKey: string;
  expandedKeys: Set<string>;
  onToggleExpand: (key: string) => void;
  onSelect: (key: string) => void;
}

const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  item,
  depth = 0,
  collapsed,
  activeKey,
  expandedKeys,
  onToggleExpand,
  onSelect,
}) => {
  const hasChildren = Boolean(item.children?.length);
  const isExpanded = expandedKeys.has(item.key);
  const isSelfActive = item.key === activeKey;
  const isAncestorActive = hasActiveDescendant(item, activeKey);

  const paddingClass = collapsed
    ? 'justify-center px-0'
    : depth === 0
      ? 'pl-4 pr-3'
      : depth === 1
        ? 'pl-9 pr-3'
        : 'pl-12 pr-3';

  const stateClass = isSelfActive
    ? 'bg-[var(--omada-bg-sidebar-active)] font-semibold text-[var(--omada-brand-text)] shadow-2xs'
    : isAncestorActive
      ? 'font-semibold text-[var(--omada-text-primary)] hover:bg-[var(--omada-bg-field-hover)]'
      : 'font-medium text-[var(--omada-text-secondary)] hover:bg-[var(--omada-bg-field-hover)] hover:text-[var(--omada-text-primary)]';

  const handleClick = () => {
    if (item.disabled) return;
    if (hasChildren) {
      onToggleExpand(item.key);
      return;
    }
    onSelect(item.key);
  };

  const button = (
    <button
      type="button"
      disabled={item.disabled}
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-current={isSelfActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      onClick={handleClick}
      className={`flex min-h-[36px] w-full cursor-pointer items-center gap-2 rounded py-2 text-left text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${paddingClass} ${stateClass}`}
    >
      {item.icon && (
        <span className="inline-flex shrink-0 items-center justify-center leading-none">
          {item.icon}
        </span>
      )}
      {!collapsed && (
        <>
          <span className="flex-1 truncate leading-[20px]">{item.label}</span>
          {item.badge !== undefined && renderNavBadge(item.badge)}
          {hasChildren && (
            <span className="inline-flex shrink-0 items-center justify-center leading-none text-[var(--omada-text-tertiary)]">
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </span>
          )}
        </>
      )}
    </button>
  );

  if (collapsed) {
    if (hasChildren && item.children) {
      return (
        <Popover
          placement="rightTop"
          trigger={['hover', 'click']}
          classNames={{ root: 'omada-sidebar-popover' }}
          styles={{ container: { padding: 12, borderRadius: 10, width: 224 } }}
          content={
            <div className="flex flex-col gap-1">
              <div className="px-2 pb-1 text-xs font-semibold text-[var(--omada-text-tertiary)]">
                {item.label}
              </div>
              {item.children.map((child) => {
                const childActive = child.key === activeKey;
                return (
                  <button
                    key={child.key}
                    type="button"
                    disabled={child.disabled}
                    onClick={() => !child.disabled && onSelect(child.key)}
                    className={`flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 text-left text-[13px] transition-colors ${
                      childActive
                        ? 'bg-[var(--omada-brand-bg-subtlest)] font-semibold text-[var(--omada-brand-text)]'
                        : 'text-[var(--omada-text-primary)] hover:bg-[var(--omada-bg-field-hover)]'
                    }`}
                  >
                    <span className="truncate">{child.label}</span>
                    {child.badge !== undefined && renderNavBadge(child.badge)}
                  </button>
                );
              })}
            </div>
          }
        >
          {button}
        </Popover>
      );
    }

    return (
      <Tooltip title={item.label} placement="right">
        {button}
      </Tooltip>
    );
  }

  return (
    <div>
      {button}
      {hasChildren && isExpanded && item.children && (
        <div className="mt-0.5 flex flex-col gap-0.5">
          {item.children.map((child) => (
            <SidebarNavItem
              key={child.key}
              item={child}
              depth={depth + 1}
              collapsed={collapsed}
              activeKey={activeKey}
              expandedKeys={expandedKeys}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Omada layout shell supporting:
 * - `controller`: classic 56px Top Bar + site selector + 216px/52px collapsible Sidebar
 * - `central`: Omada CBC (网安一体) Top Bar with Organization switcher, 48x48 concave multi-service
 *   icon tabs (`Central` / `Network` / `Guard`), centered brand mark, top sidebar collapse toggle,
 *   and optional integrated sidebar site selector
 * - `cloud-portal`: Omada Cloud Portal (`#/orgManager`) Top Bar with System Category selector
 *   (`CBC` / `CAC` / `AIO`), centered brand mark, `Design Hub BETA`, and full-width workspace
 * - `portal` / `account`: horizontal Portal navigation and Account management variants
 */
export const SAppShell: React.FC<SAppShellProps> = ({
  agentId,
  navGroups,
  activeKey,
  onSelect,
  sites = DEFAULT_SITES,
  activeSite,
  defaultSite,
  onSiteChange,
  userName = 'Phoenix',
  userEmail,
  notificationCount = 3,
  onNotificationClick,
  onSearchClick,
  onSignOut,
  topBarExtra,
  edition = 'standard',
  shellVariant = 'controller',
  accountTitle = 'Account',
  topNavItems = DEFAULT_PORTAL_NAV,
  activeTopNavKey,
  defaultTopNavKey,
  onTopNavSelect,
  serviceTabs = DEFAULT_CENTRAL_SERVICE_TABS,
  activeServiceKey,
  defaultServiceKey,
  onServiceChange,
  systemCategories = DEFAULT_CLOUD_SYSTEM_CATEGORIES,
  activeSystemCategory,
  defaultSystemCategory,
  onSystemCategoryChange,
  onAddSystemClick,
  showDesignHub,
  onDesignHubClick,
  onGlobalAddClick,
  onRefresh,
  onDownloadAppClick,
  onMoreClick,
  onManageOrganizations,
  sidebarScopes,
  activeSidebarScope,
  defaultSidebarScope,
  onSidebarScopeChange,
  sidebarCollapsePlacement,
  orgTags,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  showSidebar,
  embedded = false,
  className = '',
  children,
}) => {
  const [collapsed, setCollapsed] = useControllableState<boolean>({
    value: controlledCollapsed,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });

  const [currentSiteKey, setCurrentSiteKey] = useControllableState<string>({
    value: activeSite,
    defaultValue: defaultSite ?? sites[0]?.key ?? DEFAULT_SITES[0].key,
    onChange: onSiteChange,
  });

  const [currentTopNavKey, setCurrentTopNavKey] = useControllableState<string>({
    value: activeTopNavKey,
    defaultValue: defaultTopNavKey ?? topNavItems[0]?.key ?? '',
    onChange: onTopNavSelect,
  });

  const [currentServiceKey, setCurrentServiceKey] = useControllableState<string>({
    value: activeServiceKey,
    defaultValue: defaultServiceKey ?? serviceTabs[0]?.key ?? '',
    onChange: onServiceChange,
  });

  const [currentSystemCategory, setCurrentSystemCategory] = useControllableState<string>({
    value: activeSystemCategory,
    defaultValue: defaultSystemCategory ?? systemCategories[0]?.key ?? '',
    onChange: onSystemCategoryChange,
  });

  const [currentSidebarScope, setCurrentSidebarScope] = useControllableState<string>({
    value: activeSidebarScope,
    defaultValue: defaultSidebarScope ?? sidebarScopes?.[0]?.key ?? '',
    onChange: onSidebarScopeChange,
  });

  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(
    () => new Set(collectAncestorKeys(navGroups, activeKey)),
  );

  useEffect(() => {
    const ancestors = collectAncestorKeys(navGroups, activeKey);
    if (ancestors.length === 0) return;
    setExpandedKeys((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const k of ancestors) {
        if (!next.has(k)) {
          next.add(k);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [activeKey, navGroups]);

  const { themeMode, resolvedTheme, setThemeMode } = useOmadaTheme();

  const currentSite = sites.find((s) => s.key === currentSiteKey) ?? sites[0];
  const currentSystem =
    systemCategories.find((cat) => cat.key === currentSystemCategory) ?? systemCategories[0];
  const currentSidebarScopeOption =
    sidebarScopes?.find((s) => s.key === currentSidebarScope) ?? sidebarScopes?.[0];

  const isSidebarVisible = showSidebar ?? shellVariant !== 'cloud-portal';
  const resolvedCollapsePlacement =
    sidebarCollapsePlacement ?? (shellVariant === 'central' ? 'top' : 'bottom');
  const isSurfaceMain = shellVariant === 'central' || shellVariant === 'cloud-portal';

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: `Application Shell (${shellVariant})`,
          value: {
            shellVariant,
            activeKey,
            activeTopNavKey: currentTopNavKey,
            activeServiceKey: currentServiceKey,
            activeSite: currentSite?.key ?? currentSiteKey,
            activeSystemCategory: currentSystem?.key ?? currentSystemCategory,
            activeSidebarScope: currentSidebarScopeOption?.key ?? currentSidebarScope,
            collapsed,
          },
          meta: {
            sites: sites.map((s) => s.key),
            serviceTabs: serviceTabs.map((s) => s.key),
            systemCategories: systemCategories.map((c) => c.key),
            sidebarScopes: (sidebarScopes ?? []).map((s) => s.key),
            topNavItems: topNavItems.filter((t) => !t.disabled).map((t) => t.key),
          },
          actions: {
            selectNav: (next: unknown) => {
              const key = String(next ?? '');
              const match = findEnabledNavItem(navGroups, key);
              if (!match) {
                throw new Error(`Unknown or disabled nav item "${key}" for ${agentId}.`);
              }
              const ancestors = collectAncestorKeys(navGroups, key);
              if (ancestors.length > 0) {
                setExpandedKeys((prev) => {
                  const nextSet = new Set(prev);
                  ancestors.forEach((a) => nextSet.add(a));
                  return nextSet;
                });
              }
              onSelect(match.key);
              return match.key;
            },
            selectService: (next: unknown) => {
              const key = String(next ?? '');
              const match = serviceTabs.find((svc) => svc.key === key);
              if (!match) {
                throw new Error(`Unknown service tab "${key}" for ${agentId}.`);
              }
              setCurrentServiceKey(match.key);
              return match.key;
            },
            selectSite: (next: unknown) => {
              const key = String(next ?? '');
              const match = sites.find((s) => s.key === key);
              if (!match) {
                throw new Error(`Unknown site/organization "${key}" for ${agentId}.`);
              }
              setCurrentSiteKey(match.key);
              return match.key;
            },
            selectSystemCategory: (next: unknown) => {
              const key = String(next ?? '');
              const match = systemCategories.find((c) => c.key === key);
              if (!match) {
                throw new Error(`Unknown system category "${key}" for ${agentId}.`);
              }
              setCurrentSystemCategory(match.key);
              return match.key;
            },
            selectSidebarScope: (next: unknown) => {
              const key = String(next ?? '');
              const match = (sidebarScopes ?? []).find((s) => s.key === key);
              if (!match) {
                throw new Error(`Unknown sidebar scope "${key}" for ${agentId}.`);
              }
              setCurrentSidebarScope(match.key);
              return match.key;
            },
            selectTopNav: (next: unknown) => {
              const key = String(next ?? '');
              const match = topNavItems.find((t) => t.key === key && !t.disabled);
              if (!match) {
                throw new Error(`Unknown or disabled top nav item "${key}" for ${agentId}.`);
              }
              setCurrentTopNavKey(match.key);
              return match.key;
            },
            setCollapsed: (next: unknown) => {
              let nextBool: boolean;
              if (typeof next === 'boolean') {
                nextBool = next;
              } else if (next === 1 || next === 0) {
                nextBool = next === 1;
              } else if (typeof next === 'string') {
                const norm = next.trim().toLowerCase();
                if (norm === 'true' || norm === '1' || norm === 'on' || norm === 'yes') {
                  nextBool = true;
                } else if (norm === 'false' || norm === '0' || norm === 'off' || norm === 'no') {
                  nextBool = false;
                } else {
                  throw new Error(
                    `Invalid collapsed boolean "${next}" for ${agentId}. Expected true/false/on/off/yes/no/1/0.`,
                  );
                }
              } else {
                throw new Error(
                  `Invalid collapsed boolean value for ${agentId}. Expected boolean or true/false string.`,
                );
              }
              setCollapsed(nextBool);
              return nextBool;
            },
          },
        }
      : null,
  );

  const siteMenuItems: MenuProps['items'] = useMemo(() => {
    const activeSiteKeyResolved = currentSite?.key ?? currentSiteKey;
    const items: MenuProps['items'] = sites.map((site) => {
      const isSelected = site.key === activeSiteKeyResolved;
      return {
        key: site.key,
        label: (
          <div className="flex min-w-[240px] items-center justify-between gap-2 py-1">
            <div className="flex min-w-0 items-center gap-2.5">
              {shellVariant === 'central' && (
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-[var(--omada-brand-text)]">
                  {renderServiceGlyph(site.serviceType)}
                </span>
              )}
              <div className="flex min-w-0 flex-col">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`truncate ${
                      isSelected
                        ? 'font-semibold text-[var(--omada-brand-text)]'
                        : 'font-medium text-[var(--omada-text-primary)]'
                    }`}
                  >
                    {site.label}
                  </span>
                  {site.tag && (
                    <span className="rounded-[3px] bg-[var(--omada-brand-bg-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--omada-brand-text)]">
                      {site.tag}
                    </span>
                  )}
                </div>
                {site.subtitle && (
                  <span className="truncate text-xs text-[var(--omada-text-secondary)]">
                    {site.subtitle}
                  </span>
                )}
              </div>
            </div>
            {site.favorite && (
              <Star
                size={14}
                className="shrink-0 fill-[var(--omada-color-warning-minor)] text-[var(--omada-color-warning-minor)]"
              />
            )}
          </div>
        ),
        onClick: () => setCurrentSiteKey(site.key),
      };
    });

    if (shellVariant === 'central' && onManageOrganizations) {
      items.push(
        { type: 'divider', key: '__org_divider' },
        {
          key: '__org_manage',
          label: (
            <span className="font-medium text-[var(--omada-brand-text)]">
              Organization Management
            </span>
          ),
          onClick: () => onManageOrganizations(),
        },
      );
    }

    return items;
  }, [
    sites,
    currentSite,
    currentSiteKey,
    setCurrentSiteKey,
    shellVariant,
    onManageOrganizations,
  ]);

  const systemCategoryMenuItems: MenuProps['items'] = useMemo(() => {
    const items: MenuProps['items'] = systemCategories.map((cat) => ({
      key: cat.key,
      icon: cat.icon,
      label: (
        <span
          className={
            cat.key === currentSystemCategory
              ? 'font-semibold text-[var(--omada-brand-text)]'
              : 'text-[var(--omada-text-primary)]'
          }
        >
          {cat.label}
        </span>
      ),
      onClick: () => setCurrentSystemCategory(cat.key),
    }));

    if (onAddSystemClick) {
      items.push(
        { type: 'divider', key: '__sys_divider' },
        {
          key: '__sys_add',
          icon: <Plus size={14} />,
          label: (
            <span className="font-medium text-[var(--omada-brand-text)]">
              Add New System
            </span>
          ),
          onClick: () => onAddSystemClick(),
        },
      );
    }

    return items;
  }, [systemCategories, currentSystemCategory, setCurrentSystemCategory, onAddSystemClick]);

  const sidebarScopeMenuItems: MenuProps['items'] = useMemo(() => {
    const activeScopeResolved = currentSidebarScopeOption?.key ?? currentSidebarScope;
    return (sidebarScopes ?? []).map((scope) => {
      const isSelected = scope.key === activeScopeResolved;
      return {
        key: scope.key,
        label: (
          <div className="flex flex-col py-0.5">
            <span
              className={
                isSelected
                  ? 'font-semibold text-[var(--omada-brand-text)]'
                  : 'font-medium text-[var(--omada-text-primary)]'
              }
            >
              {scope.label}
            </span>
            {scope.subtitle && (
              <span className="text-xs text-[var(--omada-text-secondary)]">
                {scope.subtitle}
              </span>
            )}
          </div>
        ),
        onClick: () => setCurrentSidebarScope(scope.key),
      };
    });
  }, [sidebarScopes, currentSidebarScopeOption, currentSidebarScope, setCurrentSidebarScope]);

  const themeMenuItems: MenuProps['items'] = useMemo(
    () =>
      (['light', 'dark', 'system'] as ThemeMode[]).map((mode) => ({
        key: mode,
        icon: <SIcon name={THEME_MENU_ICONS[mode]} size={16} />,
        label: (
          <span
            className={themeMode === mode ? 'font-semibold text-[var(--omada-brand-text)]' : ''}
          >
            {THEME_LABELS[mode]}
          </span>
        ),
        onClick: () => setThemeMode(mode),
      })),
    [themeMode, setThemeMode],
  );

  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const handleToggleExpand = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const sidebarWidth = collapsed
    ? omadaLayout.sidebarCollapsedWidth
    : omadaLayout.sidebarWidth;

  const siteSwitcher = currentSite ? (
    <Dropdown
      menu={{ items: siteMenuItems, selectedKeys: [currentSite.key] }}
      trigger={['click']}
      classNames={{ root: 'omada-dropdown-root' }}
    >
      <button
        type="button"
        aria-label={`${shellVariant === 'central' ? 'Organization' : 'Site'} selector: ${currentSite.label}${currentSite.tag ? ` ${currentSite.tag}` : ''}`}
        className={`flex cursor-pointer items-center gap-2 bg-[var(--omada-topbar-pill-bg)] px-3 text-sm font-medium text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-pill-bg-hover)] ${
          shellVariant === 'central'
            ? 'h-8 w-[200px] rounded-[8px]'
            : 'h-9 rounded'
        }`}
      >
        {shellVariant === 'central' && (
          <span className="inline-flex shrink-0 items-center justify-center opacity-90">
            {renderServiceGlyph(currentSite.serviceType)}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-left">{currentSite.label}</span>
        {currentSite.tag && (
          <span className="rounded-[3px] bg-[var(--omada-topbar-pill-bg-hover)] px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none text-[var(--omada-topbar-text)]">
            {currentSite.tag}
          </span>
        )}
        <ChevronDown size={14} className="shrink-0 opacity-80" />
      </button>
    </Dropdown>
  ) : null;

  const collapseButtonNode = (
    <button
      type="button"
      aria-label={collapsed ? 'Expand sidebar' : undefined}
      data-testid="sidebar-collapse-btn"
      onClick={handleToggleCollapse}
      className={
        resolvedCollapsePlacement === 'top'
          ? 'flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 border-b border-[var(--omada-border-divider)] text-xs font-medium text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field-hover)] hover:text-[var(--omada-text-primary)]'
          : 'flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded text-xs font-medium text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field-hover)] hover:text-[var(--omada-text-primary)]'
      }
    >
      {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
      {!collapsed && resolvedCollapsePlacement === 'bottom' && <span>Collapse</span>}
      {!collapsed && resolvedCollapsePlacement === 'top' && <span>Collapse Navigation</span>}
    </button>
  );

  const collapseToggleBtn = collapsed ? (
    <Tooltip title="Expand sidebar" placement="right">
      {collapseButtonNode}
    </Tooltip>
  ) : (
    collapseButtonNode
  );

  return (
    <div
      data-shell-variant={shellVariant}
      data-edition={edition}
      style={
        {
          '--omada-central-tab-bg': isSurfaceMain
            ? 'var(--omada-bg-surface)'
            : 'var(--omada-bg-page)',
        } as React.CSSProperties
      }
      className={`flex ${
        embedded
          ? 'h-[540px] rounded-lg border border-[var(--omada-border-divider)]'
          : 'h-screen'
      } w-full flex-col overflow-hidden bg-[var(--omada-bg-page)] ${className}`.trim()}
    >
      {/* 56px Omada Top Bar */}
      <header
        className="@container relative flex shrink-0 items-center justify-between gap-3 pl-5 pr-4 text-[var(--omada-topbar-text)]"
        style={{
          height: omadaLayout.topBarHeight,
          background: 'var(--omada-topbar-bg)',
          zIndex: 100,
        }}
      >
        {shellVariant === 'controller' && (
          <div className="flex min-w-0 items-center gap-3">
            {renderBrandLogo(edition)}
            <span className="h-5 w-px bg-[var(--omada-topbar-tab-hover)]" />
            {siteSwitcher}
          </div>
        )}

        {shellVariant === 'central' && (
          <>
            <div className="flex min-w-0 items-center gap-3 self-stretch">
              <div className="flex items-center gap-2">{siteSwitcher}</div>
              <nav
                aria-label="Omada Central services"
                className="ml-2 mt-2 flex h-[48px] items-end gap-[7px]"
              >
                {serviceTabs.map((svc) => {
                  const active = svc.key === currentServiceKey;
                  const badgeText =
                    svc.alertCount !== undefined && svc.alertCount > 0
                      ? svc.alertCount > 99
                        ? '99+'
                        : String(svc.alertCount)
                      : null;
                  return (
                    <Tooltip key={svc.key} title={svc.label} placement="bottom">
                      <button
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        aria-label={badgeText ? `${svc.label}, ${badgeText} alerts` : svc.label}
                        onClick={() => setCurrentServiceKey(svc.key)}
                        className={`omada-central-service-tab cursor-pointer border-0 bg-transparent p-0 ${
                          active ? 'omada-central-service-tab-active' : ''
                        }`}
                      >
                        <span className="omada-central-service-tab-mask">{svc.icon}</span>
                        {badgeText && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-1 -right-1 z-[3] inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--omada-color-error)] px-1 text-[11px] font-semibold leading-none text-white"
                          >
                            {badgeText}
                          </span>
                        )}
                      </button>
                    </Tooltip>
                  );
                })}
              </nav>
            </div>
            <div className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-center @6xl:flex">
              {renderBrandLogo(edition)}
            </div>
          </>
        )}

        {shellVariant === 'cloud-portal' && (
          <>
            <div className="flex min-w-0 items-center gap-3">
              {currentSystem && (
                <Dropdown
                  menu={{
                    items: systemCategoryMenuItems,
                    selectedKeys: [currentSystem.key],
                  }}
                  trigger={['click']}
                  classNames={{ root: 'omada-dropdown-root' }}
                >
                  <button
                    type="button"
                    aria-label={`System category: ${currentSystem.label}`}
                    className="flex h-8 w-[260px] cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--omada-topbar-pill-bg)] px-3 text-sm font-medium text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-pill-bg-hover)]"
                  >
                    {currentSystem.icon && (
                      <span className="inline-flex shrink-0 items-center justify-center">
                        {currentSystem.icon}
                      </span>
                    )}
                    <span className="flex-1 truncate text-left">{currentSystem.label}</span>
                    <ChevronDown size={14} className="shrink-0 opacity-80" />
                  </button>
                </Dropdown>
              )}
            </div>
            <div className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-center @6xl:flex">
              {renderBrandLogo(edition)}
            </div>
          </>
        )}

        {shellVariant === 'portal' && (
          <div className="flex min-w-0 items-center gap-5 self-stretch">
            <div className="flex items-center">{renderBrandLogo(edition)}</div>
            <nav aria-label="Top navigation" className="flex items-end gap-1.5 self-stretch">
              {topNavItems.map((tab) => {
                const active = tab.key === currentTopNavKey;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    disabled={tab.disabled}
                    onClick={() => {
                      if (tab.disabled) return;
                      setCurrentTopNavKey(tab.key);
                    }}
                    className={`flex cursor-pointer items-center gap-1.5 px-3.5 text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                      active
                        ? 'omada-topbar-tab-active h-[44px] font-semibold'
                        : 'mb-2 h-9 rounded-[6px] font-medium text-[var(--omada-topbar-tab-inactive)] hover:bg-[var(--omada-topbar-tab-hover)] hover:text-[var(--omada-topbar-text)]'
                    }`}
                  >
                    {tab.icon}
                    <span className="whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {shellVariant === 'account' && (
          <div className="flex min-w-0 items-center gap-3">
            {renderBrandLogo(edition)}
            <span className="h-5 w-px bg-[var(--omada-topbar-tab-hover)]" />
            <span className="text-sm font-medium text-[var(--omada-topbar-text)]">{accountTitle}</span>
          </div>
        )}

        {/* Right Utility Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {orgTags?.map((tag) => (
            <span
              key={tag}
              className="inline-flex h-4 items-center rounded-[3px] border border-[var(--omada-topbar-tab-hover)] bg-[var(--omada-topbar-pill-bg)] px-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--omada-topbar-text)]"
            >
              {tag}
            </span>
          ))}
          {topBarExtra}
          {shellVariant === 'cloud-portal' && showDesignHub !== false && (
            <button
              type="button"
              disabled={!onDesignHubClick}
              onClick={onDesignHubClick}
              className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[4px] px-2 text-xs font-medium text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-tab-hover)] disabled:cursor-default disabled:hover:bg-transparent"
            >
              <span className="whitespace-nowrap">Design Hub</span>
              <span className="omada-cloud-beta-pill">BETA</span>
            </button>
          )}
          {onSearchClick && (
            <Tooltip title="Quick Search">
              <button
                type="button"
                aria-label="Search"
                onClick={onSearchClick}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-tab-hover)]"
              >
                <SIcon name="search" size={20} />
              </button>
            </Tooltip>
          )}
          {onGlobalAddClick && (
            <Tooltip title="Quick Add">
              <button
                type="button"
                aria-label="Global add"
                onClick={onGlobalAddClick}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-tab-hover)]"
              >
                <Plus size={18} />
              </button>
            </Tooltip>
          )}
          {onRefresh && (
            <Tooltip title="Refresh">
              <button
                type="button"
                aria-label="Refresh"
                onClick={onRefresh}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-tab-hover)]"
              >
                <RefreshCw size={16} />
              </button>
            </Tooltip>
          )}
          {onDownloadAppClick && (
            <Tooltip title="Desktop App">
              <button
                type="button"
                aria-label="Download desktop app"
                onClick={onDownloadAppClick}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-tab-hover)]"
              >
                <Download size={16} />
              </button>
            </Tooltip>
          )}
          {shellVariant !== 'account' &&
            (Boolean(onNotificationClick) ||
              (shellVariant !== 'cloud-portal' &&
                (shellVariant !== 'central' || notificationCount > 0))) && (
              <Tooltip title="Notifications">
                <button
                  type="button"
                  aria-label={
                    notificationCount > 0
                      ? `Notifications, ${notificationCount > 99 ? '99+' : notificationCount} unread`
                      : 'Notifications'
                  }
                  onClick={onNotificationClick}
                  className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-tab-hover)]"
                >
                  <Bell size={17} />
                  {notificationCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[var(--omada-color-error)] px-1 text-[10px] font-semibold leading-none text-[var(--omada-topbar-text)]"
                    >
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </button>
              </Tooltip>
            )}

          {/* Light / Dark / System Switcher */}
          <Dropdown
            menu={{ items: themeMenuItems, selectedKeys: [themeMode] }}
            trigger={['click']}
            placement="bottomRight"
            classNames={{ root: 'omada-dropdown-root' }}
          >
            <button
              type="button"
              aria-label={`Theme mode: ${THEME_LABELS[themeMode]}`}
              data-testid="theme-switcher"
              className="flex h-8 cursor-pointer items-center gap-1.5 rounded bg-[var(--omada-topbar-pill-bg)] px-2.5 text-xs font-medium text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-pill-bg-hover)]"
            >
              <SIcon
                name={
                  themeMode === 'system'
                    ? 'follow-system'
                    : resolvedTheme === 'dark'
                      ? 'dark'
                      : 'light'
                }
                size={18}
              />
              {shellVariant !== 'cloud-portal' && <span>{THEME_LABELS[themeMode]}</span>}
              <ChevronDown size={12} className="opacity-75" />
            </button>
          </Dropdown>

          <div className="ml-1 flex items-center gap-2 rounded-full bg-[var(--omada-topbar-pill-bg)] py-1 pl-1 pr-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--omada-topbar-pill-bg-hover)] text-xs font-semibold text-[var(--omada-topbar-text)]">
              {userName.slice(0, 1).toUpperCase()}
            </span>
            <span className="text-xs font-medium text-[var(--omada-topbar-text)]">{userName}</span>
          </div>

          {onMoreClick && (
            <Tooltip title="More options">
              <button
                type="button"
                aria-label="More options"
                onClick={onMoreClick}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[var(--omada-topbar-text)] transition-colors hover:bg-[var(--omada-topbar-tab-hover)]"
              >
                <MoreVertical size={17} />
              </button>
            </Tooltip>
          )}
        </div>
      </header>

      {/* Main Body: Collapsible Left Sidebar + Content Area */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {isSidebarVisible && (
          <aside
            data-testid="omada-sidebar"
            className="flex shrink-0 flex-col border-r border-[var(--omada-border-divider)] bg-[var(--omada-bg-sidebar)] transition-[width] duration-200"
            style={{ width: sidebarWidth }}
          >
            {resolvedCollapsePlacement === 'top' && collapseToggleBtn}

            {sidebarScopes && sidebarScopes.length > 0 && currentSidebarScopeOption && (
              <div className={collapsed ? 'px-2 pt-3 pb-1' : 'px-3 pt-3 pb-1'}>
                <Dropdown
                  menu={{
                    items: sidebarScopeMenuItems,
                    selectedKeys: [currentSidebarScopeOption.key],
                  }}
                  trigger={['click']}
                  classNames={{ root: 'omada-dropdown-root' }}
                >
                  {collapsed ? (
                    <Tooltip
                      title={`Site scope: ${currentSidebarScopeOption.label}`}
                      placement="right"
                    >
                      <button
                        type="button"
                        aria-label={`Site scope: ${currentSidebarScopeOption.label}`}
                        className="flex h-9 w-full cursor-pointer items-center justify-center rounded-[6px] bg-[var(--omada-bg-field)] text-[var(--omada-text-primary)] transition-colors hover:bg-[var(--omada-bg-field-hover)]"
                      >
                        <Globe size={16} />
                      </button>
                    </Tooltip>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Site scope: ${currentSidebarScopeOption.label}`}
                      className="flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] px-2.5 text-left text-[13px] font-medium text-[var(--omada-text-primary)] transition-colors hover:border-[var(--omada-border-focus)]"
                    >
                      <span className="truncate">{currentSidebarScopeOption.label}</span>
                      <ChevronDown
                        size={14}
                        className="shrink-0 text-[var(--omada-text-tertiary)]"
                      />
                    </button>
                  )}
                </Dropdown>
              </div>
            )}

            {shellVariant === 'account' && !collapsed && (
              <div className="border-b border-[var(--omada-border-divider)] px-4 py-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--omada-brand-bg-subtle)] text-base font-semibold text-[var(--omada-brand-text)]">
                  {userName.slice(0, 1).toUpperCase()}
                </div>
                <div className="mt-2 truncate text-sm font-semibold text-[var(--omada-text-primary)]">
                  {userName}
                </div>
                {userEmail && (
                  <div className="mt-0.5 truncate text-xs text-[var(--omada-text-tertiary)]">
                    {userEmail}
                  </div>
                )}
              </div>
            )}

            <nav aria-label="Sidebar navigation" className="flex-1 overflow-y-auto px-2 py-3">
              {navGroups.map((group, idx) => (
                <div key={group.key} className={idx > 0 ? 'mt-5' : ''}>
                  {group.label && !collapsed && (
                    <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--omada-text-tertiary)]">
                      {group.label}
                    </div>
                  )}
                  {group.label && collapsed && idx > 0 && (
                    <div className="mx-2 my-2 h-px bg-[var(--omada-border-divider)]" />
                  )}
                  <div className="flex flex-col gap-0.5">
                    {group.items.map((item) => (
                      <SidebarNavItem
                        key={item.key}
                        item={item}
                        collapsed={collapsed}
                        activeKey={activeKey}
                        expandedKeys={expandedKeys}
                        onToggleExpand={handleToggleExpand}
                        onSelect={onSelect}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </nav>

            {/* Sign Out (Account Variant) + Collapse / Expand Footer */}
            {(resolvedCollapsePlacement === 'bottom' ||
              (shellVariant === 'account' && onSignOut)) && (
              <div className="flex flex-col gap-1 border-t border-[var(--omada-border-divider)] p-2">
                {shellVariant === 'account' &&
                  onSignOut &&
                  (collapsed ? (
                    <Tooltip title="Sign Out" placement="right">
                      <button
                        type="button"
                        aria-label="Sign Out"
                        onClick={onSignOut}
                        className="flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded bg-[var(--omada-bg-field)] text-xs font-medium text-[var(--omada-text-primary)] transition-colors hover:bg-[var(--omada-bg-field-hover)]"
                      >
                        <LogOut size={14} />
                      </button>
                    </Tooltip>
                  ) : (
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded bg-[var(--omada-bg-field)] text-xs font-medium text-[var(--omada-text-primary)] transition-colors hover:bg-[var(--omada-bg-field-hover)]"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  ))}
                {resolvedCollapsePlacement === 'bottom' && collapseToggleBtn}
              </div>
            )}
          </aside>
        )}

        <main
          className={`min-w-0 flex-1 overflow-y-auto px-6 py-5 ${
            isSurfaceMain ? 'bg-[var(--omada-bg-surface)]' : ''
          }`.trim()}
        >
          {children}
        </main>
      </div>
    </div>
  );
};
