import React, { useMemo } from 'react';
import type { ColumnsType } from 'antd/es/table';
import { SProductImage } from '../assets/SProductImage';
import { SCard } from '../components/SCard';
import { SDeviceStatus, type DeviceStatusType } from '../components/SDeviceStatus';
import {
  SOltPonOverview,
  type SOltPonPortRecord,
} from '../components/SOltPonOverview';
import { STable } from '../components/STable';
import { STag } from '../components/STag';
import { SPageHeader } from '../layout/SPageHeader';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type OltPonManagementStep =
  | 'overview'
  | 'attenuation-warning'
  | 'onu-detail'
  | 'balanced';

export interface OltPonManagementSceneProps extends OmadaSceneBaseProps {
  /** Storyboard step (`'overview'` | `'attenuation-warning'` | `'onu-detail'` | `'balanced'`). */
  activeStep?: OltPonManagementStep;
  /** Controlled active PON port ID (`'pon-0-1' | 'pon-0-2' | 'pon-0-3' | 'pon-0-4'`). */
  selectedPortId?: string;
  /** Highlighted ONU row key in the ONU inventory table. */
  highlightedRowKey?: string;
}

interface OnuRow {
  key: string;
  name: string;
  serial: string;
  ponPort: string;
  distanceKm: number;
  rxPowerDbm: number;
  txPowerDbm: number;
  status: DeviceStatusType;
  profile: string;
}

/**
 * Deterministic Omada Controller v6.4 GPON / XGS-PON OLT & ONU Optical Power Management scene.
 */
export const OltPonManagementScene: React.FC<OltPonManagementSceneProps> = ({
  agentId,
  activeStep = 'attenuation-warning',
  selectedPortId,
  highlightedRowKey = 'onu-floor3-xgs',
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const effectivePortId =
    selectedPortId ??
    (activeStep === 'attenuation-warning' ? 'pon-0-3' : 'pon-0-1');

  const ports = useMemo<SOltPonPortRecord[]>(
    () => [
      {
        id: 'pon-0-1',
        label: 'GPON 0/1',
        protocol: 'GPON',
        splitterRatio: '1:64',
        onlineOnus: 58,
        totalOnus: 64,
        txPowerDbm: 4.2,
        rxPowerDbm: -17.4,
        temperatureC: 41.2,
        voltageV: 3.31,
        biasCurrentMa: 18.6,
        distanceKm: 3.8,
        status: 'active',
      },
      {
        id: 'pon-0-2',
        label: 'GPON 0/2',
        protocol: 'GPON',
        splitterRatio: '1:64',
        onlineOnus: 62,
        totalOnus: 64,
        txPowerDbm: 4.1,
        rxPowerDbm: -18.2,
        temperatureC: 41.8,
        voltageV: 3.3,
        biasCurrentMa: 19.0,
        distanceKm: 4.1,
        status: 'active',
      },
      {
        id: 'pon-0-3',
        label: 'XGS-PON 0/3',
        protocol: 'XGS-PON',
        splitterRatio: '1:128',
        onlineOnus: activeStep === 'balanced' ? 102 : 94,
        totalOnus: 102,
        txPowerDbm: 5.4,
        rxPowerDbm: activeStep === 'balanced' ? -16.8 : -26.4,
        temperatureC: activeStep === 'balanced' ? 43.2 : 48.1,
        voltageV: 3.29,
        biasCurrentMa: activeStep === 'balanced' ? 21.0 : 26.8,
        distanceKm: 8.2,
        status: activeStep === 'balanced' ? 'active' : 'warning',
      },
      {
        id: 'pon-0-4',
        label: 'XGS-PON 0/4',
        protocol: 'XGS-PON',
        splitterRatio: '1:128',
        onlineOnus: 112,
        totalOnus: 116,
        txPowerDbm: 5.5,
        rxPowerDbm: -14.8,
        temperatureC: 42.5,
        voltageV: 3.31,
        biasCurrentMa: 20.9,
        distanceKm: 2.1,
        status: 'active',
      },
    ],
    [activeStep],
  );

  const onuRows = useMemo<OnuRow[]>(
    () => [
      {
        key: 'onu-lobby-g3v',
        name: 'ONU-Lobby-G3v',
        serial: 'TPLG94A18F01',
        ponPort: 'GPON 0/1',
        distanceKm: 1.4,
        rxPowerDbm: -15.2,
        txPowerDbm: 2.1,
        status: 'connected',
        profile: 'Enterprise-1G-Data',
      },
      {
        key: 'onu-floor3-xgs',
        name: 'ONU-Floor3-XGS',
        serial: 'TPLG94A18F19',
        ponPort: 'XGS-PON 0/3',
        distanceKm: 8.2,
        rxPowerDbm: activeStep === 'balanced' ? -16.8 : -26.4,
        txPowerDbm: 2.8,
        status: activeStep === 'balanced' ? 'connected' : 'heartbeat-missed',
        profile: 'Fiber-10G-Trunk',
      },
      {
        key: 'onu-warehouse-08',
        name: 'ONU-Warehouse-08',
        serial: 'TPLG94A18F42',
        ponPort: 'GPON 0/2',
        distanceKm: 4.1,
        rxPowerDbm: -18.6,
        txPowerDbm: 2.4,
        status: 'connected',
        profile: 'Campus-VoIP-Data',
      },
    ],
    [activeStep],
  );

  const onuColumns = useMemo<ColumnsType<OnuRow>>(
    () => [
      {
        title: 'ONU Terminal',
        dataIndex: 'name',
        key: 'name',
        render: (name: string, row) => (
          <div className="flex items-center gap-2.5">
            <SProductImage name="onu-xn020-g3v" size={26} />
            <div>
              <div className="font-medium text-[var(--omada-text-primary)]">{name}</div>
              <div className="font-mono text-[11px] text-[var(--omada-text-secondary)]">{row.serial}</div>
            </div>
          </div>
        ),
      },
      { title: 'PON Port', dataIndex: 'ponPort', key: 'ponPort' },
      {
        title: 'Distance',
        dataIndex: 'distanceKm',
        key: 'distanceKm',
        render: (v: number) => <span className="tabular-nums">{v.toFixed(1)} km</span>,
      },
      {
        title: 'Rx Optical Power',
        dataIndex: 'rxPowerDbm',
        key: 'rxPowerDbm',
        render: (v: number) => (
          <STag color={v < -25 ? 'orange' : 'green'}>
            <span className="tabular-nums">{v.toFixed(1)} dBm</span>
          </STag>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (s: DeviceStatusType) => <SDeviceStatus status={s} />,
      },
      { title: 'Line Profile', dataIndex: 'profile', key: 'profile' },
    ],
    [],
  );

  const overviewFocus = getReelFocusProps('olt-pon.overview', focusRegion);
  const rulerFocus = getReelFocusProps('olt-pon.dbm-ruler', focusRegion);
  const gridFocus = getReelFocusProps('olt-pon.port-grid', focusRegion);
  const tableFocus = getReelFocusProps('olt-pon.onu-table', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="olt-pon-management"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="devices"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div className="flex flex-col gap-4" data-agent-scene={agentId ?? 'scene.oltPonManagement'}>
        <SPageHeader
          title="Optical Network · GPON & XGS-PON OLT Management"
          description="Unified v6.4 PON splitter ratio visibility, DDM optical attenuation ruler, and ONU fleet diagnostics"
          extra={
            <STag color={activeStep === 'attenuation-warning' ? 'orange' : 'green'}>
              {activeStep === 'attenuation-warning'
                ? 'XGS-PON 0/3 Attenuation Alert (-26.4 dBm)'
                : 'All 4 PON Ports Balanced'}
            </STag>
          }
        />

        <div {...overviewFocus}>
          <div {...gridFocus}>
            <SOltPonOverview
              agentId={agentId ? `${agentId}.olt` : undefined}
              oltName="Core-OLT-DS-P7001-08"
              oltModel="DS-P7001-08 / XGS-PON"
              productSlug="ds-p7001-08"
              ports={ports}
              selectedPortId={effectivePortId}
            />
          </div>
          <div
            {...rulerFocus}
            className="mt-2 flex items-center justify-between rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-surface)] px-4 py-2 text-xs text-[var(--omada-text-secondary)] tabular-nums"
          >
            <span>Optical Attenuation Operating Window: -25.0 dBm to -8.0 dBm (GPON / XGS-PON Class C+)</span>
            <strong className="text-[var(--omada-brand-text)]">
              Active Port: {effectivePortId.toUpperCase()}
            </strong>
          </div>
        </div>

        <div {...tableFocus}>
          <SCard title="Connected ONU Terminals (XN020-G3v)">
            <STable
              rowKey="key"
              columns={onuColumns}
              dataSource={onuRows}
              pagination={false}
              rowClassName={(r) =>
                r.key === highlightedRowKey ? 'bg-[var(--omada-brand-bg-subtlest)]' : ''
              }
            />
          </SCard>
        </div>
      </div>
    </SceneShellWrapper>
  );
};
