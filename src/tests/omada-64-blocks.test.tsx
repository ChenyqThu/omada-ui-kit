import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  OMADA_SECRET_MASK,
  OmadaAgentProvider,
  OmadaProvider,
  SAiRfChannelPlanCard,
  SBatchResultNotification,
  SIncidentCard,
  SIntelliRecoverPanel,
  SOltPonOverview,
  SOpenApiScopeCard,
  SVigiConvergenceStrip,
  useOmadaAgent,
  type OmadaAgentRuntime,
} from '@/omada';

const AgentSpy: React.FC<{ onReady: (rt: OmadaAgentRuntime) => void }> = ({ onReady }) => {
  const runtime = useOmadaAgent();
  React.useEffect(() => {
    onReady(runtime);
  }, [runtime, onReady]);
  return null;
};

function renderWithProviders(
  ui: React.ReactNode,
  themeMode: 'light' | 'dark' = 'light',
  onAgentReady?: (rt: OmadaAgentRuntime) => void,
) {
  return render(
    <OmadaProvider defaultThemeMode={themeMode} syncDocumentTheme={false}>
      <OmadaAgentProvider>
        {onAgentReady && <AgentSpy onReady={onAgentReady} />}
        {ui}
      </OmadaAgentProvider>
    </OmadaProvider>,
  );
}

describe('Omada Controller v6.4 Signature Business Components & Blocks', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders SIncidentCard with blast-radius hops and transitions status via click and Agent Bridge', () => {
    let runtime: OmadaAgentRuntime | null = null;
    const inspectSpy = vi.fn();
    renderWithProviders(
      <SIncidentCard
        agentId="incident.poe"
        incidentId="INC-6402"
        title="PoE++ Port Negotiation Fault"
        rootCause="Port 12 negotiation stalled."
        recommendation="Trigger PoE power cycle."
        occurrences={4}
        affectedDevices={1}
        affectedClients={42}
        topologyChain={[
          { key: 'gw', name: 'ER8411', role: 'gateway', productSlug: 'er8411', status: 'normal' },
          { key: 'ap', name: 'EAP783-Atrium', role: 'ap', productSlug: 'eap783', status: 'offline' },
        ]}
        onInspectHop={inspectSpy}
      />,
      'light',
      (rt) => {
        runtime = rt;
      },
    );

    expect(screen.getByText('PoE++ Port Negotiation Fault')).toBeInTheDocument();
    fireEvent.click(screen.getByText('EAP783-Atrium'));
    expect(inspectSpy).toHaveBeenCalledWith('ap');

    expect(runtime!.query({ id: 'incident.poe' })[0]?.value).toBe('ongoing');
    act(() => {
      runtime!.act('incident.poe', 'resolve');
    });
    expect(runtime!.query({ id: 'incident.poe' })[0]?.value).toBe('resolved');
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });

  it('renders SIntelliRecoverPanel in dark mode and advances self-healing stage via CTA & Agent Bridge', () => {
    let runtime: OmadaAgentRuntime | null = null;
    const triggerSpy = vi.fn();
    renderWithProviders(
      <SIntelliRecoverPanel
        agentId="ops.intelliRecover"
        defaultStage="fault-detected"
        onTriggerRecovery={triggerSpy}
      />,
      'dark',
      (rt) => {
        runtime = rt;
      },
    );

    expect(screen.getByText('IntelliRecover')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Trigger PoE Recovery/i }));
    expect(triggerSpy).toHaveBeenCalledTimes(1);
    expect(runtime!.query({ id: 'ops.intelliRecover' })[0]?.value).toEqual({
      enabled: true,
      stage: 'poe-cycling',
    });
  });

  it('filters bands and applies recommended settings in SAiRfChannelPlanCard', () => {
    let runtime: OmadaAgentRuntime | null = null;
    renderWithProviders(
      <SAiRfChannelPlanCard agentId="rf.plan" previousIndex={64} optimizedIndex={94} />,
      'light',
      (rt) => {
        runtime = rt;
      },
    );

    expect(screen.getByText('+30%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '6 GHz' }));
    expect(screen.getByText('EAP783-Atrium-01')).toBeInTheDocument();
    expect(screen.queryByText('EAP773-Lobby-East')).not.toBeInTheDocument();

    act(() => {
      runtime!.act('rf.plan', 'applyRecommended');
    });
    expect(screen.getByText('Recommended Applied')).toBeInTheDocument();
  });

  it('renders SOltPonOverview with splitter ratios, DDM telemetry, and optical dBm ruler marker', () => {
    let runtime: OmadaAgentRuntime | null = null;
    renderWithProviders(
      <SOltPonOverview agentId="olt.core" defaultSelectedPortId="pon-0-1" />,
      'dark',
      (rt) => {
        runtime = rt;
      },
    );

    expect(screen.getByTestId('olt-rx-marker')).toHaveTextContent('-17.4');
    fireEvent.click(screen.getByText('XGS-PON 0/3'));
    expect(screen.getByTestId('olt-rx-marker')).toHaveTextContent('-26.2');
    expect(runtime!.query({ id: 'olt.core' })[0]?.value).toBe('pon-0-3');
  });

  it('renders SVigiConvergenceStrip and toggles Port Isolation for IPCs', () => {
    let runtime: OmadaAgentRuntime | null = null;
    const rescanSpy = vi.fn();
    renderWithProviders(
      <SVigiConvergenceStrip
        agentId="vigi.strip"
        defaultPortIsolationEnabled={false}
        onRescanIpcs={rescanSpy}
      />,
      'light',
      (rt) => {
        runtime = rt;
      },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Rescan for IPCs' }));
    expect(rescanSpy).toHaveBeenCalledTimes(1);

    act(() => {
      runtime!.act('vigi.strip', 'setPortIsolation', true);
    });
    expect(runtime!.query({ id: 'vigi.strip' })[0]?.value).toEqual({
      portIsolationEnabled: true,
    });
  });

  it('strictly masks secretValue as [REDACTED] in SOpenApiScopeCard UI and Agent Bridge snapshots', () => {
    let runtime: OmadaAgentRuntime | null = null;
    const SECRET = 'omk_live_SUPER_SECRET_TOKEN_9999';
    renderWithProviders(
      <SOpenApiScopeCard
        agentId="openapi.card"
        appName="Campus NetOps"
        clientId="omd_app_1234"
        secretValue={SECRET}
      />,
      'light',
      (rt) => {
        runtime = rt;
      },
    );

    expect(screen.getByTestId('openapi-masked-key')).toHaveTextContent(OMADA_SECRET_MASK);
    const snapJson = JSON.stringify(runtime!.snapshot());
    expect(snapJson).not.toContain(SECRET);
    expect(snapJson).toContain(OMADA_SECRET_MASK);

    act(() => {
      runtime!.act('openapi.card', 'setScopeAccess', {
        scopeKey: 'guard',
        access: 'full-access',
      });
    });
    const updatedSnap = runtime!.query({ id: 'openapi.card' })[0]?.value as {
      scopes: { key: string; access: string }[];
    };
    expect(updatedSnap.scopes.find((s) => s.key === 'guard')?.access).toBe('full-access');
  });

  it('renders SBatchResultNotification in processing and completed states with overflow ellipsis', () => {
    const items = Array.from({ length: 7 }, (_, i) => ({
      key: `ap-${i}`,
      name: `EAP783-Floor-${i + 1}`,
      deviceType: 'ap' as const,
      result: i === 0 ? ('failed' as const) : ('success' as const),
      reason: i === 0 ? 'Timeout' : undefined,
    }));

    const { rerender } = renderWithProviders(
      <SBatchResultNotification
        agentId="batch.notify"
        operationName="Batch Firmware Upgrade"
        status="processing"
        processedCount={4}
        totalCount={7}
      />,
    );
    expect(screen.getByText('Batch Firmware Upgrade (4/7)')).toBeInTheDocument();

    const detailsSpy = vi.fn();
    rerender(
      <OmadaProvider defaultThemeMode="light" syncDocumentTheme={false}>
        <OmadaAgentProvider>
          <SBatchResultNotification
            agentId="batch.notify"
            operationName="Batch Firmware Upgrade"
            status="completed"
            results={items}
            maxPreviewItems={5}
            onViewDetails={detailsSpy}
          />
        </OmadaAgentProvider>
      </OmadaProvider>,
    );

    expect(screen.getByText('Failed (1)')).toBeInTheDocument();
    expect(screen.getByText('Successful (6)')).toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View Details' }));
    expect(detailsSpy).toHaveBeenCalledTimes(1);
  });
});
