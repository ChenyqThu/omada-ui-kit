---
name: omada-ui-kit
description: >-
  Build high-fidelity TP-Link Omada Controller v6.4 PRD demos and React UI prototypes
  using the omada-ui-kit component library (`S*` components, Ant Design 6 overrides,
  Figma icons/products/illustrations, and single-file zero-build HTML standalone bundle).
  Activate whenever a user asks to build an Omada demo, network management prototype,
  Controller UI page, or single-file HTML mockup.
---

# Omada UI Kit (`@chenyqthu/omada-ui-kit@0.9.0`)

Build authentic **Omada Controller v6.4** UIs under the **Dual Agent-UI Paradigm**:
- **Build Better**: Load only the needed slice below, compose verified `S*` Blocks/templates, and run `verify-demo.mjs --render` (Chromium + WCAG 2.1 AA + `<||` overlap check).
- **Read & Operate Better**: Wrap pages with `<OmadaAgentProvider exposeWindowBridge>`, add `agentId` to interactive controls (`[REDACTED]` secret masking), and expose `useOmadaAgentAction` over `window.__OMADA_AGENT__` & WebMCP.

## 1. Progressive Disclosure Index (Read On Demand)

| Task / Domain | Read File or Run Command |
| :--- | :--- |
| Overview & subpaths | `references/llms.txt` |
| Single-file HTML (`window.OmadaUI`, `dist/assets/`) | `references/standalone.md` |
| Shells & reusable blocks (`SEmulatorShell`, `SFilterTableBlock`, `SCloudOrgManagerBlock`, `SCentralSiteOverviewBlock`, drawers, wizards) | `references/docs/blocks.md` |
| Layout & headers (`OmadaProvider`, `SAppShell` incl. `central` & `cloud-portal` variants, `SPageHeader`) | `references/docs/layout.md` |
| Inputs, selects, switches, schedules, forms | `references/docs/input.md` |
| Cards, KPIs, `STable`, `STabs`, tags, port panels | `references/docs/data-display.md` |
| ECharts & health gauges/radars/rulers | `references/docs/charts.md` |
| Alerts, modals, drawers, empty states, toasts | `references/docs/feedback.md` |
| v6.4 topology, AI RF, IntelliRecover, OLT PON, VIGI, ACL, settings, CLI | `references/docs/emulator-v6.md` |
| Controlled Reel Scenes (`/scenes`, `motionMode="deterministic"`) | `references/docs/scenes.md` |
| Verified `SIcon`/`SProductImage`/`SIllustration`/`SClientIcon`/`SBrandAsset` slugs | `references/docs/assets.md` or `query-catalog.mjs search-icons <q>` |
| Agent Bridge & WebMCP (`OmadaAgentProvider`, `agentId`, `snapshot`/`query`/`act`) | `references/docs/agent.md` |
| Custom widgets (`useControllableState`, `useSelection`, `useDragSelect`, `useRovingFocus`) | `references/docs/custom-component.md` |
| Single-component props / starter template (`dashboard`, `inventory`, `acl-rules`, `settings`, `analytics-logs`, `topology`, `cloud-portal`, `cbc-central`) | `node scripts/query-catalog.mjs component <Name>` / `template <id> --html` |

## 2. Choose Output Mode

### Mode A — Single-File HTML Demo (Zero Build, `file://` Safe)

Use classic `<script>` tags (never `<script type="module">`) and **always pin exact CDN versions** (`@0.9.0` + `@babel/standalone@7.28.4` — never `@latest` or unversioned Babel):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Omada PRD Demo</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@0.9.0/dist/style.css" />
    <script src="https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@0.9.0/dist/standalone.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.28.4/babel.min.js"></script>
  </head>
  <body style="margin: 0;">
    <div id="root"></div>
    <script type="text/babel">
      const { useState } = OmadaUI.React;
      const { OmadaProvider, OmadaAgentProvider, SEmulatorShell, SPageHeader, STable, SButton, SDeviceStatus } = window.OmadaUI;

      function DemoApp() {
        const [activeKey, setActiveKey] = useState('devices');
        return (
          <SEmulatorShell activeKey={activeKey} onSelect={setActiveKey} controllerName="Headquarters Building">
            <div style={{ padding: '20px 44px 24px 24px' }}>
              <SPageHeader
                title="AP Health Overview"
                description="Real-time telemetry across managed access points"
                extra={<SButton variant="primary">Run Diagnostic</SButton>}
              />
              <STable
                agentId="ap.table"
                rowKey="id"
                dataSource={[{ id: '1', name: 'EAP650-Lobby', status: 'connected', clients: 42 }]}
                columns={[
                  { title: 'Device', dataIndex: 'name', key: 'name' },
                  { title: 'Status', dataIndex: 'status', key: 'status', render: (v) => <SDeviceStatus status={v} /> },
                  { title: 'Clients', dataIndex: 'clients', key: 'clients' },
                ]}
              />
            </div>
          </SEmulatorShell>
        );
      }

      OmadaUI.render(
        <OmadaProvider defaultThemeMode="light">
          <OmadaAgentProvider exposeWindowBridge>
            <DemoApp />
          </OmadaAgentProvider>
        </OmadaProvider>,
        '#root',
      );
    </script>
  </body>
</html>
```

### Mode B — React / Vite Project (ESM Subpaths)

Import tree-shakeable subpaths (`/core`, `/blocks`, `/charts`, `/emulator`, `/assets`, `/agent`, `/scenes`):

```tsx
import '@chenyqthu/omada-ui-kit/style.css';
// Or '@chenyqthu/omada-ui-kit/style.scoped.css' with <OmadaProvider syncDocumentTheme={false}>
import { OmadaProvider, SPageHeader, SButton } from '@chenyqthu/omada-ui-kit/core';
import { SEmulatorShell, SFilterTableBlock } from '@chenyqthu/omada-ui-kit/blocks';
import { OmadaAgentProvider } from '@chenyqthu/omada-ui-kit/agent';
```

## 3. Universal Engineering Guardrails

1. **No Hallucinated Symbols or Slugs**: Query `query-catalog.mjs component <Name>` / `search-icons` / `search-assets` before using any `<S*>` prop or asset slug.
2. **Quick-Drawer `<||` Clearance (`44px` / `pr-9`)**: `<SEmulatorShell>` mounts a fixed `36px` `<||` handle at top-right. Reserve clearance via `style={{ padding: '20px 44px 24px 24px' }}` (or default `clearQuickDrawer={true}` on `SFilterTableBlock` / `SSettingsPageShell`). Never mix `className="pr-9"` with inline `style={{ padding: 20 }}`.
3. **Theme & Token Discipline**: Wrap once with `<OmadaProvider>` (pass `motionMode="deterministic"` for Remotion/screenshot capture). Use `var(--omada-*)` tokens instead of hardcoded hex colors. For micro-frontends, use `style.scoped.css` + `<OmadaProvider syncDocumentTheme={false}>`.
4. **No Duplicate Theme Toggle in `<SEmulatorShell>` / `<SAppShell>`**: Both `56px` Top Bars already include a native `Light / Dark / System` switcher. Never render a custom theme toggle button inside `<SPageHeader>` or page body when inside either shell.
5. **Ant Design 6 + Accessibility**: Use `<SButton variant="primary" | "secondary" | "outline" | "danger">` (never `type="primary"`). Never use deprecated AntD v4/v5 props (`visible`, `destroyOnClose`, `overlayClassName`, `dropdownClassName`, `popupClassName`, `bodyStyle`, `headStyle`, `maskStyle`, `bordered={false}`). Provide `aria-label` on icon-only buttons and standalone controls.
6. **Agent-Ready Pages & WebMCP Fast-Path**: Wrap pages in `<OmadaAgentProvider exposeWindowBridge>`, attach `agentId` to interactive controls, and register domain actions via `useOmadaAgentAction`. Browser agents should check `window.__OMADA_AGENT__` / WebMCP (`snapshot`, `query`, `actAsync({ steps })`) before DOM clicking.
7. **TypeScript Project Flag**: Never run bare `tsc` without `-p`; run `pnpm typecheck` or `-p tsconfig.app.json` / `-p tsconfig.templates.json`.
8. **Custom Component 4-Layer Formula**: Reuse AntD shells (`Popover`/`SModal`/`SDrawer`, never custom `createPortal` or `mousedown` outside traps), compose headless hooks (`@chenyqthu/omada-ui-kit/core`), style with `var(--omada-*)`, and bind `useOmadaAgentControl` (`references/docs/custom-component.md`).

## 4. Mandatory Verification Gate & Reporting

1. Run the verifier on every generated/edited demo (`--render` adds Headless Chrome + `axe-core` WCAG 2.1 AA checks; `--against-cdn` tests unrewritten jsDelivr CDN URLs against published npm):
   ```bash
   node scripts/verify-demo.mjs [--render] [--against-cdn] <path-to-demo.html-or-Demo.tsx>
   ```
2. Release sequence for new template/component versions: bump `package.json` → `pnpm build:lib` (syncs CDN version URLs & manifests) → `git push` `main` + `v*` tag → `verify-demo.mjs --render --against-cdn` → `pnpm sync:release` (syncs local skills, GitHub Release, npm/CDN & Mac mini Remote MCP).
3. In React/TSX repos, also run `pnpm typecheck`.
4. Fix all `[ERROR]` findings until exit code is `0`, and **report exact verification commands and exit codes in your final response.**
