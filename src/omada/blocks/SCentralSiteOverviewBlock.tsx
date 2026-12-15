import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Tooltip } from 'antd';
import {
  AlertTriangle,
  Copy,
  Edit3,
  Globe,
  MapPin,
  Plus,
  Star,
} from 'lucide-react';
import { useOmadaAgentControl } from '../agent';
import { useControllableState } from '../behaviors';
import { SButton } from '../components/SButton';
import { SEmpty } from '../components/SEmpty';
import {
  SHealthFilterBar,
  type SHealthFilterItem,
  type SHealthFilterTone,
} from '../components/SHealthFilterBar';
import { SSearchInput } from '../components/SInput';
import { STable, type STableProps } from '../components/STable';
import { STabs } from '../components/STabs';
import { GuardServiceSvg, NetworkServiceSvg } from '../icons/OmadaLogo';

export type SCentralOverviewMode = 'network' | 'central';
export type SCentralOverviewTab = 'list' | 'map';
export type SCentralSiteHealth = 'good' | 'fair' | 'poor' | 'no-data';

export interface SCentralHardwareKpi {
  key: string;
  label: string;
  total: number;
  abnormalCount?: number;
  kind?: 'gateway' | 'switch' | 'ap' | 'olt' | 'camera';
}

export interface SCentralSiteRow {
  id: string;
  name: string;
  template?: string;
  health: SCentralSiteHealth;
  region: string;
  alerts: number;
  hasGateway?: boolean;
  wanStatus?: string;
  /** `[online, offline, isolated]` counts */
  switches?: readonly [number, number, number];
  /** `[online, offline, isolated]` counts */
  aps?: readonly [number, number, number];
  /** `[online, offline]` VIGI camera counts (shown in `mode="central"`) */
  cameras?: readonly [number, number];
  clients?: number;
  wlanName?: string;
  favorite?: boolean;
  /** Optional normalized `[xPct, yPct]` (`0..100`) coordinates for Site Map view. */
  coordinates?: readonly [number, number];
}

export interface SCentralSiteOverviewBlockProps {
  /** Optional deterministic Agent Bridge control ID. */
  agentId?: string;
  /** `network` renders Omada Network Overview; `central` includes converged Guard surveillance columns. */
  mode?: SCentralOverviewMode;
  title?: string;
  sites: readonly SCentralSiteRow[];
  hardwareSummary?: readonly SCentralHardwareKpi[];
  activeView?: SCentralOverviewTab;
  defaultView?: SCentralOverviewTab;
  onViewChange?: (view: SCentralOverviewTab) => void;
  healthFilter?: SHealthFilterTone;
  defaultHealthFilter?: SHealthFilterTone;
  onHealthFilterChange?: (tone: SHealthFilterTone) => void;
  searchValue?: string;
  defaultSearchValue?: string;
  onSearchChange?: (value: string) => void;
  onAddSite?: () => void;
  onSelectSite?: (site: SCentralSiteRow) => void;
  onCloneSite?: (site: SCentralSiteRow) => void;
  onLaunchSiteService?: (
    site: SCentralSiteRow,
    service: 'network' | 'guard',
  ) => void;
  /** Controlled list of favorited site IDs. */
  favoriteIds?: readonly string[];
  /** Initial list of favorited site IDs in uncontrolled mode. */
  defaultFavoriteIds?: readonly string[];
  /** Called with the updated list of favorited site IDs. */
  onFavoriteIdsChange?: (ids: string[]) => void;
  /** Per-item favorite toggle callback (fires in both controlled and uncontrolled modes). */
  onToggleFavorite?: (siteId: string, nextFavorite: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
}

const HEALTH_META: Record<
  SCentralSiteHealth,
  { label: string; color: string }
> = {
  good: { label: 'Good', color: 'var(--omada-color-success)' },
  fair: { label: 'Fair', color: 'var(--omada-color-warning)' },
  poor: { label: 'Poor', color: 'var(--omada-color-error)' },
  'no-data': { label: 'No Data', color: 'var(--omada-text-disabled)' },
};

function HardwareGlyph({
  kind = 'gateway',
}: {
  kind?: SCentralHardwareKpi['kind'];
}) {
  if (kind === 'switch') {
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect
          x="6"
          y="16"
          width="36"
          height="16"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M12 22h4M19 22h4M26 22h4M33 22h3M12 26h4M19 26h4M26 26h4"
          stroke="var(--omada-brand-text)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'ap') {
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="16" stroke="currentColor" strokeWidth="1.6" />
        <circle
          cx="24"
          cy="24"
          r="5"
          stroke="var(--omada-brand-text)"
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  if (kind === 'camera') {
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect
          x="8"
          y="13"
          width="32"
          height="8"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M12 21c0 6.627 5.373 12 12 12s12-5.373 12-12"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <circle
          cx="24"
          cy="27"
          r="2.6"
          fill="var(--omada-brand-text)"
        />
      </svg>
    );
  }
  if (kind === 'olt') {
    return (
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect
          x="6"
          y="14"
          width="36"
          height="20"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M11 20h6M11 24h6M11 28h6M22 20h15M22 28h15"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="2" fill="var(--omada-brand-text)" />
        <circle cx="30" cy="24" r="2" fill="var(--omada-brand-text)" />
        <circle cx="36" cy="24" r="2" fill="var(--omada-brand-text)" />
      </svg>
    );
  }
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect
        x="7"
        y="16"
        width="34"
        height="16"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="13" cy="24" r="1.8" fill="var(--omada-brand-text)" />
      <path
        d="M20 24h15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="2 3"
      />
    </svg>
  );
}

function renderTriplet(counts?: readonly [number, number, number]) {
  if (!counts) return <span className="text-[var(--omada-text-secondary)]">--</span>;
  const [online, offline, isolated] = counts;
  const summary = `${online} online, ${offline} offline, ${isolated} isolated`;
  return (
    <span title={summary} className="inline-flex items-center gap-1 tabular-nums text-[13px]">
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        <span className="text-[var(--omada-text-primary)]">{online}</span>
        <span className="text-[var(--omada-text-secondary)]">/</span>
        <span className={offline > 0 ? 'text-[var(--omada-color-error-text)]' : 'text-[var(--omada-text-secondary)]'}>
          {offline}
        </span>
        <span className="text-[var(--omada-text-secondary)]">/</span>
        <span className="text-[var(--omada-text-secondary)]">{isolated}</span>
      </span>
      <span className="sr-only">{summary}</span>
    </span>
  );
}

function hashSiteCoordinates(siteId: string): [number, number] {
  let h1 = 2166136261;
  let h2 = 33554467;
  for (let i = 0; i < siteId.length; i += 1) {
    const code = siteId.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 16777619);
    h2 ^= code * (i + 3);
    h2 = Math.imul(h2, 2654435761);
  }
  const xPct = 14 + ((h1 >>> 0) % 73); // [14, 86]
  const yPct = 16 + ((h2 >>> 0) % 69); // [16, 84]
  return [xPct, yPct];
}

/**
 * Omada Central / Network multi-site convergence overview block combining:
 * - Overview header (`Total Sites` / `Total Devices`) & `44px` hardware KPI strip with abnormal warning badges
 * - `Site List | Site Map` underline tabs
 * - `Search Site Name` + `<SHealthFilterBar>` (`All | Good | Fair | Poor | No Data`) + `+ Add New Site`
 * - Multi-site inventory `<STable>` and interactive SVG Site Map distribution view
 */
export const SCentralSiteOverviewBlock: React.FC<SCentralSiteOverviewBlockProps> = ({
  agentId,
  mode = 'network',
  title,
  sites,
  hardwareSummary,
  activeView,
  defaultView = 'list',
  onViewChange,
  healthFilter,
  defaultHealthFilter = 'all',
  onHealthFilterChange,
  searchValue,
  defaultSearchValue = '',
  onSearchChange,
  onAddSite,
  onSelectSite,
  onCloneSite,
  onLaunchSiteService,
  favoriteIds,
  defaultFavoriteIds,
  onFavoriteIdsChange,
  onToggleFavorite,
  className = '',
  style,
}) => {
  const [currentView, setCurrentView] = useControllableState<SCentralOverviewTab>({
    value: activeView,
    defaultValue: defaultView,
    onChange: onViewChange,
  });

  const [currentHealth, setCurrentHealth] = useControllableState<SHealthFilterTone>({
    value: healthFilter,
    defaultValue: defaultHealthFilter,
    onChange: onHealthFilterChange,
  });

  const [currentSearch, setCurrentSearch] = useControllableState<string>({
    value: searchValue,
    defaultValue: defaultSearchValue,
    onChange: onSearchChange,
  });

  const [uncontrolledFavIds, setUncontrolledFavIds] = useState<readonly string[]>(
    () => defaultFavoriteIds ?? sites.filter((s) => s.favorite).map((s) => s.id),
  );
  const prevPropFavsRef = useRef<Map<string, boolean>>(
    new Map(sites.map((s) => [s.id, Boolean(s.favorite)])),
  );

  useEffect(() => {
    const prevMap = prevPropFavsRef.current;
    const nextMap = new Map<string, boolean>();
    const changed = new Map<string, boolean>();
    for (const site of sites) {
      const fav = Boolean(site.favorite);
      nextMap.set(site.id, fav);
      if (prevMap.has(site.id)) {
        if (prevMap.get(site.id) !== fav) changed.set(site.id, fav);
      } else if (fav) {
        changed.set(site.id, true);
      }
    }
    prevPropFavsRef.current = nextMap;
    if (favoriteIds !== undefined || changed.size === 0) return;

    setUncontrolledFavIds((prev) => {
      const nextSet = new Set(prev);
      for (const [id, fav] of changed) {
        if (fav) nextSet.add(id);
        else nextSet.delete(id);
      }
      return Array.from(nextSet);
    });
  }, [sites, favoriteIds]);

  const activeFavoriteSet = useMemo(
    () => new Set(favoriteIds ?? uncontrolledFavIds),
    [favoriteIds, uncontrolledFavIds],
  );

  const isSiteFavorite = useCallback(
    (site: SCentralSiteRow) => activeFavoriteSet.has(site.id),
    [activeFavoriteSet],
  );

  const setSiteFavorite = useCallback(
    (site: SCentralSiteRow, nextFav: boolean) => {
      const current = favoriteIds ?? uncontrolledFavIds;
      const nextSet = new Set(current);
      if (nextFav) nextSet.add(site.id);
      else nextSet.delete(site.id);
      const nextList = Array.from(nextSet);
      if (favoriteIds === undefined) {
        setUncontrolledFavIds(nextList);
      }
      onFavoriteIdsChange?.(nextList);
      onToggleFavorite?.(site.id, nextFav);
      return nextFav;
    },
    [favoriteIds, uncontrolledFavIds, onFavoriteIdsChange, onToggleFavorite],
  );

  const handleToggleFavorite = useCallback(
    (site: SCentralSiteRow) => setSiteFavorite(site, !isSiteFavorite(site)),
    [isSiteFavorite, setSiteFavorite],
  );

  const resolvedTitle =
    title ?? (mode === 'central' ? 'Central Site Overview' : 'Omada Network Overview');

  const computedHardwareSummary = useMemo<readonly SCentralHardwareKpi[]>(() => {
    if (hardwareSummary && hardwareSummary.length > 0) return hardwareSummary;
    let gateways = 0;
    let switches = 0;
    let offlineSwitches = 0;
    let aps = 0;
    let offlineAps = 0;
    let cameras = 0;
    let offlineCameras = 0;
    for (const s of sites) {
      if (s.hasGateway) gateways += 1;
      if (s.switches) {
        switches += s.switches[0] + s.switches[1] + s.switches[2];
        offlineSwitches += s.switches[1];
      }
      if (s.aps) {
        aps += s.aps[0] + s.aps[1] + s.aps[2];
        offlineAps += s.aps[1];
      }
      if (s.cameras) {
        cameras += s.cameras[0] + s.cameras[1];
        offlineCameras += s.cameras[1];
      }
    }
    const base: SCentralHardwareKpi[] = [
      { key: 'gateway', label: 'Gateway', total: gateways, kind: 'gateway' },
      {
        key: 'switch',
        label: 'Switch',
        total: switches,
        abnormalCount: offlineSwitches,
        kind: 'switch',
      },
      {
        key: 'aps',
        label: 'APs',
        total: aps,
        abnormalCount: offlineAps,
        kind: 'ap',
      },
    ];
    if (mode === 'central') {
      base.push({
        key: 'cameras',
        label: 'Cameras',
        total: cameras,
        abnormalCount: offlineCameras,
        kind: 'camera',
      });
    }
    return base;
  }, [hardwareSummary, sites, mode]);

  const totalDevices = useMemo(
    () => computedHardwareSummary.reduce((sum, item) => sum + item.total, 0),
    [computedHardwareSummary],
  );

  const healthFilterItems = useMemo<readonly SHealthFilterItem[]>(() => {
    const counts = { good: 0, fair: 0, poor: 0, 'no-data': 0 };
    for (const site of sites) {
      if (site.health in counts) {
        counts[site.health] += 1;
      } else {
        counts['no-data'] += 1;
      }
    }
    return [
      { key: 'all', label: 'All', count: sites.length, tone: 'all' },
      { key: 'good', label: 'Good', count: counts.good, tone: 'good' },
      { key: 'fair', label: 'Fair', count: counts.fair, tone: 'fair' },
      { key: 'poor', label: 'Poor', count: counts.poor, tone: 'poor' },
      { key: 'no-data', label: 'No Data', count: counts['no-data'], tone: 'no-data' },
    ];
  }, [sites]);

  const filteredSites = useMemo(() => {
    const q = currentSearch.trim().toLowerCase();
    return sites.filter((site) => {
      if (currentHealth !== 'all' && site.health !== currentHealth) return false;
      if (
        q &&
        !site.name.toLowerCase().includes(q) &&
        !site.region.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [sites, currentHealth, currentSearch]);

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: resolvedTitle,
          value: {
            view: currentView,
            healthFilter: currentHealth,
            search: currentSearch,
            totalSites: sites.length,
            visibleSites: filteredSites.length,
          },
          meta: {
            hiddenCount: sites.length - filteredSites.length,
            sites: filteredSites.map((s) => ({
              id: s.id,
              name: s.name,
              health: s.health,
              region: s.region,
              alerts: s.alerts,
              favorite: isSiteFavorite(s),
            })),
          },
          actions: {
            setView: (next: unknown) => {
              if (next !== 'list' && next !== 'map') {
                throw new Error(
                  `Unknown site overview view "${String(next ?? '')}". Expected "list" or "map".`,
                );
              }
              setCurrentView(next);
              return next;
            },
            setHealthFilter: (next: unknown) => {
              if (
                next !== 'all' &&
                next !== 'good' &&
                next !== 'fair' &&
                next !== 'poor' &&
                next !== 'no-data'
              ) {
                throw new Error(
                  `Unknown health filter "${String(next ?? '')}". Expected "all", "good", "fair", "poor", or "no-data".`,
                );
              }
              setCurrentHealth(next);
              return next;
            },
            setSearch: (next: unknown) => {
              const str = String(next ?? '');
              setCurrentSearch(str);
              return str;
            },
            setFavorite: (payload: unknown) => {
              if (typeof payload !== 'object' || payload === null) {
                throw new Error('Expected payload { id, favorite } for setFavorite.');
              }
              const { id, name, favorite } = payload as {
                id?: unknown;
                name?: unknown;
                favorite?: unknown;
              };
              const needle = String(id ?? name ?? '').trim().toLowerCase();
              if (!needle) {
                throw new Error('Missing site id or name for setFavorite.');
              }
              if (typeof favorite !== 'boolean') {
                throw new Error('Expected boolean `favorite` for setFavorite.');
              }
              const match = sites.find(
                (s) => s.id.toLowerCase() === needle || s.name.toLowerCase() === needle,
              );
              if (!match) {
                throw new Error(`Unknown site "${String(id ?? name ?? '')}".`);
              }
              setSiteFavorite(match, favorite);
              return { id: match.id, favorite };
            },
            toggleFavorite: (siteIdOrName: unknown) => {
              const key = String(siteIdOrName ?? '').trim().toLowerCase();
              const match = key
                ? sites.find(
                    (s) => s.id.toLowerCase() === key || s.name.toLowerCase() === key,
                  )
                : undefined;
              if (!match) {
                throw new Error(`Unknown site "${String(siteIdOrName ?? '')}".`);
              }
              const favorite = handleToggleFavorite(match);
              return { id: match.id, favorite };
            },
            selectSite: (siteId: unknown) => {
              const rawId =
                typeof siteId === 'object' && siteId !== null && ('id' in siteId || 'name' in siteId)
                  ? String(
                      (siteId as { id?: unknown; name?: unknown }).id ??
                        (siteId as { name?: unknown }).name ??
                        '',
                    )
                  : typeof siteId === 'string'
                    ? siteId
                    : '';
              const key = rawId.trim().toLowerCase();
              const match = key
                ? sites.find(
                    (s) => s.id.toLowerCase() === key || s.name.toLowerCase() === key,
                  )
                : undefined;
              if (!match) {
                throw new Error(`Unknown site "${rawId}".`);
              }
              onSelectSite?.(match);
              return {
                ok: true,
                handled: Boolean(onSelectSite),
                id: match.id,
                name: match.name,
              };
            },
          },
        }
      : null,
  );

  const columns = useMemo<STableProps<SCentralSiteRow>['columns']>(() => {
    const baseCols: NonNullable<STableProps<SCentralSiteRow>['columns']> = [
      {
        title: <span className="sr-only">Favorite</span>,
        key: 'favorite',
        width: 48,
        align: 'center',
        render: (_, site) => {
          const fav = isSiteFavorite(site);
          return (
            <button
              type="button"
              aria-label={
                fav
                  ? `Remove ${site.name} from favorites`
                  : `Add ${site.name} to favorites`
              }
              onClick={(e) => {
                e.stopPropagation();
                handleToggleFavorite(site);
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-text-tertiary)] transition-colors hover:bg-[var(--omada-bg-field-hover)] hover:text-[var(--omada-text-primary)]"
            >
              <Star
                size={15}
                className={
                  fav
                    ? 'fill-[var(--omada-color-warning-minor)] text-[var(--omada-color-warning-minor)]'
                    : ''
                }
              />
            </button>
          );
        },
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        width: 140,
        render: (_, site) => (
          <button
            type="button"
            title={site.name}
            onClick={() => onSelectSite?.(site)}
            className="max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left font-medium text-[var(--omada-link)] hover:text-[var(--omada-link-hover)] hover:underline"
          >
            {site.name}
          </button>
        ),
      },
      {
        title: 'Template',
        dataIndex: 'template',
        key: 'template',
        width: 110,
        render: (val: string | undefined) => (
          <span className="text-[var(--omada-text-secondary)]">{val || '--'}</span>
        ),
      },
      {
        title: 'Health',
        dataIndex: 'health',
        key: 'health',
        width: 112,
        render: (val: SCentralSiteHealth) => {
          const meta = HEALTH_META[val] ?? HEALTH_META['no-data'];
          return (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--omada-text-primary)]">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: meta.color }}
              />
              <span>{meta.label}</span>
            </span>
          );
        },
      },
      {
        title: 'Country/Region',
        dataIndex: 'region',
        key: 'region',
        width: 136,
      },
      {
        title: 'Alerts',
        dataIndex: 'alerts',
        key: 'alerts',
        width: 84,
        render: (val: number) => (
          <span
            className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-medium tabular-nums ${
              val > 0
                ? 'bg-[var(--omada-color-error-bg)] text-[var(--omada-color-error-text)]'
                : 'bg-[var(--omada-bg-field)] text-[var(--omada-text-secondary)]'
            }`}
          >
            {val}
          </span>
        ),
      },
      {
        title: 'Gateway',
        key: 'gateway',
        width: 90,
        render: (_, site) =>
          site.hasGateway ? (
            <span className="inline-flex items-center text-[var(--omada-text-primary)]">
              <Globe size={15} role="img" aria-label="Gateway configured" />
            </span>
          ) : (
            <span className="text-[var(--omada-text-tertiary)]">/</span>
          ),
      },
      {
        title: 'Switches',
        key: 'switches',
        width: 100,
        render: (_, site) => renderTriplet(site.switches),
      },
      {
        title: 'APs',
        key: 'aps',
        width: 100,
        render: (_, site) => renderTriplet(site.aps),
      },
    ];

    if (mode === 'central') {
      baseCols.push({
        title: 'Surveillance Devices',
        key: 'cameras',
        width: 150,
        render: (_, site) => {
          if (!site.cameras) {
            return <span className="text-[var(--omada-text-tertiary)]">--</span>;
          }
          const summary = `${site.cameras[0]} online, ${site.cameras[1]} offline`;
          return (
            <span title={summary} className="inline-flex items-center gap-1 tabular-nums text-[13px]">
              <span aria-hidden="true" className="inline-flex items-center gap-1">
                <span className="text-[var(--omada-text-primary)]">{site.cameras[0]}</span>
                <span className="text-[var(--omada-text-secondary)]">/</span>
                <span
                  className={
                    site.cameras[1] > 0
                      ? 'text-[var(--omada-color-error-text)]'
                      : 'text-[var(--omada-text-secondary)]'
                  }
                >
                  {site.cameras[1]}
                </span>
              </span>
              <span className="sr-only">{summary}</span>
            </span>
          );
        },
      });
    }

    baseCols.push(
      {
        title: 'Clients',
        dataIndex: 'clients',
        key: 'clients',
        width: 90,
        render: (val: number | undefined) => (
          <span className="tabular-nums text-[var(--omada-text-secondary)]">
            {val ?? 0}
          </span>
        ),
      },
      {
        title: 'Action',
        key: 'action',
        width: mode === 'central' ? 148 : 124,
        fixed: 'right',
        render: (_, site) => (
          <div className="flex items-center gap-1">
            <Tooltip title="Edit Site">
              <button
                type="button"
                aria-label={`Edit ${site.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSite?.(site);
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-brand-text)] transition-colors hover:bg-[var(--omada-brand-bg-subtlest)]"
              >
                <Edit3 size={14} />
              </button>
            </Tooltip>
            <Tooltip title="Launch Network">
              <button
                type="button"
                aria-label={`Launch Network for ${site.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onLaunchSiteService?.(site, 'network');
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-brand-text)] transition-colors hover:bg-[var(--omada-brand-bg-subtlest)]"
              >
                <NetworkServiceSvg size={15} />
              </button>
            </Tooltip>
            {mode === 'central' ? (
              <Tooltip title="Launch Guard">
                <button
                  type="button"
                  aria-label={`Launch Guard for ${site.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onLaunchSiteService?.(site, 'guard');
                  }}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-brand-text)] transition-colors hover:bg-[var(--omada-brand-bg-subtlest)]"
                >
                  <GuardServiceSvg size={15} />
                </button>
              </Tooltip>
            ) : (
              onCloneSite && (
                <Tooltip title="Clone Site">
                  <button
                    type="button"
                    aria-label={`Clone ${site.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloneSite(site);
                    }}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-brand-text)] transition-colors hover:bg-[var(--omada-brand-bg-subtlest)]"
                  >
                    <Copy size={14} />
                  </button>
                </Tooltip>
              )
            )}
          </div>
        ),
      },
    );

    return baseCols;
  }, [mode, isSiteFavorite, handleToggleFavorite, onLaunchSiteService, onSelectSite, onCloneSite]);

  return (
    <div style={style} className={`space-y-4 ${className}`.trim()}>
      {/* Top Overview Header + Hardware Summary Strip */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-base font-medium leading-6 text-[var(--omada-text-primary)]">
            {resolvedTitle}
          </h2>
          <div className="flex items-center gap-6 text-sm">
            <span className="text-[var(--omada-text-secondary)]">
              Total Sites:{' '}
              <strong className="font-semibold tabular-nums text-[var(--omada-text-primary)]">
                {sites.length}
              </strong>
            </span>
            <span className="text-[var(--omada-text-secondary)]">
              Total Devices:{' '}
              <strong className="font-semibold tabular-nums text-[var(--omada-text-primary)]">
                {totalDevices}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-10 py-1">
          {computedHardwareSummary.map((item) => (
            <div key={item.key} className="flex items-center gap-3">
              <span className="inline-flex shrink-0 items-center justify-center text-[var(--omada-text-primary)]">
                <HardwareGlyph kind={item.kind} />
              </span>
              <div className="space-y-0.5">
                <div className="text-[13px] text-[var(--omada-text-secondary)]">
                  {item.label}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-semibold leading-6 tabular-nums text-[var(--omada-text-primary)]">
                    {item.total}
                  </span>
                  {item.abnormalCount !== undefined && item.abnormalCount > 0 && (
                    <span
                      title={`${item.abnormalCount} abnormal devices`}
                      className="inline-flex h-5 items-center gap-1 rounded-full bg-[var(--omada-color-error-bg)] px-2 text-xs font-medium tabular-nums text-[var(--omada-color-error-text)]"
                    >
                      <AlertTriangle size={11} aria-hidden="true" />
                      <span>{item.abnormalCount}</span>
                      <span className="sr-only"> abnormal devices</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Site List | Site Map Underline Tabs */}
      <STabs
        variant="line"
        activeKey={currentView}
        onChange={(k) => setCurrentView(k as SCentralOverviewTab)}
        items={[
          { key: 'list', label: 'Site List' },
          { key: 'map', label: 'Site Map' },
        ]}
      />

      {/* Search + Segmented Health Filter + Add New Site Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SSearchInput
            value={currentSearch}
            onChange={(e) => setCurrentSearch(e.target.value)}
            placeholder="Search Site Name"
            width={240}
            allowClear
            aria-label="Search sites"
          />
          <SHealthFilterBar
            value={currentHealth}
            onChange={(nextKey) => setCurrentHealth(nextKey as SHealthFilterTone)}
            items={healthFilterItems}
          />
        </div>

        {onAddSite && (
          <SButton variant="primary" icon={<Plus size={15} />} onClick={onAddSite}>
            Add New Site
          </SButton>
        )}
      </div>

      {/* List Table vs Site Map */}
      {currentView === 'list' ? (
        <STable
          rowKey="id"
          dataSource={filteredSites}
          columns={columns}
          pagination={false}
          scroll={{ x: mode === 'central' ? 1320 : 1150 }}
          locale={{ emptyText: <SEmpty description="No matching sites found" /> }}
        />
      ) : (
        <div className="rounded-[8px] border border-[var(--omada-border-divider)] bg-[var(--omada-map-canvas-bg)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--omada-text-secondary)]">
              Global Site Distribution ({filteredSites.length} Sites)
            </span>
            <span className="text-xs text-[var(--omada-text-secondary)]">
              Click a site marker to inspect telemetry
            </span>
          </div>
          <div className="relative h-[280px] w-full overflow-hidden rounded-[6px] border border-[var(--omada-border-divider)] bg-[var(--omada-bg-page)]">
            <svg
              viewBox="0 0 800 280"
              className="h-full w-full"
              role="img"
              aria-label="Global site distribution map"
            >
              <g stroke="var(--omada-border-divider)" strokeWidth="1" opacity="0.6">
                <line x1="0" y1="70" x2="800" y2="70" strokeDasharray="4 4" />
                <line x1="0" y1="140" x2="800" y2="140" strokeDasharray="4 4" />
                <line x1="0" y1="210" x2="800" y2="210" strokeDasharray="4 4" />
                <line x1="200" y1="0" x2="200" y2="280" strokeDasharray="4 4" />
                <line x1="400" y1="0" x2="400" y2="280" strokeDasharray="4 4" />
                <line x1="600" y1="0" x2="600" y2="280" strokeDasharray="4 4" />
              </g>
              <g fill="var(--omada-bg-field)" stroke="var(--omada-border-divider)" strokeWidth="1">
                <rect x="70" y="52" width="170" height="90" rx="18" />
                <rect x="295" y="45" width="150" height="75" rx="16" />
                <rect x="490" y="65" width="210" height="110" rx="22" />
              </g>
            </svg>
            {filteredSites.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--omada-bg-page)]/80">
                <SEmpty description="No matching sites in map view" />
              </div>
            ) : (
              filteredSites.map((site) => {
                const hashed = hashSiteCoordinates(site.id);
                const rawX = site.coordinates?.[0] ?? hashed[0];
                const rawY = site.coordinates?.[1] ?? hashed[1];
                const xPct = Math.min(86, Math.max(14, rawX));
                const yPct = Math.min(86, Math.max(14, rawY));
                const meta = HEALTH_META[site.health] ?? HEALTH_META['no-data'];
                return (
                  <button
                    key={site.id}
                    type="button"
                    aria-label={`${site.name} (${site.region}) — ${meta.label}, ${site.alerts} alerts`}
                    onClick={() => onSelectSite?.(site)}
                    style={{
                      left: `${xPct}%`,
                      top: `${yPct}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute inline-flex max-w-[260px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--omada-text-primary)] shadow-xs transition-transform hover:scale-105"
                  >
                    <MapPin size={12} aria-hidden="true" style={{ color: meta.color }} />
                    <span className="max-w-[140px] truncate">{site.name}</span>
                    <span className="shrink-0 text-[11px] text-[var(--omada-text-secondary)]">
                      ({site.region})
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
