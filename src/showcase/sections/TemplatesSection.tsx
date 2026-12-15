import React, { useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import {
  SButton,
  SCard,
  SModal,
  SPageHeader,
  STabs,
  STag,
  useOmadaFeedback,
} from '@/omada';
import dashboardHtml from '../../../skills/omada-ui-kit/templates/dashboard.html?raw';
import dashboardTsx from '../../../skills/omada-ui-kit/templates/dashboard.tsx?raw';
import inventoryHtml from '../../../skills/omada-ui-kit/templates/inventory.html?raw';
import inventoryTsx from '../../../skills/omada-ui-kit/templates/inventory.tsx?raw';
import aclRulesHtml from '../../../skills/omada-ui-kit/templates/acl-rules.html?raw';
import aclRulesTsx from '../../../skills/omada-ui-kit/templates/acl-rules.tsx?raw';
import settingsHtml from '../../../skills/omada-ui-kit/templates/settings.html?raw';
import settingsTsx from '../../../skills/omada-ui-kit/templates/settings.tsx?raw';
import analyticsHtml from '../../../skills/omada-ui-kit/templates/analytics-logs.html?raw';
import analyticsTsx from '../../../skills/omada-ui-kit/templates/analytics-logs.tsx?raw';
import topologyHtml from '../../../skills/omada-ui-kit/templates/topology.html?raw';
import topologyTsx from '../../../skills/omada-ui-kit/templates/topology.tsx?raw';
import cloudPortalHtml from '../../../skills/omada-ui-kit/templates/cloud-portal.html?raw';
import cloudPortalTsx from '../../../skills/omada-ui-kit/templates/cloud-portal.tsx?raw';
import cbcCentralHtml from '../../../skills/omada-ui-kit/templates/cbc-central.html?raw';
import cbcCentralTsx from '../../../skills/omada-ui-kit/templates/cbc-central.tsx?raw';

interface TemplateItem {
  id: string;
  title: string;
  summary: string;
  blocks: string[];
  cliCommand: string;
  html: string;
  tsx: string;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'dashboard',
    title: 'Site Overview Dashboard',
    summary: 'Complete Omada homepage combining top KPI tiles, 180-degree Health Gauge, 24h Trend Bar, WAN Line Chart, Channel Utilization, and Agent Bridge actions.',
    blocks: ['SEmulatorShell', 'SHealthGauge', 'SHealthTrendBar', 'SLineChart', 'SChannelUtilization', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template dashboard --html',
    html: dashboardHtml,
    tsx: dashboardTsx,
  },
  {
    id: 'inventory',
    title: 'Devices Inventory + 2-Stage Drawer',
    summary: 'Searchable & status-filtered device list powered by SFilterTableBlock, expandable 420px/1040px SDetailInspectorDrawer, and WebMCP triage/upgrade actions.',
    blocks: ['SEmulatorShell', 'SFilterTableBlock', 'SDetailInspectorDrawer', 'SProductImage', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template inventory --html',
    html: inventoryHtml,
    tsx: inventoryTsx,
  },
  {
    id: 'acl-rules',
    title: 'ACL Policy List + Inline Rule Builder',
    summary: 'Tabbed rule table transitioning inline into SInlineRuleEditorLayout, Source -> Destination SAclRuleBuilder, and Agent quick-rule provisioning.',
    blocks: ['SEmulatorShell', 'SFilterTableBlock', 'SInlineRuleEditorLayout', 'SAclRuleBuilder', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template acl-rules --html',
    html: aclRulesHtml,
    tsx: aclRulesTsx,
  },
  {
    id: 'settings',
    title: 'Multi-Tab Network Settings Form',
    summary: 'Settings workspace using SSettingsPageShell sticky Apply/Cancel bar, SSettingsInfoBanner, SIpInput, SExpandableSection, and DoH/DoT Agent presets.',
    blocks: ['SEmulatorShell', 'SSettingsPageShell', 'SExpandableSection', 'SIpInput', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template settings --html',
    html: settingsHtml,
    tsx: settingsTsx,
  },
  {
    id: 'analytics-logs',
    title: 'Incident & Event Analytics',
    summary: 'SCategoryKpiCarousel category selector, Severity Donut breakdown card, searchable live event timeline, and Agent critical-alert triage actions.',
    blocks: ['SEmulatorShell', 'SCategoryKpiCarousel', 'SDonutSummaryCard', 'SFilterTableBlock', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template analytics-logs --html',
    html: analyticsHtml,
    tsx: analyticsTsx,
  },
  {
    id: 'topology',
    title: 'Network Topology & Live Traffic Flow',
    summary: 'Declarative campus/HA topology powered by STopologyCanvas with WebGL2 SDF particle traffic flows, MC-LAG aggregation, RSTP ring protection, 4 palettes, and SDetailInspectorDrawer.',
    blocks: ['SEmulatorShell', 'STopologyCanvas', 'SDetailInspectorDrawer', 'SDonutChart', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template topology --html',
    html: topologyHtml,
    tsx: topologyTsx,
  },
  {
    id: 'cloud-portal',
    title: 'Omada Cloud Portal Organization Manager',
    summary: 'Cloud Portal top bar (CBC/CAC/AIO switcher, centered logo, Design Hub BETA) paired with 4-column Card/Table organization cards and launch inspector drawer (CDN standalone requires >= 0.9.0).',
    blocks: ['SAppShell', 'SCloudOrgManagerBlock', 'SDetailInspectorDrawer', 'SModal', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template cloud-portal --html',
    html: cloudPortalHtml,
    tsx: cloudPortalTsx,
  },
  {
    id: 'cbc-central',
    title: 'Omada CBC Central Converged Workspace',
    summary: 'Converged Central shell with 48x48 concave multi-service icon tabs (Central / Network / Guard), integrated sidebar site switcher, SCentralSiteOverviewBlock, and SHealthFilterBar (CDN standalone requires >= 0.9.0).',
    blocks: ['SAppShell', 'SCentralSiteOverviewBlock', 'SHealthFilterBar', 'SVigiConvergenceStrip', 'SDetailInspectorDrawer', 'OmadaAgentProvider'],
    cliCommand: 'node skills/omada-ui-kit/scripts/query-catalog.mjs template cbc-central --html',
    html: cbcCentralHtml,
    tsx: cbcCentralTsx,
  },
];

export const TemplatesSection: React.FC = () => {
  const { toast } = useOmadaFeedback();
  const [inspecting, setInspecting] = useState<TemplateItem | null>(null);
  const [codeTab, setCodeTab] = useState<'html' | 'tsx'>('html');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copySource = async (id: string, label: string, content: string) => {
    try {
      await navigator.clipboard?.writeText(content);
      setCopiedId(id);
      toast.success(`Copied ${label}`);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast.info(`Prepared ${label}`);
    }
  };

  return (
    <div className="space-y-6">
      <SPageHeader
        title="Full-Page Starter Templates"
        description="Ready-to-run Single-File HTML (CDN zero-build) & React TSX page templates derived directly from skills/omada-ui-kit/templates/."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {TEMPLATES.map((tpl) => (
          <SCard
            key={tpl.id}
            title={tpl.title}
            subtitle={tpl.cliCommand}
            extra={
              <SButton
                size="small"
                variant="outline"
                icon={<Code2 size={13} />}
                onClick={() => {
                  setInspecting(tpl);
                  setCodeTab('html');
                }}
              >
                View Code
              </SButton>
            }
          >
            <p className="mt-0 mb-3 text-sm leading-5 text-[var(--omada-text-secondary)]">
              {tpl.summary}
            </p>
            <div className="mb-4 flex flex-wrap gap-1.5">
              {tpl.blocks.map((blockName) => (
                <STag key={blockName} color="green">
                  {blockName}
                </STag>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SButton
                size="small"
                variant="primary"
                icon={
                  copiedId === `${tpl.id}-html` ? <Check size={13} /> : <Copy size={13} />
                }
                onClick={() => copySource(`${tpl.id}-html`, `${tpl.id}.html`, tpl.html)}
              >
                Copy Single-File HTML
              </SButton>
              <SButton
                size="small"
                variant="secondary"
                icon={
                  copiedId === `${tpl.id}-tsx` ? <Check size={13} /> : <Copy size={13} />
                }
                onClick={() => copySource(`${tpl.id}-tsx`, `${tpl.id}.tsx`, tpl.tsx)}
              >
                Copy TSX
              </SButton>
            </div>
          </SCard>
        ))}
      </div>

      <SModal
        size="xl"
        open={Boolean(inspecting)}
        title={inspecting ? `Template Source: ${inspecting.title}` : ''}
        onCancel={() => setInspecting(null)}
        onOk={() =>
          inspecting &&
          copySource(
            `${inspecting.id}-modal`,
            `${inspecting.id}.${codeTab}`,
            codeTab === 'html' ? inspecting.html : inspecting.tsx,
          )
        }
        okText={`Copy ${codeTab.toUpperCase()}`}
        cancelText="Close"
        destroyOnHidden
      >
        {inspecting && (
          <div className="space-y-3">
            <STabs
              activeKey={codeTab}
              onChange={(key) => setCodeTab(key as 'html' | 'tsx')}
              items={[
                { key: 'html', label: `Single-File HTML (${inspecting.id}.html)` },
                { key: 'tsx', label: `React TSX (${inspecting.id}.tsx)` },
              ]}
            />
            <pre className="max-h-[460px] overflow-auto rounded-md border border-[var(--omada-border-divider)] bg-[var(--omada-bg-field)] p-4 font-mono text-xs leading-5 text-[var(--omada-text-primary)]">
              <code>{codeTab === 'html' ? inspecting.html : inspecting.tsx}</code>
            </pre>
          </div>
        )}
      </SModal>
    </div>
  );
};
