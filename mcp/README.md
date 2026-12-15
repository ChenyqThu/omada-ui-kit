# Omada UI Kit Remote MCP (`@chenyqthu/omada-ui-kit@0.9.0`)

Full-power **Streamable HTTP MCP** server with dual-mode **OAuth 2.1 + Static Bearer API Key** authentication, self-hosted `/runtime/*` React 19 + Ant Design 6 + ECharts standalone bundle, server-side JSX/TSX pre-transpilation, Headless Chrome WCAG 2.1 AA + `<||` overlap verification, and live `window.__OMADA_AGENT__` inspection.

## Endpoints
- **MCP Streamable HTTP**: `https://omada-uikit.chenge.ink/mcp`
- **OAuth 2.1 Discovery**:
  - `https://omada-uikit.chenge.ink/.well-known/oauth-protected-resource`
  - `https://omada-uikit.chenge.ink/.well-known/oauth-authorization-server`
- **Health**: `https://omada-uikit.chenge.ink/health`
- **Self-Hosted Runtime**: `https://omada-uikit.chenge.ink/runtime/{standalone.js,style.css,assets/...}`
- **Hosted Prototypes**: `https://omada-uikit.chenge.ink/artifacts/<slug>-<16hex>.html` (30-day TTL, CSP `connect-src 'none'`) + `*.portable.html` download
- **Self-Update (`POST /admin/update`)**: Owner API Key endpoint used by `pnpm sync:mcp` / `pnpm sync:release` to pull `origin/main`, run `pnpm install --frozen-lockfile && pnpm build:lib`, sync Mac mini global skills, and exit cleanly so `launchd` restarts onto the new version.

## Exposed MCP Tools (5)
| Tool | Purpose |
| :--- | :--- |
| `uikit_get_docs` | Progressive-disclosure docs (`overview`, `skill`, `llms`, `standalone`, `blocks`, `layout`, `input`, `data-display`, `charts`, `feedback`, `emulator-v6`, `scenes`, `assets`, `agent`, `custom-component`) |
| `uikit_query_catalog` | Fast catalog lookup for exact `<S*>` TypeScript props, 610 `<SIcon>` slugs, product/illustration/client/brand assets, tokens, recipes, and `.html`/`.tsx` page templates |
| `uikit_verify_demo` | Run AST + Headless Chrome WCAG 2.1 AA + `<||` quick-drawer overlap + `__OMADA_AGENT__` verification on `.html` or `.tsx` code without publishing |
| `uikit_build_demo` | Verify, pre-transpile JSX/TSX server-side onto same-origin `/runtime/*`, and host a live HTTPS interactive Controller v6.4 prototype URL (+ portable downloadable HTML) |
| `uikit_inspect_agent_bridge` | Open a hosted prototype in Headless Chrome, read `window.__OMADA_AGENT__.snapshot()` (`[REDACTED]` secrets enforced), and execute interactive steps via `actAsync()` |

## Ecosystem Boundaries
- **This MCP (`https://omada-uikit.chenge.ink/mcp`)**: Authentic Omada Controller v6.4 React `S*` interactive UI prototypes, Controlled Reel Scenes & PRD demos.
- **`omada-design-system` (`https://omada-ds.chenge.ink/mcp`)**: Separate live Remote MCP for 1920×1080 editable `.pptx` decks, borderless A4 `.pdf` flyers/datasheets, 27-type editorial diagrams, AntV X6 flows, multi-level radars, Smart Axis-Break timelines, and Stageshow web motion.
- **`omada-reel` (`LIVE at https://omada-reel.chenge.ink/mcp`)**: Separate live Remote MCP for rendered MP4 launch/promo films, FilmManifest validation, keyframe contact sheets, and G0–G4 QA telemetry (not exposed by this MCP).

## Client Connection Recipes
1. **Notion AI / Claude.ai Web Connectors (OAuth 2.1 + PKCE)**:
   - Add MCP Server URL `https://omada-uikit.chenge.ink/mcp`, paste your Owner API Key (`~/.omada-ui-kit-mcp/owner-key.txt` on Mac mini) in the `/authorize` consent page, and click **Approve & Connect**.
2. **Claude Code / Cursor / Antigravity (Bearer Header)**:
   ```json
   {
     "mcpServers": {
       "omada-ui-kit": {
         "type": "http",
         "url": "https://omada-uikit.chenge.ink/mcp",
         "headers": {
           "Authorization": "Bearer <YOUR_OMADA_UIKIT_API_KEY>"
         }
       }
     }
   }
   ```
