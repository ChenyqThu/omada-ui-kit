/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as agentEntry from '../lib/agent';
import * as assetsEntry from '../lib/assets';
import * as blocksEntry from '../lib/blocks';
import * as chartsEntry from '../lib/charts';
import * as coreEntry from '../lib/core';
import * as emulatorEntry from '../lib/emulator';
import * as scenesEntry from '../lib/scenes';
import * as standaloneEntry from '../lib/standalone';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function collectStaticImportClosure(entryFile: string): string[] {
  const visited = new Set<string>();
  const queue = [path.resolve(entryFile)];
  const importRe = /(?:(?:import|export)\s+[^'"]*?from\s+|import\s+)['"]([^'"]+)['"]/g;

  while (queue.length > 0) {
    const file = queue.shift()!;
    if (visited.has(file) || !fs.existsSync(file)) continue;
    visited.add(file);
    const code = fs.readFileSync(file, 'utf8');
    let match: RegExpExecArray | null;
    importRe.lastIndex = 0;
    while ((match = importRe.exec(code)) !== null) {
      const spec = match[1];
      if (spec.startsWith('./') || spec.startsWith('../')) {
        queue.push(path.resolve(path.dirname(file), spec));
      } else {
        visited.add(`pkg:${spec}`);
      }
    }
  }

  return Array.from(visited);
}

describe('ESM Subpath Entrypoints & Tree-Shaking', () => {
  it('exports expected symbols from each subpath source module', () => {
    expect(coreEntry.OmadaProvider).toBeDefined();
    expect(coreEntry.SPageHeader).toBeDefined();
    expect(coreEntry.SButton).toBeDefined();
    expect(coreEntry.STable).toBeDefined();
    expect(coreEntry.SHealthFilterBar).toBeDefined();
    expect(coreEntry.SEmpty).toBeDefined();
    expect('SChart' in coreEntry).toBe(false);
    expect('SIllustration' in coreEntry).toBe(false);
    expect('SProductImage' in coreEntry).toBe(false);

    expect(blocksEntry.SEmulatorShell).toBeDefined();
    expect(blocksEntry.EMULATOR_NAV_GROUPS).toBeDefined();
    expect(blocksEntry.EMULATOR_GLOBAL_NAV_GROUPS).toBeDefined();
    expect(blocksEntry.SCloudOrgManagerBlock).toBeDefined();
    expect(blocksEntry.SCentralSiteOverviewBlock).toBeDefined();
    expect(blocksEntry.SFilterTableBlock).toBeDefined();
    expect(blocksEntry.SInlineRuleEditorLayout).toBeDefined();
    expect(blocksEntry.SInlineFormRow).toBeDefined();
    expect(blocksEntry.SDetailInspectorDrawer).toBeDefined();
    expect(blocksEntry.SMasterDetailSplitBlock).toBeDefined();
    expect(blocksEntry.SWizardModal).toBeDefined();
    expect(blocksEntry.SSwitchPortPicker).toBeDefined();
    expect(blocksEntry.SBatchResultNotification).toBeDefined();
    expect(blocksEntry.SOpenApiScopeCard).toBeDefined();

    expect(chartsEntry.SChart).toBeDefined();
    expect(chartsEntry.SLineChart).toBeDefined();
    expect(chartsEntry.SBarChart).toBeDefined();
    expect(chartsEntry.SDonutChart).toBeDefined();
    expect(chartsEntry.SSparkChart).toBeDefined();
    expect(chartsEntry.SDonutSummaryCard).toBeDefined();
    expect(chartsEntry.SHealthGauge).toBeDefined();
    expect(chartsEntry.SHealthRadar).toBeDefined();
    expect(chartsEntry.SHealthTrendBar).toBeDefined();
    expect(chartsEntry.SChannelUtilization).toBeDefined();

    expect(emulatorEntry.STopologyCanvas).toBeDefined();
    expect(emulatorEntry.DEFAULT_TOPOLOGY_DISPLAY_OPTIONS).toBeDefined();
    expect(emulatorEntry.DEFAULT_TOPOLOGY_TREE).toBeDefined();
    expect(emulatorEntry.ENTERPRISE_HA_TOPOLOGY_SEED).toBeDefined();
    expect(emulatorEntry.ENTERPRISE_HA_TOPOLOGY_YAML).toBeDefined();
    expect(emulatorEntry.TOPOLOGY_TRAFFIC_PALETTES).toBeDefined();
    expect(emulatorEntry.parseTopologySeed).toBeDefined();
    expect(emulatorEntry.normalizeTopologyGraph).toBeDefined();
    expect(emulatorEntry.treeToTopologyGraph).toBeDefined();
    expect(emulatorEntry.computeTopologyLayout).toBeDefined();
    expect(emulatorEntry.buildLinkPath).toBeDefined();
    expect(emulatorEntry.buildOverlayRoute).toBeDefined();
    expect(emulatorEntry.nudgeOverlayPillsFromZoneHeaders).toBeDefined();
    expect(emulatorEntry.decomposePath).toBeDefined();
    expect(emulatorEntry.stripWidthForMbps).toBeDefined();
    expect(emulatorEntry.SAclRuleBuilder).toBeDefined();
    expect(emulatorEntry.SSettingsPageShell).toBeDefined();
    expect(emulatorEntry.STerminalConsole).toBeDefined();
    expect(emulatorEntry.SIncidentCard).toBeDefined();
    expect(emulatorEntry.SIntelliRecoverPanel).toBeDefined();
    expect(emulatorEntry.SAiRfChannelPlanCard).toBeDefined();
    expect(emulatorEntry.SOltPonOverview).toBeDefined();
    expect(emulatorEntry.SVigiConvergenceStrip).toBeDefined();

    expect(scenesEntry.OMADA_SCENE_MANIFEST).toHaveLength(9);
    expect(scenesEntry.SiteHealthHeroScene).toBeDefined();
    expect(scenesEntry.TopologyBlastRadiusScene).toBeDefined();
    expect(scenesEntry.DevicePortInspectorScene).toBeDefined();
    expect(scenesEntry.Wifi7MloConfigScene).toBeDefined();
    expect(scenesEntry.AiIntelliRecoverScene).toBeDefined();
    expect(scenesEntry.AiRfOptimizationScene).toBeDefined();
    expect(scenesEntry.OltPonManagementScene).toBeDefined();
    expect(scenesEntry.ZoneAclPolicyScene).toBeDefined();
    expect(scenesEntry.VigiOpenApiEcosystemScene).toBeDefined();

    expect(assetsEntry.SIcon).toBeDefined();
    expect(assetsEntry.OmadaLogo).toBeDefined();
    expect(assetsEntry.OmadaProLogo).toBeDefined();
    expect(assetsEntry.CentralServiceSvg).toBeDefined();
    expect(assetsEntry.NetworkServiceSvg).toBeDefined();
    expect(assetsEntry.GuardServiceSvg).toBeDefined();
    expect(assetsEntry.SProductImage).toBeDefined();
    expect(assetsEntry.hasOmadaProductImage).toBeDefined();
    expect(assetsEntry.SIllustration).toBeDefined();
    expect(assetsEntry.hasAnimatedOmadaIllustration).toBeDefined();
    expect(assetsEntry.OMADA_ANIMATED_ILLUSTRATIONS).toContain('speed-test');
    expect(assetsEntry.OMADA_ANIMATED_ILLUSTRATIONS).toContain('deep-packet-inspection');
    expect(assetsEntry.OMADA_ANIMATED_ILLUSTRATIONS).toContain('intellirecover-64');
    expect(assetsEntry.OMADA_ANIMATED_ILLUSTRATIONS.length).toBeGreaterThanOrEqual(169);
    expect(assetsEntry.OMADA_ANIMATED_ILLUSTRATIONS).not.toContain('firmware-upgrade');
    expect(assetsEntry.SClientIcon).toBeDefined();
    expect(assetsEntry.SBrandAsset).toBeDefined();
    expect(assetsEntry.GENERIC_TOPOLOGY_ICON_NAMES).toHaveLength(18);
    expect(assetsEntry.OMADA_ASSET_CDN_BASE).toBe('https://assets.omada.ink');
    expect(Object.keys(assetsEntry.OMADA_GENERIC_TOPOLOGY_ICONS)).toHaveLength(18);
    expect(assetsEntry.getGenericTopologyIconMeta).toBeDefined();
    expect(assetsEntry.getGenericTopologyIconSvg).toBeDefined();
    expect(assetsEntry.getGenericTopologyIconUrl).toBeDefined();
    expect(assetsEntry.resolveOmadaOnlineModelUrl).toBeDefined();
    expect(assetsEntry.resolveOmadaProductSlug).toBeDefined();

    // Standalone entrypoint re-exports topology engine & asset helpers
    expect(standaloneEntry.render).toBeDefined();
    expect(standaloneEntry.STopologyCanvas).toBeDefined();
    expect(standaloneEntry.ENTERPRISE_HA_TOPOLOGY_SEED).toBeDefined();
    expect(standaloneEntry.ENTERPRISE_HA_TOPOLOGY_YAML).toBeDefined();
    expect(standaloneEntry.parseTopologySeed).toBeDefined();
    expect(standaloneEntry.normalizeTopologyGraph).toBeDefined();
    expect(standaloneEntry.computeTopologyLayout).toBeDefined();
    expect(standaloneEntry.decomposePath).toBeDefined();
    expect(standaloneEntry.stripWidthForMbps).toBeDefined();
    expect(standaloneEntry.OMADA_GENERIC_TOPOLOGY_ICONS).toBeDefined();
    expect(standaloneEntry.resolveOmadaProductSlug).toBeDefined();
    expect(standaloneEntry.resolveOmadaOnlineModelUrl).toBeDefined();
    expect(standaloneEntry.OMADA_ANIMATED_ILLUSTRATIONS.length).toBeGreaterThanOrEqual(169);

    expect(agentEntry.OmadaAgentProvider).toBeDefined();
    expect(agentEntry.useOmadaAgent).toBeDefined();
    expect(agentEntry.useOmadaAgentControl).toBeDefined();
    expect(agentEntry.useOmadaAgentAction).toBeDefined();
    expect(agentEntry.OMADA_SECRET_MASK).toBe('[REDACTED]');
    expect(coreEntry.useRovingFocus).toBeDefined();
    expect(coreEntry.useControllableState).toBeDefined();
    expect(coreEntry.useSelection).toBeDefined();
    expect(coreEntry.useDragSelect).toBeDefined();
  });

  it('keeps heavy ECharts and full asset catalogs decoupled from dist subpaths when dist/ exists', () => {
    const coreDist = path.join(DIST_DIR, 'core.js');
    if (!fs.existsSync(coreDist)) {
      if (process.env.CI) {
        throw new Error(`Missing built core entry in CI: ${coreDist}`);
      }
      return;
    }

    const coreClosure = collectStaticImportClosure(coreDist);
    expect(coreClosure.some((id) => id.includes('echarts'))).toBe(false);
    expect(coreClosure.some((id) => id.includes('asset-illustrations'))).toBe(false);
    expect(coreClosure.some((id) => id.includes('asset-products'))).toBe(false);
    expect(coreClosure.some((id) => id.includes('asset-clients'))).toBe(false);
    expect(coreClosure.some((id) => id.includes('asset-brand'))).toBe(false);
    expect(coreClosure.some((id) => id.includes('asset-manifests'))).toBe(false);

    const blocksClosure = collectStaticImportClosure(path.join(DIST_DIR, 'blocks.js'));
    expect(blocksClosure.some((id) => id.includes('echarts'))).toBe(false);
    expect(blocksClosure.some((id) => id.includes('asset-illustrations'))).toBe(false);
    expect(blocksClosure.some((id) => id.includes('asset-products'))).toBe(false);
    expect(blocksClosure.some((id) => id.includes('asset-clients'))).toBe(false);
    expect(blocksClosure.some((id) => id.includes('asset-brand'))).toBe(false);
    expect(blocksClosure.some((id) => id.includes('asset-manifests'))).toBe(false);

    const chartsClosure = collectStaticImportClosure(path.join(DIST_DIR, 'charts.js'));
    expect(chartsClosure.some((id) => id.includes('echarts'))).toBe(true);
    expect(chartsClosure.some((id) => id.includes('asset-illustrations'))).toBe(false);
    expect(chartsClosure.some((id) => id.includes('asset-products'))).toBe(false);
    expect(chartsClosure.some((id) => id.includes('asset-clients'))).toBe(false);
    expect(chartsClosure.some((id) => id.includes('asset-brand'))).toBe(false);

    const agentClosure = collectStaticImportClosure(path.join(DIST_DIR, 'agent.js'));
    expect(agentClosure.some((id) => id.includes('echarts'))).toBe(false);
    expect(agentClosure.some((id) => id.includes('asset-'))).toBe(false);

    const scopedCssPath = path.join(DIST_DIR, 'style.scoped.css');
    expect(fs.existsSync(scopedCssPath), `Missing scoped stylesheet: ${scopedCssPath}`).toBe(true);
    const scopedCss = fs.readFileSync(scopedCssPath, 'utf8');
    expect(scopedCss.includes('.omada-scope')).toBe(true);
    expect(/html,:host\{line-height:1\.5/.test(scopedCss)).toBe(false);
    expect(scopedCss.includes(':where(.omada-scope,.omada-emulator-root)')).toBe(true);
    expect(/\}\.ant-input-filled\b/.test(scopedCss)).toBe(false);

    for (const entry of ['index', 'core', 'blocks', 'charts', 'emulator', 'assets', 'agent', 'scenes']) {
      const dtsPath = path.join(DIST_DIR, 'types', 'lib', `${entry}.d.ts`);
      expect(fs.existsSync(dtsPath), `Missing .d.ts: ${dtsPath}`).toBe(true);
      const dtsText = fs.readFileSync(dtsPath, 'utf8');
      expect(dtsText.includes('.css')).toBe(false);
    }

    const standaloneDistPath = path.join(DIST_DIR, 'standalone.js');
    if (fs.existsSync(standaloneDistPath)) {
      const standaloneSize = fs.statSync(standaloneDistPath).size;
      expect(standaloneSize).toBeLessThanOrEqual(4.5 * 1024 * 1024);
      const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8')) as {
        version: string;
      };
      const standaloneCode = fs.readFileSync(standaloneDistPath, 'utf8');
      expect(
        standaloneCode.includes(
          `https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@${pkg.version}/dist/`,
        ),
      ).toBe(true);
      expect(standaloneCode.includes('__OMADA_PKG_VERSION__')).toBe(false);
    }
  });
});
