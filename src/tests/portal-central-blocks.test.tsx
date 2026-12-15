import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  OmadaAgentProvider,
  OmadaProvider,
  SCentralSiteOverviewBlock,
  SCloudOrgManagerBlock,
  type SCentralSiteRow,
  type SCloudOrgItem,
} from '@/omada';

const SAMPLE_ORGS: SCloudOrgItem[] = [
  {
    id: 'org-office',
    name: 'Omada Controller_office',
    tier: 'Standard',
    sitesCount: 3,
    devicesCount: 6,
    alertDevicesCount: 6,
    alertsCount: 0,
    services: ['central', 'network', 'guard'],
    favorite: true,
  },
  {
    id: 'org-msp',
    name: '26-PD-CBC-MSP',
    tier: 'Standard',
    isMsp: true,
    customersCount: 1,
    devicesCount: null,
    alertsCount: null,
    services: ['network'],
  },
];

const SAMPLE_SITES: SCentralSiteRow[] = [
  {
    id: 'site-123',
    name: '123',
    health: 'no-data',
    region: 'United States',
    alerts: 0,
    switches: [0, 0, 0],
    aps: [0, 1, 0],
    cameras: [2, 0],
    clients: 0,
  },
  {
    id: 'site-office',
    name: 'office',
    template: 'HQ-Baseline',
    health: 'good',
    region: 'Japan',
    alerts: 0,
    hasGateway: true,
    switches: [1, 0, 0],
    aps: [3, 0, 0],
    cameras: [6, 0],
    clients: 42,
    favorite: true,
  },
];

describe('SCloudOrgManagerBlock & SCentralSiteOverviewBlock', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('supports SCloudOrgManagerBlock card/table views, search, favorite toggle, launch, and agentId actions', () => {
    const onLaunchOrg = vi.fn();
    const onToggleFavorite = vi.fn();

    render(
      <OmadaProvider defaultThemeMode="light">
        <OmadaAgentProvider exposeWindowBridge>
          <SCloudOrgManagerBlock
            agentId="portal.orgs"
            organizations={SAMPLE_ORGS}
            onLaunchOrg={onLaunchOrg}
            onToggleFavorite={onToggleFavorite}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    expect(screen.getByText('Omada Controller_office')).toBeInTheDocument();
    expect(screen.getByText('26-PD-CBC-MSP')).toBeInTheDocument();
    expect(screen.getByText('MSP')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Launch Central for Omada Controller_office',
      }),
    );
    expect(onLaunchOrg).toHaveBeenCalledWith(SAMPLE_ORGS[0], 'central');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add 26-PD-CBC-MSP to favorites',
      }),
    );
    expect(onToggleFavorite).toHaveBeenCalledWith('org-msp', true);

    fireEvent.change(screen.getByPlaceholderText('Search Name'), {
      target: { value: 'MSP' },
    });
    expect(screen.queryByText('Omada Controller_office')).not.toBeInTheDocument();
    expect(screen.getByText('26-PD-CBC-MSP')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search Name'), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Table view' }));
    expect(screen.getAllByText('Organization Name').length).toBeGreaterThan(0);

    const bridge = (
      window as unknown as {
        __OMADA_AGENT__?: { act: (id: string, action: string, val?: unknown) => unknown };
      }
    ).__OMADA_AGENT__;
    act(() => {
      bridge?.act('portal.orgs', 'launchOrg', { id: 'org-office', service: 'guard' });
    });
    expect(onLaunchOrg).toHaveBeenCalledWith(SAMPLE_ORGS[0], 'guard');
  });

  it('supports SCentralSiteOverviewBlock KPI strip, health filtering, Site Map view, and surveillance launches', () => {
    const onLaunchSiteService = vi.fn();
    const onSelectSite = vi.fn();

    render(
      <OmadaProvider defaultThemeMode="light">
        <OmadaAgentProvider exposeWindowBridge>
          <SCentralSiteOverviewBlock
            agentId="central.sites"
            mode="central"
            sites={SAMPLE_SITES}
            onLaunchSiteService={onLaunchSiteService}
            onSelectSite={onSelectSite}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    expect(screen.getByText('Central Site Overview')).toBeInTheDocument();
    expect(screen.getAllByText('Surveillance Devices').length).toBeGreaterThan(0);
    expect(screen.getByText('office')).toBeInTheDocument();
    expect(screen.getByText('123')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: /Good \(1\)/i }));
    expect(screen.getByText('office')).toBeInTheDocument();
    expect(screen.queryByText('123')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Launch Guard for office' }));
    expect(onLaunchSiteService).toHaveBeenCalledWith(SAMPLE_SITES[1], 'guard');

    fireEvent.click(screen.getByRole('tab', { name: 'Site Map' }));
    expect(
      screen.getByRole('img', { name: 'Global site distribution map' }),
    ).toBeInTheDocument();

    const bridge = (
      window as unknown as {
        __OMADA_AGENT__?: { act: (id: string, action: string, val?: unknown) => unknown };
      }
    ).__OMADA_AGENT__;
    act(() => {
      bridge?.act('central.sites', 'selectSite', 'office');
    });
    expect(onSelectSite).toHaveBeenCalledWith(SAMPLE_SITES[1]);
  });

  it('supports uncontrolled favorite toggling, network mode onCloneSite, OLT KPI glyph, and SEmpty states', () => {
    const onCloneSite = vi.fn();
    const { unmount } = render(
      <OmadaProvider defaultThemeMode="light">
        <OmadaAgentProvider exposeWindowBridge>
          <SCloudOrgManagerBlock
            agentId="portal.orgs.uncontrolled"
            organizations={SAMPLE_ORGS}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    const favBtn = screen.getByRole('button', { name: 'Add 26-PD-CBC-MSP to favorites' });
    fireEvent.click(favBtn);
    expect(
      screen.getByRole('button', { name: 'Remove 26-PD-CBC-MSP from favorites' }),
    ).toBeInTheDocument();

    const bridge = (
      window as unknown as {
        __OMADA_AGENT__?: {
          act: (id: string, action: string, val?: unknown) => { ok: boolean; result?: unknown };
        };
      }
    ).__OMADA_AGENT__;
    act(() => {
      bridge?.act('portal.orgs.uncontrolled', 'toggleFavorite', 'org-msp');
    });
    expect(
      screen.getByRole('button', { name: 'Add 26-PD-CBC-MSP to favorites' }),
    ).toBeInTheDocument();
    unmount();

    render(
      <OmadaProvider defaultThemeMode="light">
        <OmadaAgentProvider exposeWindowBridge>
          <SCentralSiteOverviewBlock
            agentId="central.sites.network"
            mode="network"
            sites={SAMPLE_SITES}
            hardwareSummary={[
              { key: 'olt', label: 'OLTs', total: 2, kind: 'olt' },
            ]}
            onCloneSite={onCloneSite}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    expect(screen.getByText('Omada Network Overview')).toBeInTheDocument();
    expect(screen.getByText('OLTs')).toBeInTheDocument();

    const favSiteBtn = screen.getByRole('button', { name: 'Add 123 to favorites' });
    fireEvent.click(favSiteBtn);
    expect(screen.getByRole('button', { name: 'Remove 123 from favorites' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clone office' }));
    expect(onCloneSite).toHaveBeenCalledWith(SAMPLE_SITES[1]);

    // Filter to Poor (0 sites) -> renders <SEmpty /> in both List and Map views
    fireEvent.click(screen.getByRole('radio', { name: /Poor \(0\)/i }));
    expect(screen.getByText('No matching sites found')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Site Map' }));
    expect(screen.getByText('No matching sites in map view')).toBeInTheDocument();
  });

  it('rejects invalid Agent inputs, supports controlled/spy favoriteIds + idempotent setFavorite, and keeps hashed map coords stable in Dark mode', () => {
    const onFavSpy = vi.fn();
    const onFavoriteIdsChange = vi.fn();
    const onLaunchOrg = vi.fn();

    const { unmount } = render(
      <OmadaProvider defaultThemeMode="dark">
        <OmadaAgentProvider exposeWindowBridge>
          <SCloudOrgManagerBlock
            agentId="portal.orgs.strict"
            organizations={SAMPLE_ORGS}
            onToggleFavorite={onFavSpy}
            onFavoriteIdsChange={onFavoriteIdsChange}
            onLaunchOrg={onLaunchOrg}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    // Even when onToggleFavorite spy is passed, uncontrolled UI updates star immediately
    fireEvent.click(screen.getByRole('button', { name: 'Add 26-PD-CBC-MSP to favorites' }));
    expect(onFavSpy).toHaveBeenCalledWith('org-msp', true);
    expect(onFavoriteIdsChange).toHaveBeenCalledWith(['org-office', 'org-msp']);
    expect(
      screen.getByRole('button', { name: 'Remove 26-PD-CBC-MSP from favorites' }),
    ).toBeInTheDocument();

    const bridge = (
      window as unknown as {
        __OMADA_AGENT__?: {
          act: (id: string, action: string, val?: unknown) => { ok: boolean; error?: string; result?: unknown };
          snapshot: () => { controls: Array<{ id: string; meta?: { hiddenCount?: number } }> };
        };
      }
    ).__OMADA_AGENT__;

    let badView: { ok: boolean } | undefined;
    let badSvc: { ok: boolean } | undefined;
    let idempotentFav: { ok: boolean; result?: unknown } | undefined;
    let searchRes: { ok: boolean } | undefined;

    act(() => {
      badView = bridge?.act('portal.orgs.strict', 'setViewMode', 'grid');
      badSvc = bridge?.act('portal.orgs.strict', 'launchOrg', { id: 'org-msp', service: 'guard' });
      idempotentFav = bridge?.act('portal.orgs.strict', 'setFavorite', {
        id: 'org-msp',
        favorite: true,
      });
      searchRes = bridge?.act('portal.orgs.strict', 'setSearch', 'office');
    });

    expect(badView?.ok).toBe(false);
    expect(badSvc?.ok).toBe(false);
    expect(onLaunchOrg).not.toHaveBeenCalled();
    expect(idempotentFav).toMatchObject({ ok: true, result: { id: 'org-msp', favorite: true } });
    expect(searchRes?.ok).toBe(true);
    const snap = bridge?.snapshot();
    const orgCtrl = snap?.controls.find((c) => c.id === 'portal.orgs.strict');
    expect(orgCtrl?.meta?.hiddenCount).toBe(1);
    unmount();

    // Central Site Overview strict validation + stable hashed coordinates across filter changes
    const uncoordinatedSites: SCentralSiteRow[] = [
      { id: 'alpha', name: 'Alpha', health: 'good', region: 'US', alerts: 0 },
      { id: 'beta', name: 'Beta', health: 'fair', region: 'EU', alerts: 1 },
    ];
    render(
      <OmadaProvider defaultThemeMode="dark">
        <OmadaAgentProvider exposeWindowBridge>
          <SCentralSiteOverviewBlock
            agentId="central.sites.strict"
            sites={uncoordinatedSites}
            defaultView="map"
            favoriteIds={['alpha']}
            onFavoriteIdsChange={onFavoriteIdsChange}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    const betaPinBefore = screen.getByRole('button', { name: /Beta/i });
    const leftBefore = betaPinBefore.style.left;
    const topBefore = betaPinBefore.style.top;

    const centralBridge = (
      window as unknown as {
        __OMADA_AGENT__?: {
          act: (id: string, action: string, val?: unknown) => { ok: boolean; error?: string; result?: unknown };
        };
      }
    ).__OMADA_AGENT__;

    let badSiteView: { ok: boolean } | undefined;
    let badHealth: { ok: boolean } | undefined;
    let filterFair: { ok: boolean } | undefined;
    act(() => {
      badSiteView = centralBridge?.act('central.sites.strict', 'setView', 'grid');
      badHealth = centralBridge?.act('central.sites.strict', 'setHealthFilter', 'Good');
      filterFair = centralBridge?.act('central.sites.strict', 'setHealthFilter', 'fair');
    });

    expect(badSiteView?.ok).toBe(false);
    expect(badHealth?.ok).toBe(false);
    expect(filterFair?.ok).toBe(true);

    const betaPinAfter = screen.getByRole('button', { name: /Beta/i });
    expect(betaPinAfter.style.left).toBe(leftBefore);
    expect(betaPinAfter.style.top).toBe(topBefore);
  });
});
