import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dropdown, Tooltip, type MenuProps } from 'antd';
import {
  AlertTriangle,
  LayoutGrid,
  List,
  MoreVertical,
  Plus,
  Star,
} from 'lucide-react';
import { useOmadaAgentControl } from '../agent';
import { useControllableState } from '../behaviors';
import { SButton } from '../components/SButton';
import { SEmpty } from '../components/SEmpty';
import { SSearchInput } from '../components/SInput';
import { STable, type STableProps } from '../components/STable';
import { STag } from '../components/STag';
import {
  CentralServiceSvg,
  GuardServiceSvg,
  NetworkServiceSvg,
} from '../icons/OmadaLogo';

export type SCloudServiceKey = 'central' | 'network' | 'guard';
export type SCloudOrgTier = 'Standard' | 'Essentials' | 'Pro';
export type SCloudOrgViewMode = 'card' | 'table';

export interface SCloudOrgItem {
  id: string;
  name: string;
  tier: SCloudOrgTier;
  isMsp?: boolean;
  region?: string;
  scenario?: string;
  customersCount?: number | null;
  sitesCount?: number | null;
  devicesCount?: number | null;
  alertDevicesCount?: number;
  alertsCount?: number | null;
  services: readonly SCloudServiceKey[];
  favorite?: boolean;
  offline?: boolean;
  version?: string;
}

export interface SCloudOrgManagerBlockProps {
  /** Optional deterministic Agent Bridge control ID. */
  agentId?: string;
  /** Cloud organizations / controllers displayed in Card and Table views. */
  organizations: readonly SCloudOrgItem[];
  /** Controlled view mode (`card` | `table`). */
  viewMode?: SCloudOrgViewMode;
  defaultViewMode?: SCloudOrgViewMode;
  onViewModeChange?: (mode: SCloudOrgViewMode) => void;
  /** Controlled search keyword. */
  searchValue?: string;
  defaultSearchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  addLabel?: string;
  onAddClick?: () => void;
  onLaunchOrg?: (org: SCloudOrgItem, service?: SCloudServiceKey) => void;
  /** Controlled list of favorited organization IDs. */
  favoriteIds?: readonly string[];
  /** Initial list of favorited organization IDs in uncontrolled mode. */
  defaultFavoriteIds?: readonly string[];
  /** Called with the updated list of favorited organization IDs. */
  onFavoriteIdsChange?: (ids: string[]) => void;
  /** Per-item favorite toggle callback (fires in both controlled and uncontrolled modes). */
  onToggleFavorite?: (orgId: string, nextFavorite: boolean) => void;
  onOrgAction?: (
    org: SCloudOrgItem,
    actionKey: 'settings' | 'license' | 'delete',
  ) => void;
  className?: string;
  style?: React.CSSProperties;
}

const SERVICE_LABELS: Record<SCloudServiceKey, string> = {
  central: 'Central',
  network: 'Network',
  guard: 'Guard',
};

function renderServiceIcon(service: SCloudServiceKey, size = 18) {
  if (service === 'guard') return <GuardServiceSvg size={size} />;
  if (service === 'network') return <NetworkServiceSvg size={size} />;
  return <CentralServiceSvg size={size} />;
}

/**
 * Omada Cloud Portal (`#/orgManager`) organization & controller manager block
 * combining search + `+ Add` + Card/Table toggle toolbar, 4-column responsive
 * organization cards with wireframe tier/MSP badges & service quick-launch footers,
 * and dense `40px` tabular inventory view.
 */
export const SCloudOrgManagerBlock: React.FC<SCloudOrgManagerBlockProps> = ({
  agentId,
  organizations,
  viewMode,
  defaultViewMode = 'card',
  onViewModeChange,
  searchValue,
  defaultSearchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search Name',
  addLabel = 'Add',
  onAddClick,
  onLaunchOrg,
  favoriteIds,
  defaultFavoriteIds,
  onFavoriteIdsChange,
  onToggleFavorite,
  onOrgAction,
  className = '',
  style,
}) => {
  const [currentViewMode, setCurrentViewMode] = useControllableState<SCloudOrgViewMode>({
    value: viewMode,
    defaultValue: defaultViewMode,
    onChange: onViewModeChange,
  });

  const [currentSearch, setCurrentSearch] = useControllableState<string>({
    value: searchValue,
    defaultValue: defaultSearchValue,
    onChange: onSearchChange,
  });

  const [uncontrolledFavIds, setUncontrolledFavIds] = useState<readonly string[]>(
    () => defaultFavoriteIds ?? organizations.filter((o) => o.favorite).map((o) => o.id),
  );
  const prevPropFavsRef = useRef<Map<string, boolean>>(
    new Map(organizations.map((o) => [o.id, Boolean(o.favorite)])),
  );

  useEffect(() => {
    const prevMap = prevPropFavsRef.current;
    const nextMap = new Map<string, boolean>();
    const changed = new Map<string, boolean>();
    for (const org of organizations) {
      const fav = Boolean(org.favorite);
      nextMap.set(org.id, fav);
      if (prevMap.has(org.id)) {
        if (prevMap.get(org.id) !== fav) changed.set(org.id, fav);
      } else if (fav) {
        changed.set(org.id, true);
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
  }, [organizations, favoriteIds]);

  const activeFavoriteSet = useMemo(
    () => new Set(favoriteIds ?? uncontrolledFavIds),
    [favoriteIds, uncontrolledFavIds],
  );

  const isOrgFavorite = useCallback(
    (org: SCloudOrgItem) => activeFavoriteSet.has(org.id),
    [activeFavoriteSet],
  );

  const setOrgFavorite = useCallback(
    (org: SCloudOrgItem, nextFav: boolean) => {
      const current = favoriteIds ?? uncontrolledFavIds;
      const nextSet = new Set(current);
      if (nextFav) nextSet.add(org.id);
      else nextSet.delete(org.id);
      const nextList = Array.from(nextSet);
      if (favoriteIds === undefined) {
        setUncontrolledFavIds(nextList);
      }
      onFavoriteIdsChange?.(nextList);
      onToggleFavorite?.(org.id, nextFav);
      return nextFav;
    },
    [favoriteIds, uncontrolledFavIds, onFavoriteIdsChange, onToggleFavorite],
  );

  const handleToggleFavorite = useCallback(
    (org: SCloudOrgItem) => setOrgFavorite(org, !isOrgFavorite(org)),
    [isOrgFavorite, setOrgFavorite],
  );

  const filteredOrgs = useMemo(() => {
    const q = currentSearch.trim().toLowerCase();
    if (!q) return [...organizations];
    return organizations.filter(
      (org) =>
        org.name.toLowerCase().includes(q) || org.tier.toLowerCase().includes(q),
    );
  }, [organizations, currentSearch]);

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: 'Cloud Organization Manager',
          value: {
            viewMode: currentViewMode,
            search: currentSearch,
            totalCount: organizations.length,
            visibleCount: filteredOrgs.length,
          },
          meta: {
            hiddenCount: organizations.length - filteredOrgs.length,
            organizations: filteredOrgs.map((org) => ({
              id: org.id,
              name: org.name,
              tier: org.tier,
              isMsp: Boolean(org.isMsp),
              services: [...org.services],
              favorite: isOrgFavorite(org),
            })),
          },
          actions: {
            setViewMode: (next: unknown) => {
              if (next !== 'card' && next !== 'table') {
                throw new Error(
                  `Unknown view mode "${String(next ?? '')}". Expected "card" or "table".`,
                );
              }
              setCurrentViewMode(next);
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
                throw new Error('Missing organization id or name for setFavorite.');
              }
              if (typeof favorite !== 'boolean') {
                throw new Error('Expected boolean `favorite` for setFavorite.');
              }
              const target = organizations.find(
                (o) => o.id.toLowerCase() === needle || o.name.toLowerCase() === needle,
              );
              if (!target) {
                throw new Error(`Unknown organization "${String(id ?? name ?? '')}".`);
              }
              setOrgFavorite(target, favorite);
              return { id: target.id, favorite };
            },
            toggleFavorite: (orgIdOrName: unknown) => {
              const key = String(orgIdOrName ?? '').trim().toLowerCase();
              const target = key
                ? organizations.find(
                    (o) => o.id.toLowerCase() === key || o.name.toLowerCase() === key,
                  )
                : undefined;
              if (!target) {
                throw new Error(`Unknown organization "${String(orgIdOrName ?? '')}".`);
              }
              const favorite = handleToggleFavorite(target);
              return { id: target.id, favorite };
            },
            launchOrg: (payload: unknown) => {
              const targetId =
                typeof payload === 'object' && payload !== null && ('id' in payload || 'name' in payload)
                  ? String(
                      (payload as { id?: unknown; name?: unknown }).id ??
                        (payload as { name?: unknown }).name ??
                        '',
                    )
                  : typeof payload === 'string'
                    ? payload
                    : '';
              const targetService =
                typeof payload === 'object' && payload !== null && 'service' in payload
                  ? (payload as { service?: unknown }).service
                  : undefined;
              const needle = targetId.trim().toLowerCase();
              const target = needle
                ? organizations.find(
                    (o) => o.id.toLowerCase() === needle || o.name.toLowerCase() === needle,
                  )
                : undefined;
              if (!target) {
                throw new Error(`Unknown organization "${targetId}".`);
              }
              let svc: SCloudServiceKey | undefined;
              if (targetService !== undefined) {
                const svcStr = String(targetService);
                if (
                  (svcStr === 'central' || svcStr === 'network' || svcStr === 'guard') &&
                  target.services.includes(svcStr)
                ) {
                  svc = svcStr;
                } else {
                  throw new Error(
                    `Unsupported service "${svcStr}" for organization "${target.name}". Available: ${target.services.join(', ')}.`,
                  );
                }
              } else {
                svc = target.services[0];
              }
              onLaunchOrg?.(target, svc);
              return {
                ok: true,
                handled: Boolean(onLaunchOrg),
                id: target.id,
                name: target.name,
                service: svc,
              };
            },
          },
        }
      : null,
  );

  const buildMoreMenu = useCallback(
    (org: SCloudOrgItem): MenuProps['items'] => [
      {
        key: 'settings',
        label: 'Organization Settings',
        onClick: () => onOrgAction?.(org, 'settings'),
      },
      {
        key: 'license',
        label: 'Manage Licenses',
        onClick: () => onOrgAction?.(org, 'license'),
      },
      { type: 'divider', key: '__div' },
      {
        key: 'delete',
        label: 'Delete Organization',
        danger: true,
        onClick: () => onOrgAction?.(org, 'delete'),
      },
    ],
    [onOrgAction],
  );

  const columns = useMemo<STableProps<SCloudOrgItem>['columns']>(
    () => [
      {
        title: <span className="sr-only">Favorite</span>,
        key: 'favorite',
        width: 56,
        align: 'center',
        render: (_, org) => {
          const fav = isOrgFavorite(org);
          return (
            <button
              type="button"
              aria-label={
                fav
                  ? `Remove ${org.name} from favorites`
                  : `Add ${org.name} to favorites`
              }
              onClick={(e) => {
                e.stopPropagation();
                handleToggleFavorite(org);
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
        title: <span className="sr-only">Service</span>,
        key: 'icon',
        width: 44,
        align: 'center',
        render: (_, org) => (
          <span className="inline-flex items-center justify-center text-[var(--omada-brand-text)]">
            {renderServiceIcon(org.services[0] ?? 'network', 18)}
          </span>
        ),
      },
      {
        title: 'Organization Name',
        dataIndex: 'name',
        key: 'name',
        width: 240,
        render: (_, org) => (
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              title={org.name}
              onClick={() => onLaunchOrg?.(org, org.services[0])}
              className="min-w-0 cursor-pointer truncate border-0 bg-transparent p-0 text-left font-medium text-[var(--omada-link)] hover:text-[var(--omada-link-hover)] hover:underline"
            >
              {org.name}
            </button>
            {org.offline && <STag color="grey">Offline</STag>}
          </div>
        ),
      },
      {
        title: 'Type',
        key: 'type',
        width: 156,
        render: (_, org) => (
          <div className="flex items-center gap-1.5">
            {org.isMsp && <STag color="green">MSP</STag>}
            <span className="inline-flex h-5 items-center rounded-[3px] border border-[var(--omada-border-strong)] px-1.5 text-xs font-medium text-[var(--omada-text-secondary)]">
              {org.tier}
            </span>
          </div>
        ),
      },
      {
        title: 'Customer Number',
        dataIndex: 'customersCount',
        key: 'customersCount',
        width: 150,
        render: (val: number | null | undefined) => (
          <span className="tabular-nums text-[var(--omada-text-secondary)]">
            {val ?? '--'}
          </span>
        ),
      },
      {
        title: 'Site Number',
        dataIndex: 'sitesCount',
        key: 'sitesCount',
        width: 130,
        render: (val: number | null | undefined) => (
          <span className="tabular-nums text-[var(--omada-text-secondary)]">
            {val ?? '--'}
          </span>
        ),
      },
      {
        title: 'Device Number',
        key: 'devicesCount',
        width: 160,
        render: (_, org) => (
          <div className="inline-flex items-center gap-1.5 tabular-nums">
            {org.alertDevicesCount !== undefined && org.alertDevicesCount > 0 && (
              <span
                title={`${org.alertDevicesCount} abnormal devices`}
                className="inline-flex h-5 items-center gap-1 rounded-full bg-[var(--omada-color-error-bg)] px-2 text-xs font-medium text-[var(--omada-color-error-text)]"
              >
                <AlertTriangle size={11} aria-hidden="true" />
                <span>{org.alertDevicesCount}</span>
                <span className="sr-only"> abnormal devices</span>
              </span>
            )}
            <span className="text-[var(--omada-text-primary)]">
              {org.devicesCount ?? '--'}
            </span>
          </div>
        ),
      },
      {
        title: 'Alert Number',
        dataIndex: 'alertsCount',
        key: 'alertsCount',
        width: 130,
        render: (val: number | null | undefined) => (
          <span className="tabular-nums text-[var(--omada-text-secondary)]">
            {val ?? '--'}
          </span>
        ),
      },
      {
        title: 'Action',
        key: 'action',
        width: 164,
        render: (_, org) => (
          <div className="flex items-center gap-1">
            {org.services.map((svc) => (
              <Tooltip key={svc} title={`Open ${SERVICE_LABELS[svc]}`}>
                <button
                  type="button"
                  aria-label={`Launch ${SERVICE_LABELS[svc]} for ${org.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onLaunchOrg?.(org, svc);
                  }}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field-hover)] hover:text-[var(--omada-brand-text)]"
                >
                  {renderServiceIcon(svc, 16)}
                </button>
              </Tooltip>
            ))}
            <Dropdown
              menu={{ items: buildMoreMenu(org) }}
              trigger={['click']}
              placement="bottomRight"
              classNames={{ root: 'omada-dropdown-root' }}
            >
              <button
                type="button"
                aria-label={`More actions for ${org.name}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-field-hover)] hover:text-[var(--omada-text-primary)]"
              >
                <MoreVertical size={15} />
              </button>
            </Dropdown>
          </div>
        ),
      },
    ],
    [isOrgFavorite, handleToggleFavorite, onLaunchOrg, buildMoreMenu],
  );

  return (
    <div style={style} className={`space-y-4 ${className}`.trim()}>
      {/* Toolbar: Search + Add + Card/Table Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SSearchInput
          value={currentSearch}
          onChange={(e) => setCurrentSearch(e.target.value)}
          placeholder={searchPlaceholder}
          width={260}
          allowClear
          aria-label="Search organizations"
        />

        <div className="flex items-center gap-3">
          {onAddClick && (
            <SButton
              variant="primary"
              icon={<Plus size={15} />}
              onClick={onAddClick}
            >
              {addLabel}
            </SButton>
          )}
          <div
            role="group"
            aria-label="View mode"
            className="inline-flex h-8 items-center gap-0.5 rounded-[4px] bg-[var(--omada-bg-field)] p-1"
          >
            <button
              type="button"
              aria-label="Card view"
              aria-pressed={currentViewMode === 'card'}
              onClick={() => setCurrentViewMode('card')}
              className={`inline-flex h-6 w-10 cursor-pointer items-center justify-center rounded-[2px] transition-colors ${
                currentViewMode === 'card'
                  ? 'bg-[var(--omada-bg-surface)] text-[var(--omada-brand-text)] shadow-2xs'
                  : 'text-[var(--omada-text-secondary)] hover:text-[var(--omada-text-primary)]'
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              aria-label="Table view"
              aria-pressed={currentViewMode === 'table'}
              onClick={() => setCurrentViewMode('table')}
              className={`inline-flex h-6 w-10 cursor-pointer items-center justify-center rounded-[2px] transition-colors ${
                currentViewMode === 'table'
                  ? 'bg-[var(--omada-bg-surface)] text-[var(--omada-brand-text)] shadow-2xs'
                  : 'text-[var(--omada-text-secondary)] hover:text-[var(--omada-text-primary)]'
              }`}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {filteredOrgs.length === 0 ? (
        <div className="rounded-[8px] border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] py-10">
          <SEmpty description="No matching organizations found" />
        </div>
      ) : currentViewMode === 'card' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredOrgs.map((org) => (
            <article
              key={org.id}
              data-org-id={org.id}
              className={`flex min-h-[226px] flex-col justify-between rounded-[8px] border bg-[var(--omada-bg-surface)] transition-shadow hover:shadow-[var(--omada-shadow-popover)] ${
                org.offline
                  ? 'border-dashed border-[var(--omada-border-strong)]'
                  : 'border-[var(--omada-border-divider)]'
              }`}
            >
              <div className="flex flex-1 flex-col gap-3.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onLaunchOrg?.(org, org.services[0])}
                        className="cursor-pointer truncate border-0 bg-transparent p-0 text-left text-[15px] font-semibold leading-[22px] text-[var(--omada-text-primary)] hover:text-[var(--omada-brand-text)]"
                      >
                        {org.name}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {org.isMsp && <STag color="green">MSP</STag>}
                      <span className="inline-flex h-5 items-center rounded-[3px] border border-[var(--omada-border-strong)] px-1.5 text-xs font-medium text-[var(--omada-text-secondary)]">
                        {org.tier}
                      </span>
                      {org.offline && <STag color="grey">Offline</STag>}
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={
                      isOrgFavorite(org)
                        ? `Remove ${org.name} from favorites`
                        : `Add ${org.name} to favorites`
                    }
                    onClick={() => handleToggleFavorite(org)}
                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--omada-text-tertiary)] transition-colors hover:bg-[var(--omada-bg-field-hover)] hover:text-[var(--omada-text-primary)]"
                  >
                    <Star
                      size={16}
                      className={
                        isOrgFavorite(org)
                          ? 'fill-[var(--omada-color-warning-minor)] text-[var(--omada-color-warning-minor)]'
                          : ''
                      }
                    />
                  </button>
                </div>

                <div className="flex flex-col gap-2.5 text-[13px]">
                  {org.isMsp ? (
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--omada-text-secondary)]">Customers</span>
                      <span className="font-medium tabular-nums text-[var(--omada-text-primary)]">
                        {org.customersCount ?? '--'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--omada-text-secondary)]">Sites</span>
                      <span className="font-medium tabular-nums text-[var(--omada-text-primary)]">
                        {org.sitesCount ?? '--'}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-[var(--omada-text-secondary)]">Devices</span>
                    <div className="inline-flex items-center gap-1.5 tabular-nums">
                      {org.alertDevicesCount !== undefined &&
                        org.alertDevicesCount > 0 && (
                          <span
                            title={`${org.alertDevicesCount} abnormal devices`}
                            className="inline-flex h-5 items-center gap-1 rounded-full bg-[var(--omada-color-error-bg)] px-2 text-xs font-medium text-[var(--omada-color-error-text)]"
                          >
                            <AlertTriangle size={11} aria-hidden="true" />
                            <span>{org.alertDevicesCount}</span>
                            <span className="sr-only"> abnormal devices</span>
                          </span>
                        )}
                      <span className="font-medium text-[var(--omada-text-primary)]">
                        {org.devicesCount ?? '--'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[var(--omada-text-secondary)]">Alerts</span>
                    <span className="font-medium tabular-nums text-[var(--omada-text-primary)]">
                      {org.alertsCount ?? '--'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex h-[42px] items-center justify-between rounded-b-[8px] border-t border-[var(--omada-border-divider)] bg-[var(--omada-bg-page)] px-3">
                <div className="flex items-center gap-1.5">
                  {org.services.map((svc) => (
                    <Tooltip key={svc} title={`Open ${SERVICE_LABELS[svc]}`}>
                      <button
                        type="button"
                        aria-label={`Launch ${SERVICE_LABELS[svc]} for ${org.name}`}
                        onClick={() => onLaunchOrg?.(org, svc)}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-surface)] hover:text-[var(--omada-brand-text)]"
                      >
                        {renderServiceIcon(svc, 17)}
                      </button>
                    </Tooltip>
                  ))}
                </div>
                <Dropdown
                  menu={{ items: buildMoreMenu(org) }}
                  trigger={['click']}
                  placement="bottomRight"
                  classNames={{ root: 'omada-dropdown-root' }}
                >
                  <button
                    type="button"
                    aria-label={`More actions for ${org.name}`}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[var(--omada-text-secondary)] transition-colors hover:bg-[var(--omada-bg-surface)] hover:text-[var(--omada-text-primary)]"
                  >
                    <MoreVertical size={15} />
                  </button>
                </Dropdown>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <STable
          rowKey="id"
          dataSource={filteredOrgs}
          columns={columns}
          pagination={false}
          scroll={{ x: 1240 }}
        />
      )}
    </div>
  );
};
