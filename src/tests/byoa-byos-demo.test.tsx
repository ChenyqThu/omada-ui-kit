import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { OmadaProvider } from '@/omada';
import { EmulatorApp } from '../demos/emulator/EmulatorApp';

function renderEmulator(initialRoute = 'dashboard') {
  return render(
    <OmadaProvider defaultThemeMode="light">
      <EmulatorApp initialRoute={initialRoute} />
    </OmadaProvider>,
  );
}

describe('Omada BYOA → BYOS AI Copilot Demo', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  it('renders bottom-right living BotAvatar FAB with zero dialogs on mount and supports sidebar <-> modal toggle', async () => {
    renderEmulator('dashboard');

    const fab = screen.getByTestId('omada-ai-fab');
    expect(fab).toBeInTheDocument();
    expect(fab.querySelector('svg[data-bot-shape="sphere"]')).not.toBeNull();
    expect(fab).toHaveTextContent('');
    expect(screen.getByText('Agent Hub')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(fab);
    const sidebar = await screen.findByTestId('omada-ai-sidebar');
    expect(sidebar).toBeInTheDocument();

    // Expand to centered modal
    fireEvent.click(within(sidebar).getByRole('button', { name: /Expand to modal view/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    // Switch back to sidebar and collapse
    fireEvent.click(screen.getByRole('button', { name: /Switch to sidebar view/i }));
    const restoredSidebar = await screen.findByTestId('omada-ai-sidebar');
    fireEvent.click(within(restoredSidebar).getByRole('button', { name: /Collapse Omada AI panel/i }));
    expect(screen.queryByTestId('omada-ai-sidebar')).not.toBeInTheDocument();
    expect(screen.getByTestId('omada-ai-fab')).toBeInTheDocument();
  });

  it('Scenario 1: runs Daily Site Health Inquiry with tool trajectory, Topology Quick Card, and Device Quick Card jumps', async () => {
    renderEmulator('dashboard');

    fireEvent.click(screen.getByTestId('omada-ai-fab'));
    const sidebar = await screen.findByTestId('omada-ai-sidebar');

    fireEvent.click(within(sidebar).getByText(/日常巡检：整网健康度与风险链路/i));

    expect(
      await screen.findByTestId('agent-trajectory-panel', undefined, { timeout: 10000 }),
    ).toBeInTheDocument();
    const topoCard = await screen.findByTestId(/^topology-quick-card-card-topo-/, undefined, {
      timeout: 5000,
    });
    expect(topoCard).toBeInTheDocument();
    const deviceCard = await screen.findByTestId(
      'device-quick-card-serverroom-switch-2',
      undefined,
      { timeout: 10000 },
    );
    expect(deviceCard).toBeInTheDocument();

    // Jump to full Topology tab on Dashboard
    fireEvent.click(within(topoCard).getByRole('button', { name: /打开完整拓扑图/i }));
    expect(await screen.findByTestId('dashboard-tab-panel-topology')).toBeInTheDocument();

    // Jump directly to Switch Device Drawer (expanded Ports view)
    fireEvent.click(within(deviceCard).getByRole('button', { name: /端口面板/i }));
    const deviceDialog = await screen.findByRole('dialog', {
      name: /ServerRoom_Switch_2 properties/i,
    });
    expect(deviceDialog).toHaveAttribute('data-drawer-mode', 'expanded');
  }, 15000);

  it('Scenario 2: auto-binds Test_PC from ClientPropertiesDrawer and live-fixes client state on Dry-Run approval + rollback', async () => {
    renderEmulator('clients');

    fireEvent.click(await screen.findByText('Test_PC'));
    const clientDrawer = await screen.findByRole('dialog', {
      name: /Test_PC properties/i,
    });
    expect(clientDrawer).toBeInTheDocument();

    // Click drawer AI diagnosis icon -> opens Copilot pre-bound to @Test_PC and auto-submits
    fireEvent.click(
      within(clientDrawer).getByRole('button', { name: /Diagnose client with Omada AI/i }),
    );

    const sidebar = await screen.findByTestId('omada-ai-sidebar');
    expect(within(sidebar).getAllByText(/@Test_PC/).length).toBeGreaterThan(0);

    const clientCard = await screen.findByTestId('client-quick-card-test-pc', undefined, {
      timeout: 5000,
    });
    expect(clientCard).toBeInTheDocument();

    const approvalCard = await screen.findByTestId(
      /^approval-card-appr-/,
      undefined,
      { timeout: 10000 },
    );
    expect(approvalCard).toBeInTheDocument();

    // Approve Dry-Run fix -> updates Test_PC live in Clients list & card to Good - 10
    fireEvent.click(within(approvalCard).getByRole('button', { name: /批准并执行/i }));

    await waitFor(() => {
      expect(within(clientCard).getByText('Good - 10')).toBeInTheDocument();
      expect(within(approvalCard).getByRole('button', { name: /一键回滚/i })).toBeInTheDocument();
    });

    // Rollback -> restores Poor - 3
    fireEvent.click(within(approvalCard).getByRole('button', { name: /一键回滚/i }));
    await waitFor(() => {
      expect(within(clientCard).getByText('Poor - 3')).toBeInTheDocument();
    });
  }, 15000);

  it('Scenarios 3, 4 & 5: AG-UI dynamically mounts Daily Report, Custom Dashboard, and CLI Script across Emulator pages', async () => {
    renderEmulator('dashboard');

    fireEvent.click(screen.getByTestId('omada-ai-fab'));
    const sidebar = await screen.findByTestId('omada-ai-sidebar');

    // Scenario 3: Daily Ops Report -> Reports
    fireEvent.click(within(sidebar).getByText(/AG-UI 生成今日智能运维日报/i));
    const reportCard = await screen.findByTestId(
      /byos-report-card-/,
      undefined,
      { timeout: 10000 },
    );
    fireEvent.click(within(reportCard).getByRole('button', { name: /在 Reports 中查看日报/i }));
    expect(await screen.findByTestId('reports-page')).toBeInTheDocument();
    expect(await screen.findByTestId(/reports-byos-panel-/)).toBeInTheDocument();

    // Scenario 4: Start new chat -> Custom Dashboard -> Dashboard capsule tab
    fireEvent.click(within(sidebar).getByRole('button', { name: /New AI conversation/i }));
    fireEvent.click(within(sidebar).getByText(/AG-UI 搭建「无线干扰 & PoE 盯盘」看板/i));
    const dashCard = await screen.findByTestId(
      /byos-dashboard-card-/,
      undefined,
      { timeout: 10000 },
    );
    fireEvent.click(within(dashCard).getByRole('button', { name: /在 Dashboard 中打开/i }));
    expect(await screen.findByTestId('site-dashboard-page')).toBeInTheDocument();
    expect(await screen.findByTestId(/dashboard-byos-panel-/)).toBeInTheDocument();

    // Scenario 5: Start new chat -> CLI Script -> Network Tools -> AI Scripts console
    fireEvent.click(within(sidebar).getByRole('button', { name: /New AI conversation/i }));
    fireEvent.click(within(sidebar).getByText(/AG-UI 生成 AP 干扰调优 CLI 脚本/i));
    const scriptCard = await screen.findByTestId(
      /byos-script-card-/,
      undefined,
      { timeout: 10000 },
    );
    fireEvent.click(within(scriptCard).getByRole('button', { name: /在 Network Tools 终端运行/i }));
    expect(await screen.findByTestId('network-tools-page')).toBeInTheDocument();
    const scriptsTab = await screen.findByTestId('network-tools-byos-scripts-tab');
    expect(scriptsTab).toBeInTheDocument();

    fireEvent.click(within(scriptsTab).getByRole('button', { name: /Run Dry-Run Preview/i }));
    expect(
      await screen.findByText(/Omada BYOS Script Runner \(DRY-RUN PREVIEW\)/i),
    ).toBeInTheDocument();
  }, 20000);

  it('routes #/ai-agent BYOA Hub and triggers external Claude Code MCP push', async () => {
    renderEmulator('ai-agent');

    const hub = await screen.findByTestId('ai-byos-hub-page');
    expect(hub).toBeInTheDocument();

    fireEvent.click(within(hub).getByRole('button', { name: /立即触发 Claude Code MCP 推送/i }));

    expect(await screen.findByTestId('omada-ai-sidebar')).toBeInTheDocument();
    expect(
      await screen.findByTestId(/byos-dashboard-card-/, undefined, { timeout: 10000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByTestId(/byos-report-card-/, undefined, { timeout: 10000 }),
    ).toBeInTheDocument();
  }, 15000);
});
