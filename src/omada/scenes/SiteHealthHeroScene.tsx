import React, { useMemo } from 'react';
import { SCard, SKpiCard } from '../components/SCard';
import {
  SChannelUtilization,
  type SChannelBand,
} from '../components/SChannelUtilization';
import { SLineChart } from '../components/SChart';
import {
  SDeviceHealthSummary,
  type DeviceHealthSummaryItem,
} from '../components/SDeviceHealthSummary';
import { SHealthGauge, SHealthRadar } from '../components/SHealthGauge';
import {
  SHealthTrendBar,
  type SHealthTickStatus,
  type SHealthTrendRow,
} from '../components/SHealthTrendBar';
import { STag } from '../components/STag';
import { SPageHeader } from '../layout/SPageHeader';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type SiteHealthHeroStep = 'overview' | 'degraded' | 'optimized';

export interface SiteHealthTelemetrySnapshot {
  score?: number;
  wifi?: number;
  client?: number;
  wan?: number;
  device?: number;
  activeClients?: number;
  wanThroughputMbps?: number;
}

export interface SiteHealthHeroSceneProps extends OmadaSceneBaseProps {
  /** Deterministic storyboard state (`'overview'` | `'degraded'` | `'optimized'`). */
  activeStep?: SiteHealthHeroStep;
  /** Optional explicit override for the 180-degree health score gauge (`0..100`). */
  healthScore?: number;
  /** Active time range pill (`'1D'` | `'1W'` | `'1M'`). */
  timeRange?: '1D' | '1W' | '1M';
  /** Fine-grained numeric overrides for frame-by-frame telemetry scrubbing. */
  telemetrySnapshot?: SiteHealthTelemetrySnapshot;
}

function buildTicks(
  pattern: 'healthy' | 'degraded' | 'recovered',
  count = 48,
): SHealthTickStatus[] {
  return Array.from({ length: count }, (_, idx) => {
    if (pattern === 'degraded' && idx >= count - 14) {
      return idx >= count - 6 ? 'poor' : 'fair';
    }
    if (pattern === 'recovered' && idx >= count - 20 && idx < count - 10) {
      return 'fair';
    }
    return idx % 17 === 0 ? 'fair' : 'good';
  });
}

/**
 * Deterministic Omada Controller v6.4 Site Health Hero Dashboard scene for `omada-reel` and PRD prototypes.
 * Combines 180-degree `SHealthGauge`, 4-axis `SHealthRadar`, 24h `SHealthTrendBar`, 4-domain `SDeviceHealthSummary`
 * (`ER8411`, `SG6654XHP`, `EAP783`, `DS-P7001-08`), multi-band `SChannelUtilization`, and WAN throughput `SLineChart`.
 */
export const SiteHealthHeroScene: React.FC<SiteHealthHeroSceneProps> = ({
  agentId,
  activeStep = 'overview',
  healthScore,
  timeRange = '1D',
  telemetrySnapshot,
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const preset = useMemo(() => {
    if (activeStep === 'degraded') {
      return { score: 71, wifi: 62, client: 74, wan: 86, device: 68, activeClients: 814, wanThroughputMbps: 3420 };
    }
    if (activeStep === 'optimized') {
      return { score: 98, wifi: 97, client: 98, wan: 99, device: 98, activeClients: 964, wanThroughputMbps: 7840 };
    }
    return { score: 92, wifi: 91, client: 93, wan: 95, device: 90, activeClients: 918, wanThroughputMbps: 6180 };
  }, [activeStep]);

  const score = healthScore ?? telemetrySnapshot?.score ?? preset.score;
  const wifi = telemetrySnapshot?.wifi ?? preset.wifi;
  const client = telemetrySnapshot?.client ?? preset.client;
  const wan = telemetrySnapshot?.wan ?? preset.wan;
  const device = telemetrySnapshot?.device ?? preset.device;
  const activeClients = telemetrySnapshot?.activeClients ?? preset.activeClients;
  const wanThroughputMbps = telemetrySnapshot?.wanThroughputMbps ?? preset.wanThroughputMbps;

  const trendRows = useMemo<SHealthTrendRow[]>(() => {
    const mode = activeStep === 'degraded' ? 'degraded' : activeStep === 'optimized' ? 'recovered' : 'healthy';
    return [
      { key: 'device', label: 'Device', ticks: buildTicks(mode) },
      { key: 'client', label: 'Client', ticks: buildTicks(mode) },
      { key: 'wifi', label: 'Wi-Fi', ticks: buildTicks(mode) },
      { key: 'wan', label: 'WAN', ticks: buildTicks('healthy') },
    ];
  }, [activeStep]);

  const deviceSummary = useMemo<DeviceHealthSummaryItem[]>(
    () => [
      {
        key: 'gateway',
        label: 'Gateways (ER8411)',
        icon: 'gateway',
        counts: { good: 2, fair: 0, poor: 0, noData: 0 },
        showBar: true,
      },
      {
        key: 'switch',
        label: 'Switches (SG6654XHP)',
        icon: 'switch',
        counts: activeStep === 'degraded'
          ? { good: 12, fair: 1, poor: 1, noData: 0 }
          : { good: 14, fair: 0, poor: 0, noData: 0 },
        showBar: true,
      },
      {
        key: 'ap',
        label: 'Wi-Fi 7 APs (EAP783)',
        icon: 'ap',
        counts: activeStep === 'degraded'
          ? { good: 29, fair: 5, poor: 2, noData: 0 }
          : { good: 36, fair: 0, poor: 0, noData: 0 },
        showBar: true,
      },
      {
        key: 'olt',
        label: 'GPON OLTs (DS-P7001-08)',
        icon: 'olt',
        counts: { good: 4, fair: 0, poor: 0, noData: 0 },
        showBar: true,
      },
    ],
    [activeStep],
  );

  const channelBands = useMemo<SChannelBand[]>(
    () => [
      {
        key: '2.4g',
        label: '2.4 GHz',
        channels: [
          { channel: 1, utilization: activeStep === 'degraded' ? 78 : 26 },
          { channel: 6, utilization: activeStep === 'degraded' ? 84 : 31 },
          { channel: 11, utilization: activeStep === 'degraded' ? 66 : 22 },
        ],
      },
      {
        key: '5g',
        label: '5 GHz',
        channels: [
          { channel: 36, utilization: activeStep === 'degraded' ? 72 : 28 },
          { channel: 44, utilization: 34 },
          { channel: 100, utilization: activeStep === 'optimized' ? 18 : 42 },
          { channel: 149, utilization: 25 },
        ],
      },
      {
        key: '6g',
        label: '6 GHz (320 MHz)',
        channels: [
          { channel: 37, utilization: 19 },
          { channel: 69, utilization: activeStep === 'optimized' ? 14 : 24 },
          { channel: 101, utilization: 12 },
          { channel: 133, utilization: 16 },
        ],
      },
    ],
    [activeStep],
  );

  const headerFocus = getReelFocusProps('site-health.header', focusRegion);
  const gaugeFocus = getReelFocusProps('site-health.gauge', focusRegion);
  const radarFocus = getReelFocusProps('site-health.radar', focusRegion);
  const trendFocus = getReelFocusProps('site-health.trend', focusRegion);
  const devicesFocus = getReelFocusProps('site-health.devices', focusRegion);
  const spectrumFocus = getReelFocusProps('site-health.spectrum', focusRegion);
  const wanChartFocus = getReelFocusProps('site-health.wan-chart', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="site-health-hero"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="dashboard"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div className="flex flex-col gap-5" data-agent-scene={agentId ?? 'scene.siteHealth'}>
        <div {...headerFocus}>
          <SPageHeader
            title="Site Overview"
            description="Omada Controller v6.4 unified network health, Wi-Fi 7 spectrum, and GPON OLT telemetry"
            extra={
              <div className="flex items-center gap-2">
                <STag color={activeStep === 'degraded' ? 'orange' : 'green'}>
                  {activeStep === 'degraded'
                    ? 'RF Interference Alert'
                    : activeStep === 'optimized'
                      ? 'AI RF Optimized'
                      : 'All Systems Healthy'}
                </STag>
                <STag color="grey">{timeRange} Window</STag>
              </div>
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <SKpiCard
            title="Network Health"
            value={`${score}`}
            meta={activeStep === 'optimized' ? '+6 pts after AI RF' : 'Target >= 90'}
          />
          <SKpiCard
            title="Managed Devices"
            value="56"
            meta="2 GW · 14 SW · 36 AP · 4 OLT"
          />
          <SKpiCard
            title="Online Clients"
            value={activeClients.toLocaleString()}
            meta="61% Wi-Fi 7 MLO · 39% Wired"
          />
          <SKpiCard
            title="WAN Throughput"
            value={`${(wanThroughputMbps / 1000).toFixed(2)} Gbps`}
            meta="ER8411 Dual 10G SFP+ Active"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4" {...gaugeFocus}>
            <SCard title="Network Health Score">
              <SHealthGauge score={score} label="Overall Site Health" />
            </SCard>
          </div>
          <div className="lg:col-span-4" {...radarFocus}>
            <SCard title="4-Dimension Health Radar">
              <SHealthRadar wifi={wifi} client={client} wan={wan} device={device} />
            </SCard>
          </div>
          <div className="lg:col-span-4" {...trendFocus}>
            <SCard title="24h Health Timeline">
              <div className="py-3">
                <SHealthTrendBar rows={trendRows} />
              </div>
            </SCard>
          </div>
        </div>

        <div {...devicesFocus}>
          <SCard title="Managed Fleet Health">
            <SDeviceHealthSummary items={deviceSummary} />
          </SCard>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-6" {...spectrumFocus}>
            <SCard title="Wi-Fi 7 Spectrum Utilization (2.4 / 5 / 6 GHz)">
              <SChannelUtilization bands={channelBands} />
            </SCard>
          </div>
          <div className="lg:col-span-6" {...wanChartFocus}>
            <SCard title="10G WAN Uplink Throughput (Gbps)">
              <SLineChart
                height={200}
                xData={['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']}
                yUnit="Gbps"
                series={[
                  {
                    name: 'Download',
                    data:
                      activeStep === 'degraded'
                        ? [2.1, 1.8, 3.9, 3.2, 2.9, 3.4]
                        : activeStep === 'optimized'
                          ? [3.2, 2.9, 6.4, 7.6, 7.2, 7.8]
                          : [2.8, 2.4, 5.1, 6.0, 5.8, 6.2],
                    area: true,
                  },
                  {
                    name: 'Upload',
                    data:
                      activeStep === 'optimized'
                        ? [1.1, 1.0, 2.3, 2.8, 2.6, 2.9]
                        : [0.9, 0.8, 1.7, 2.1, 1.9, 2.1],
                  },
                ]}
              />
            </SCard>
          </div>
        </div>
      </div>
    </SceneShellWrapper>
  );
};
