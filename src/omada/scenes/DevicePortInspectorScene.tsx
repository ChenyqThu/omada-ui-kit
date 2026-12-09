import React, { useMemo } from 'react';
import type { ColumnsType } from 'antd/es/table';
import { SProductImage } from '../assets/SProductImage';
import type { OmadaProductName } from '../assets/assetsManifest';
import { SFilterTableBlock } from '../blocks/SFilterTableBlock';
import { SButton } from '../components/SButton';
import { SDescriptions } from '../components/SDescriptions';
import {
  SDevicePortGraphic,
  type DrawerPortItem,
} from '../components/SDevicePortGraphic';
import { SDeviceStatus, type DeviceStatusType } from '../components/SDeviceStatus';
import { STag } from '../components/STag';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type DevicePortInspectorStep = 'inventory' | 'quick-drawer' | 'expanded-ports';

export interface DevicePortInspectorSceneProps extends OmadaSceneBaseProps {
  /** Storyboard step (`'inventory'` | `'quick-drawer'` | `'expanded-ports'`). */
  activeStep?: DevicePortInspectorStep;
  /** Highlighted device row key in the inventory table (defaults to `'sg6654xhp'`). */
  highlightedRowKey?: string;
  /** Highlighted physical port index on `SG6654XHP` (`1..16`). */
  selectedPort?: number;
  /** Explicit open toggle override for the 2-stage inspector drawer. */
  drawerOpen?: boolean;
  /** Explicit 2-stage width preset (`'compact'` `420px` vs `'expanded'` `860px`). */
  drawerStage?: 'compact' | 'expanded';
  /** Continuous `0..1` interpolation progress for zero-flicker Remotion drawer slide & expand scrubbing. */
  drawerProgress?: number;
  /** Active inspector tab (`'overview'` | `'ports'` | `'traffic'`). */
  activeDrawerTab?: 'overview' | 'ports' | 'traffic';
}

interface SceneDeviceRow {
  key: string;
  name: string;
  model: string;
  productSlug: OmadaProductName;
  ip: string;
  status: DeviceStatusType;
  uptime: string;
  clients: number;
}

const INVENTORY_ROWS: SceneDeviceRow[] = [
  {
    key: 'er8411',
    name: 'ER8411-CoreGW',
    model: 'ER8411 v1.0',
    productSlug: 'er8411',
    ip: '10.0.0.1',
    status: 'connected',
    uptime: '42d 18h',
    clients: 0,
  },
  {
    key: 'sg6654xhp',
    name: 'SG6654XHP-Agg01',
    model: 'SG6654XHP v1.0',
    productSlug: 'sg6654xhp',
    ip: '10.0.0.10',
    status: 'connected',
    uptime: '42d 17h',
    clients: 128,
  },
  {
    key: 'eap783',
    name: 'EAP783-Atrium-01',
    model: 'EAP783 (Wi-Fi 7)',
    productSlug: 'eap783',
    ip: '10.0.10.21',
    status: 'connected',
    uptime: '19d 04h',
    clients: 86,
  },
  {
    key: 'ds-p7001-08',
    name: 'DS-P7001-08-OLT',
    model: 'DS-P7001-08 GPON',
    productSlug: 'ds-p7001-08',
    ip: '10.0.0.30',
    status: 'connected',
    uptime: '31d 11h',
    clients: 58,
  },
  {
    key: 'vigi-nvr2016h',
    name: 'VIGI-NVR-SecurityCore',
    model: 'NVR2016H-16MP',
    productSlug: 'vigi-nvr2016h',
    ip: '10.40.0.10',
    status: 'connected',
    uptime: '27d 09h',
    clients: 24,
  },
];

const SWITCH_PORTS: DrawerPortItem[] = [
  { port: 1, name: 'Port 1', linkStatus: '2.5g', isPoe: true, connectionName: 'EAP783-Atrium-01', connectionType: 'ap', connectionProductSlug: 'eap783' },
  { port: 2, name: 'Port 2', linkStatus: '2.5g', isPoe: true, connectionName: 'EAP773-Lobby', connectionType: 'ap', connectionProductSlug: 'eap773' },
  { port: 3, name: 'Port 3', linkStatus: '1000m', isPoe: true, connectionName: 'VIGI-C540-Gate', connectionType: 'client', connectionProductSlug: 'vigi-ipc-c540' },
  { port: 4, name: 'Port 4', linkStatus: '1000m', isPoe: true },
  { port: 5, name: 'Port 5', linkStatus: '2.5g', isPoe: true },
  { port: 6, name: 'Port 6', linkStatus: '1000m' },
  { port: 7, name: 'Port 7', linkStatus: 'disconnected' },
  { port: 8, name: 'Port 8', linkStatus: '100m', isPoe: true },
  { port: 9, name: 'SFP+ 9', linkStatus: '10g', isSfp: true, isUplink: true, connectionName: 'ER8411-CoreGW', connectionType: 'gateway', connectionProductSlug: 'er8411' },
  { port: 10, name: 'SFP+ 10', linkStatus: '10g', isSfp: true, isLag: true, connectionName: 'DS-P7001-08-OLT', connectionType: 'olt', connectionProductSlug: 'ds-p7001-08' },
];

/**
 * Deterministic Omada Controller v6.4 Device Inventory & 2-Stage Switch Port Inspector scene.
 * Supports continuous `drawerProgress` (`0..1`) interpolation so Remotion can scrub drawer opening
 * and `420px <-> 860px` stage expansion smoothly frame-by-frame with zero async portal lag.
 */
export const DevicePortInspectorScene: React.FC<DevicePortInspectorSceneProps> = ({
  agentId,
  activeStep = 'expanded-ports',
  highlightedRowKey = 'sg6654xhp',
  selectedPort = 1,
  drawerOpen,
  drawerStage,
  drawerProgress,
  activeDrawerTab = 'ports',
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const effectiveOpen =
    drawerOpen ?? (drawerProgress !== undefined ? drawerProgress > 0.01 : activeStep !== 'inventory');
  const effectiveStage =
    drawerStage ?? (activeStep === 'expanded-ports' ? 'expanded' : 'compact');
  const clampedProgress =
    drawerProgress !== undefined
      ? Math.max(0, Math.min(1, drawerProgress))
      : effectiveOpen
        ? 1
        : 0;

  const drawerWidthPx =
    effectiveStage === 'expanded'
      ? Math.round(420 + 420 * clampedProgress)
      : 420;
  const translatePct = Math.round((1 - clampedProgress) * 100);

  const columns = useMemo<ColumnsType<SceneDeviceRow>>(
    () => [
      {
        title: 'Device Name',
        dataIndex: 'name',
        key: 'name',
        render: (name: string, row) => (
          <div
            data-reel-anchor={`port-inspector.row.${row.key}`}
            className="flex items-center gap-2.5"
          >
            <SProductImage name={row.productSlug} size={28} />
            <div>
              <div className="font-medium text-[var(--omada-text-primary)]">{name}</div>
              <div className="text-[11px] text-[var(--omada-text-secondary)]">{row.model}</div>
            </div>
          </div>
        ),
      },
      {
        title: 'IP Address',
        dataIndex: 'ip',
        key: 'ip',
        render: (ip: string) => <span className="font-mono text-xs tabular-nums">{ip}</span>,
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: DeviceStatusType) => <SDeviceStatus status={status} />,
      },
      {
        title: 'Clients',
        dataIndex: 'clients',
        key: 'clients',
        render: (c: number) => <span className="tabular-nums">{c}</span>,
      },
      {
        title: 'Uptime',
        dataIndex: 'uptime',
        key: 'uptime',
        render: (u: string) => <span className="tabular-nums">{u}</span>,
      },
    ],
    [],
  );

  const tableFocus = getReelFocusProps('port-inspector.table', focusRegion);
  const drawerFocus = getReelFocusProps('port-inspector.drawer', focusRegion);
  const portGraphicFocus = getReelFocusProps('port-inspector.port-graphic', focusRegion);
  const stageBtnFocus = getReelFocusProps('port-inspector.stage-toggle', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="device-port-inspector"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="devices"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div
        className="relative min-h-[540px] overflow-hidden"
        data-agent-scene={agentId ?? 'scene.devicePortInspector'}
      >
        <div {...tableFocus}>
          <SFilterTableBlock
            title="Managed Devices"
            subtitle="Omada Controller v6.4 unified Gateway, Switch, Wi-Fi 7 AP, GPON OLT, and VIGI inventory"
            clearQuickDrawer={false}
            tableProps={{
              rowKey: 'key',
              columns,
              dataSource: INVENTORY_ROWS,
              pagination: false,
              rowClassName: (record) =>
                record.key === highlightedRowKey
                  ? 'bg-[var(--omada-brand-bg-subtlest)]'
                  : '',
            }}
          />
        </div>

        {effectiveOpen && (
          <aside
            aria-label="SG6654XHP 2-stage port inspector drawer"
            {...drawerFocus}
            className="absolute inset-y-0 right-0 z-20 flex flex-col border-l border-[var(--omada-border-divider)] bg-[var(--omada-bg-overlay)]"
            style={{
              width: `${drawerWidthPx}px`,
              maxWidth: '100%',
              transform: `translateX(${translatePct}%)`,
              boxShadow: 'var(--omada-shadow-drawer)',
              ...drawerFocus.style,
            }}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--omada-border-divider)] px-5 py-4">
              <div className="flex items-center gap-3">
                <SProductImage name="sg6654xhp" size={34} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--omada-text-primary)]">
                      SG6654XHP-Agg01
                    </span>
                    <SDeviceStatus status="connected" />
                  </div>
                  <div className="text-xs text-[var(--omada-text-secondary)] tabular-nums">
                    10.0.0.10 · PoE Budget 342W / 1440W · Stage: {effectiveStage}
                  </div>
                </div>
              </div>
              <div {...stageBtnFocus}>
                <SButton variant="secondary" size="small">
                  {effectiveStage === 'expanded' ? 'Compact View' : 'Manage Device'}
                </SButton>
              </div>
            </div>

            <div className="flex items-center gap-2 border-b border-[var(--omada-border-divider)] px-5 py-2 text-xs">
              {(['overview', 'ports', 'traffic'] as const).map((tab) => (
                <STag key={tab} color={activeDrawerTab === tab ? 'green' : 'grey'}>
                  {tab === 'overview' ? 'Overview' : tab === 'ports' ? 'Ports (54)' : 'Traffic'}
                </STag>
              ))}
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
              <div {...portGraphicFocus}>
                <SDevicePortGraphic
                  ports={SWITCH_PORTS}
                  mode={effectiveStage === 'expanded' ? 'full' : 'compact'}
                  showConnectedDevices={effectiveStage === 'expanded'}
                  showLegend={effectiveStage === 'expanded'}
                  selectedPort={selectedPort}
                />
              </div>
              <SDescriptions
                column={effectiveStage === 'expanded' ? 2 : 1}
                items={[
                  { key: 'model', label: 'Model', children: 'SG6654XHP v1.0 (L3 Managed)' },
                  { key: 'selected', label: 'Selected Port', children: `Port ${selectedPort} · 2.5G PoE++ (28.4 W)` },
                  { key: 'uplink', label: 'SFP+ Uplink', children: 'Port 9 · 10 Gbps → ER8411-CoreGW' },
                  { key: 'firmware', label: 'Firmware', children: '6.4.0 Build 20261201' },
                ]}
              />
            </div>
          </aside>
        )}
      </div>
    </SceneShellWrapper>
  );
};
