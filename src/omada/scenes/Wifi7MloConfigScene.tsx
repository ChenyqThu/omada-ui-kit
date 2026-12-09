import React from 'react';
import { SProductImage } from '../assets/SProductImage';
import { SCard } from '../components/SCard';
import { SCheckboxGroup } from '../components/SCheckbox';
import { SInput } from '../components/SInput';
import { SSelect } from '../components/SSelect';
import {
  SSettingsInfoBanner,
  SSettingsPageShell,
  SSettingsRow,
  SSettingsSection,
} from '../components/SSettingsPageShell';
import { SSwitch } from '../components/SSwitch';
import { STag } from '../components/STag';
import {
  SceneShellWrapper,
  getReelFocusProps,
  type OmadaSceneBaseProps,
} from './sceneTypes';

export type Wifi7MloConfigStep = 'baseline' | 'enable-6ghz' | 'enable-mlo' | 'applied';

export interface Wifi7MloConfigSceneProps extends OmadaSceneBaseProps {
  /** Deterministic storyboard state driving band selection, MLO toggle, and dirty/applied state. */
  activeStep?: Wifi7MloConfigStep;
  /** Controlled SSID name. */
  ssidName?: string;
  /** Controlled active bands (`'2.4GHz' | '5GHz' | '6GHz'`). */
  bands?: readonly ('2.4GHz' | '5GHz' | '6GHz')[];
  /** Controlled Multi-Link Operation (802.11be) toggle override. */
  mloEnabled?: boolean;
  /** Controlled 6 GHz channel width (`'80MHz' | '160MHz' | '320MHz'`). */
  channelWidth6g?: '80MHz' | '160MHz' | '320MHz';
  /** Controlled Hotspot Portal guest onboarding toggle. */
  hotspotPortalEnabled?: boolean;
}

/**
 * Deterministic Omada Controller v6.4 Wi-Fi 7 MLO (`802.11be`) & 6 GHz 320 MHz Configuration scene.
 * Uses authentic `WIRELESS_NETWORKS.HELP_MLO` and `PMF_INVALID_TIP` guidance from Controller v6.4.0.41.
 */
export const Wifi7MloConfigScene: React.FC<Wifi7MloConfigSceneProps> = ({
  agentId,
  activeStep = 'enable-mlo',
  ssidName = 'Omada-Corp-WiFi7-MLO',
  bands,
  mloEnabled,
  channelWidth6g = '320MHz',
  hotspotPortalEnabled = false,
  focusRegion,
  withShell = true,
  siteName = 'Headquarters Campus — SF',
  className,
  style,
}) => {
  const effectiveBands: ('2.4GHz' | '5GHz' | '6GHz')[] = bands
    ? [...bands]
    : activeStep === 'baseline'
      ? ['2.4GHz', '5GHz']
      : ['2.4GHz', '5GHz', '6GHz'];

  const effectiveMlo =
    mloEnabled ?? (activeStep === 'enable-mlo' || activeStep === 'applied');
  const isDirty = activeStep === 'enable-6ghz' || activeStep === 'enable-mlo';

  const shellFocus = getReelFocusProps('wifi7.shell', focusRegion);
  const ssidFocus = getReelFocusProps('wifi7.ssid-input', focusRegion);
  const bandsFocus = getReelFocusProps('wifi7.bands', focusRegion);
  const mloFocus = getReelFocusProps('wifi7.mlo-switch', focusRegion);
  const widthFocus = getReelFocusProps('wifi7.width-select', focusRegion);
  const cardFocus = getReelFocusProps('wifi7.mlo-card', focusRegion);

  return (
    <SceneShellWrapper
      sceneId="wifi7-mlo-config"
      activeStep={activeStep}
      focusRegion={focusRegion}
      withShell={withShell}
      activeNavKey="wlan"
      siteName={siteName}
      className={className}
      style={style}
    >
      <div className="flex flex-col gap-4" data-agent-scene={agentId ?? 'scene.wifi7Mlo'}>
        <div {...shellFocus}>
          <SSettingsPageShell
            title="Wireless Networks · Wi-Fi 7 WLAN"
            clearQuickDrawer={false}
            dirty={isDirty}
            tabs={[
              { key: 'ssid', label: 'SSID & MLO' },
              { key: 'optimization', label: 'WLAN Optimization' },
              { key: 'hotspot', label: 'Hotspot Portal' },
            ]}
            activeTab="ssid"
          >
            <div className="flex flex-col gap-4">
              <SSettingsInfoBanner>
                MLO (Multi-Link Operation) enables Wi-Fi 7 devices to simultaneously send and
                receive data across 2.4 GHz, 5 GHz, and 6 GHz bands. For MLO SSIDs with 6 GHz
                enabled, WPA3-SAE and PMF Mandatory are automatically enforced.
              </SSettingsInfoBanner>

              <SSettingsSection title="SSID & Multi-Link Radio Profile">
                <div {...ssidFocus}>
                  <SSettingsRow label="Network Name (SSID)">
                    <SInput value={ssidName} readOnly aria-label="Network Name (SSID)" />
                  </SSettingsRow>
                </div>

                <div {...bandsFocus}>
                  <SSettingsRow label="Frequency Bands">
                    <SCheckboxGroup
                      value={effectiveBands}
                      options={[
                        { label: '2.4 GHz', value: '2.4GHz' },
                        { label: '5 GHz', value: '5GHz' },
                        { label: '6 GHz (Wi-Fi 7)', value: '6GHz' },
                      ]}
                    />
                  </SSettingsRow>
                </div>

                <div {...mloFocus}>
                  <SSettingsRow
                    label="Multi-Link Operation (MLO)"
                    hint="Requires 802.11be APs (EAP783 / EAP773) and >= 2 enabled bands"
                  >
                    <div className="flex items-center gap-3">
                      <SSwitch
                        checked={effectiveMlo}
                        aria-label="Enable Multi-Link Operation (MLO)"
                      />
                      <STag color={effectiveMlo ? 'green' : 'grey'}>
                        {effectiveMlo ? 'WPA3-SAE · PMF Mandatory' : 'Standard Multi-Band'}
                      </STag>
                    </div>
                  </SSettingsRow>
                </div>

                <div {...widthFocus}>
                  <SSettingsRow label="6 GHz Channel Width">
                    <SSelect
                      value={channelWidth6g}
                      aria-label="6 GHz Channel Width"
                      options={[
                        { value: '80MHz', label: '80 MHz' },
                        { value: '160MHz', label: '160 MHz' },
                        { value: '320MHz', label: '320 MHz (Ultra-Wide Wi-Fi 7)' },
                      ]}
                    />
                  </SSettingsRow>
                </div>

                <SSettingsRow label="Hotspot Captive Portal">
                  <div className="flex items-center gap-3">
                    <SSwitch
                      checked={hotspotPortalEnabled}
                      aria-label="Enable Hotspot Captive Portal"
                    />
                    <span className="text-xs text-[var(--omada-text-secondary)]">
                      {hotspotPortalEnabled ? 'Voucher & RADIUS portal enabled' : 'Corporate WPA3-Enterprise / SAE'}
                    </span>
                  </div>
                </SSettingsRow>
              </SSettingsSection>
            </div>
          </SSettingsPageShell>
        </div>

        <div {...cardFocus}>
          <SCard title="EAP783 Wi-Fi 7 MLO Aggregation Preview">
            <div className="flex flex-wrap items-center justify-between gap-4 tabular-nums">
              <div className="flex items-center gap-3">
                <SProductImage name="eap783" size={44} />
                <div>
                  <div className="text-sm font-semibold text-[var(--omada-text-primary)]">
                    EAP783 · BE22000 Ceiling Mount Tri-Band AP
                  </div>
                  <div className="text-xs text-[var(--omada-text-secondary)]">
                    Active Links: {effectiveBands.join(' + ')} · {channelWidth6g} 4K-QAM
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="rounded-md bg-[var(--omada-brand-bg-subtlest)] px-3.5 py-2 text-right">
                  <div className="text-[11px] text-[var(--omada-text-secondary)]">
                    Peak MLO PHY Rate
                  </div>
                  <div className="text-base font-bold text-[var(--omada-brand-text)]">
                    {effectiveMlo ? '22.0 Gbps' : '11.5 Gbps'}
                  </div>
                </div>
                <div className="rounded-md bg-[var(--omada-bg-field)] px-3.5 py-2 text-right">
                  <div className="text-[11px] text-[var(--omada-text-secondary)]">
                    Expected Latency
                  </div>
                  <div className="text-base font-bold text-[var(--omada-text-primary)]">
                    {effectiveMlo ? '1.8 ms' : '5.4 ms'}
                  </div>
                </div>
              </div>
            </div>
          </SCard>
        </div>
      </div>
    </SceneShellWrapper>
  );
};
