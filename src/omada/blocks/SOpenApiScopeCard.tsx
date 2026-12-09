import React, { useMemo } from 'react';
import { OMADA_SECRET_MASK, useOmadaAgentControl } from '../agent';
import { SIcon } from '../assets/SIcon';
import { useControllableState } from '../behaviors';
import { SButton } from '../components/SButton';
import { SProgress } from '../components/SProgress';
import { SSwitch } from '../components/SSwitch';
import { STag } from '../components/STag';

export type SOpenApiMode = 'api-key' | 'client-credentials' | 'auth-code';
export type SOpenApiAccessLevel = 'full-access' | 'view-only' | 'disabled';

export interface SOpenApiModuleScope {
  key: string;
  module: string;
  access: SOpenApiAccessLevel;
  description?: string;
}

export interface SOpenApiScopeCardProps {
  /** Optional Agent Bridge control identifier. Secret values are always redacted as `[REDACTED]`. */
  agentId?: string;
  /** Registered OpenAPI application name. */
  appName: string;
  /** Authentication credential mode from Omada 6.4 OpenAPI (`api-key` | `client-credentials` | `auth-code`). */
  mode?: SOpenApiMode;
  /** Public application / client identifier. */
  clientId: string;
  /** Masked visual preview of the API Key or Client Secret (never plaintext in Agent Bridge). */
  apiKeyPreview?: string;
  /** Optional raw secret value; strictly masked as `[REDACTED]` in UI and Agent Bridge snapshots. */
  secretValue?: string;
  /** Credential validity period label (e.g. `'90 Days'`, `'1 Year'`, `'Permanent'`). */
  validity?: 'Permanent' | '30 Days' | '90 Days' | '180 Days' | '1 Year';
  /** Controlled active/enabled state of the OpenAPI credential. */
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  /** Daily API calls consumed (UTC window). */
  dailyCallsUsed?: number;
  /** Daily API calls quota limit (UTC window). */
  dailyCallsLimit?: number;
  /** Per-domain module scopes (`Omada Network`, `Omada Guard`, etc.). */
  scopes?: readonly SOpenApiModuleScope[];
  /** Invoked when a scope access level is cycled or changed. */
  onScopeChange?: (scopeKey: string, nextAccess: SOpenApiAccessLevel) => void;
  /** Invoked when clicking `Rotate Credential`. */
  onRotateKey?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_SCOPES: readonly SOpenApiModuleScope[] = [
  {
    key: 'network',
    module: 'Omada Network',
    access: 'full-access',
    description: 'Sites, Devices, Clients, WLAN & ACL automation endpoints',
  },
  {
    key: 'guard',
    module: 'Omada Guard',
    access: 'view-only',
    description: 'VIGI IPC/NVR inventory, stream health & surveillance alerts',
  },
];

const MODE_LABELS: Record<SOpenApiMode, string> = {
  'api-key': 'API Key Mode',
  'client-credentials': 'Client Mode',
  'auth-code': 'Authorization Code Mode',
};

const ACCESS_META: Record<
  SOpenApiAccessLevel,
  { label: string; color: 'green' | 'blue' | 'grey' }
> = {
  'full-access': { label: 'Full Access', color: 'green' },
  'view-only': { label: 'View Only', color: 'blue' },
  disabled: { label: 'Disabled', color: 'grey' },
};

const ACCESS_CYCLE: readonly SOpenApiAccessLevel[] = ['full-access', 'view-only', 'disabled'];

/**
 * Omada Controller v6.4 OpenAPI Credential & Application Scope Card (`remote/openapi`).
 * Displays credential mode, masked secret preview, daily UTC API call quota, and per-module
 * (`Omada Network` / `Omada Guard`) permission scopes with strict `[REDACTED]` Agent Bridge safety.
 */
export const SOpenApiScopeCard: React.FC<SOpenApiScopeCardProps> = ({
  agentId,
  appName,
  mode = 'api-key',
  clientId,
  apiKeyPreview = 'omk_live_••••••••••••••••9f4a',
  secretValue,
  validity = '90 Days',
  enabled,
  defaultEnabled = true,
  onEnabledChange,
  dailyCallsUsed = 18420,
  dailyCallsLimit = 50000,
  scopes = DEFAULT_SCOPES,
  onScopeChange,
  onRotateKey,
  className = '',
  style,
}) => {
  const [isEnabled, setIsEnabled] = useControllableState<boolean>({
    value: enabled,
    defaultValue: defaultEnabled,
    onChange: onEnabledChange,
  });

  const [internalScopes, setInternalScopes] = useControllableState<readonly SOpenApiModuleScope[]>({
    value: onScopeChange ? scopes : undefined,
    defaultValue: scopes,
  });

  const activeScopes = onScopeChange ? scopes : internalScopes;

  const usagePct = useMemo(() => {
    if (dailyCallsLimit <= 0) return 0;
    return Math.min(100, Math.round((dailyCallsUsed / dailyCallsLimit) * 100));
  }, [dailyCallsUsed, dailyCallsLimit]);

  const handleScopeSelect = (scopeKey: string, nextAccess: SOpenApiAccessLevel) => {
    if (onScopeChange) {
      onScopeChange(scopeKey, nextAccess);
    } else {
      setInternalScopes(
        activeScopes.map((s) => (s.key === scopeKey ? { ...s, access: nextAccess } : s)),
      );
    }
  };

  useOmadaAgentControl(
    agentId
      ? {
          id: agentId,
          kind: 'custom',
          label: appName,
          value: {
            enabled: isEnabled,
            mode,
            validity,
            secret: secretValue !== undefined || apiKeyPreview ? OMADA_SECRET_MASK : OMADA_SECRET_MASK,
            scopes: activeScopes.map((s) => ({ key: s.key, access: s.access })),
          },
          meta: {
            clientId,
            dailyCallsUsed,
            dailyCallsLimit,
            secretStatus: OMADA_SECRET_MASK,
          },
          actions: {
            setEnabled: (next: unknown) => {
              const boolVal = Boolean(next);
              setIsEnabled(boolVal);
              return { enabled: boolVal };
            },
            setScopeAccess: (payload: unknown) => {
              if (payload && typeof payload === 'object') {
                const { scopeKey, access } = payload as {
                  scopeKey?: string;
                  access?: SOpenApiAccessLevel;
                };
                if (scopeKey && access && ACCESS_CYCLE.includes(access)) {
                  handleScopeSelect(scopeKey, access);
                  return { scopeKey, access };
                }
              }
              return { ok: false };
            },
            rotateKey: () => {
              onRotateKey?.();
              return { rotated: true, secret: OMADA_SECRET_MASK };
            },
          },
        }
      : null,
  );

  return (
    <section
      aria-label={`${appName} OpenAPI credential`}
      data-reel-anchor="openapi-scope-card"
      className={`flex flex-col gap-4 rounded-lg border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] p-5 text-[var(--omada-text-primary)] ${className}`.trim()}
      style={style}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--omada-brand-bg-subtlest)] text-[var(--omada-brand-text)]">
            <SIcon name="network-fill" size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="m-0 truncate text-sm font-semibold text-[var(--omada-text-primary)]">
                {appName}
              </h3>
              <STag color="green">{MODE_LABELS[mode]}</STag>
              <STag color="grey">{validity}</STag>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-[var(--omada-text-secondary)]">
              <span className="font-mono">Client ID: {clientId}</span>
              <span className="font-mono" data-testid="openapi-masked-key">
                Key: {secretValue ? OMADA_SECRET_MASK : apiKeyPreview}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SSwitch
            checked={isEnabled}
            onChange={(checked) => setIsEnabled(checked)}
            aria-label={`Enable ${appName} OpenAPI access`}
          />
          {onRotateKey && (
            <SButton variant="secondary" size="small" onClick={onRotateKey}>
              Rotate Key
            </SButton>
          )}
        </div>
      </div>

      <div className="rounded-md bg-[var(--omada-bg-field)] px-3.5 py-2.5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--omada-text-secondary)]">
            API Calls Per Day (UTC)
          </span>
          <span className="font-semibold text-[var(--omada-text-primary)] tabular-nums">
            {dailyCallsUsed.toLocaleString()} / {dailyCallsLimit.toLocaleString()} ({usagePct}%)
          </span>
        </div>
        <SProgress
          percent={usagePct}
          status={usagePct >= 90 ? 'warning' : 'normal'}
          showInfo={false}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold text-[var(--omada-text-secondary)]">
          Application Scopes
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {activeScopes.map((scope) => {
            const meta = ACCESS_META[scope.access];
            const nextIdx = (ACCESS_CYCLE.indexOf(scope.access) + 1) % ACCESS_CYCLE.length;
            const nextAccess = ACCESS_CYCLE[nextIdx];
            return (
              <div
                key={scope.key}
                data-reel-anchor={`openapi.scope.${scope.key}`}
                className="flex items-center justify-between gap-3 rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--omada-text-primary)]">
                    <SIcon
                      name={scope.key === 'guard' ? 'vms-fill' : 'network-fill'}
                      size={14}
                      color="var(--omada-brand-text)"
                    />
                    <span className="truncate">{scope.module}</span>
                  </div>
                  {scope.description && (
                    <div className="mt-0.5 truncate text-[11px] text-[var(--omada-text-secondary)]">
                      {scope.description}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!isEnabled}
                  aria-label={`Change ${scope.module} access level from ${meta.label}`}
                  onClick={() => handleScopeSelect(scope.key, nextAccess)}
                  className="shrink-0 cursor-pointer border-0 bg-transparent p-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <STag color={meta.color}>{meta.label}</STag>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
