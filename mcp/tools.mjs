/**
 * Omada UI Kit — Remote MCP Tools (`@chenyqthu/omada-ui-kit`).
 * Exposes progressive-disclosure docs, deterministic catalog queries,
 * AST + Headless Chrome WCAG 2.1 AA demo verification, self-hosted
 * pre-transpiled prototype hosting, and live `window.__OMADA_AGENT__` inspection.
 */
import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');

const SKILL_DIR = path.join(ROOT, 'skills/omada-ui-kit');
const CATALOG_PATH = path.join(SKILL_DIR, 'references/catalog.json');
const TEMPLATES_DIR = path.join(SKILL_DIR, 'templates');
const VERIFY_SCRIPT = path.join(SKILL_DIR, 'scripts/verify-demo.mjs');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const ARTIFACT_TTL_MS = Number(process.env.OMADA_UIKIT_ARTIFACT_TTL_DAYS || 30) * 24 * 3600 * 1000;
const ARTIFACT_ID_RE = /^[a-z0-9][a-z0-9._-]{3,120}\.html$/;

// Concurrency limiter for Headless Chrome operations
let activeChrome = 0;
const chromeQueue = [];
const MAX_CHROME = 2;

function withChromeSlot(fn) {
  return new Promise((resolve, reject) => {
    const run = async () => {
      activeChrome += 1;
      try {
        resolve(await fn());
      } catch (err) {
        reject(err);
      } finally {
        activeChrome -= 1;
        const next = chromeQueue.shift();
        if (next) next();
      }
    };
    if (activeChrome < MAX_CHROME) run();
    else chromeQueue.push(run);
  });
}

export function findChromeExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

let cachedCatalog = null;
let cachedCatalogMtime = 0;

function getCatalog() {
  const st = fs.statSync(CATALOG_PATH);
  if (!cachedCatalog || st.mtimeMs !== cachedCatalogMtime) {
    cachedCatalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
    cachedCatalogMtime = st.mtimeMs;
  }
  return cachedCatalog;
}

function sanitizeSlug(raw, fallback = 'omada-demo') {
  const s = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || fallback;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function pruneOldArtifacts(artifactsDir) {
  if (!fs.existsSync(artifactsDir)) return 0;
  const cutoff = Date.now() - ARTIFACT_TTL_MS;
  let removed = 0;
  for (const name of fs.readdirSync(artifactsDir)) {
    const p = path.join(artifactsDir, name);
    try {
      const st = fs.statSync(p);
      if (st.isFile() && st.mtimeMs < cutoff) {
        fs.unlinkSync(p);
        removed += 1;
      }
    } catch {}
  }
  return removed;
}

function safeReadSkillFile(relPath, maxChars = 60000) {
  const abs = path.resolve(SKILL_DIR, relPath);
  if (!abs.startsWith(SKILL_DIR + path.sep) && abs !== SKILL_DIR) {
    throw new Error(`Path outside skill directory: ${relPath}`);
  }
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    throw new Error(`Doc file not found: ${relPath}`);
  }
  const content = fs.readFileSync(abs, 'utf8');
  return content.length > maxChars
    ? `${content.slice(0, maxChars)}\n\n... [truncated ${content.length - maxChars} chars]`
    : content;
}

async function runVerifyDemoScript(code, { format = 'html', render = true, strictContrast = false } = {}) {
  const ext = format === 'tsx' ? 'tsx' : 'html';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'omada-uikit-verify-'));
  const targetFile = path.join(tmpDir, ext === 'tsx' ? 'Demo.tsx' : 'demo.html');
  fs.writeFileSync(targetFile, code, 'utf8');

  const cliArgs = [VERIFY_SCRIPT];
  if (render) cliArgs.push('--render');
  if (strictContrast) cliArgs.push('--strict-contrast');
  cliArgs.push(targetFile);

  const execVerify = async () => {
    try {
      const { stdout, stderr } = await execFileAsync(process.execPath, cliArgs, {
        cwd: ROOT,
        maxBuffer: 4 * 1024 * 1024,
        timeout: 60000,
      });
      return { exitCode: 0, stdout, stderr };
    } catch (err) {
      return {
        exitCode: typeof err.code === 'number' ? err.code : 1,
        stdout: err.stdout || '',
        stderr: err.stderr || err.message || '',
      };
    }
  };

  try {
    const res = render ? await withChromeSlot(execVerify) : await execVerify();
    const lines = `${res.stdout}\n${res.stderr}`
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const errors = lines.filter((l) => /^ERROR\b/i.test(l));
    const warnings = lines.filter((l) => /^WARN\b/i.test(l));
    const passes = lines.filter((l) => /^PASS\b/i.test(l));
    return {
      ok: res.exitCode === 0 && errors.length === 0,
      format: ext,
      stage: render ? 'render' : 'static',
      errors,
      warnings,
      summary: passes.join(' | ') || (res.exitCode === 0 ? 'Verification passed' : errors[0] || 'Verification failed'),
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function compileHostedAndPortableHtml(code, { format = 'html', title = 'Omada Controller v6.3 Demo' } = {}) {
  const tsMod = await import('typescript');
  const ts = tsMod.default ?? tsMod;
  const ver = PKG.version;
  const cdnBase = `https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@${ver}/dist`;
  const babelCdn = 'https://cdn.jsdelivr.net/npm/@babel/standalone@7.28.4/babel.min.js';

  if (format === 'html') {
    // 1. Self-hosted pre-transpiled HTML using same-origin /runtime/* (zero external CDN, instant load)
    let hosted = code
      .replace(/(?:https?:)?\/\/cdn\.jsdelivr\.net\/npm\/@chenyqthu\/omada-ui-kit@[^/"']+\/dist\//g, '/runtime/')
      .replace(/(["'])\.\.\/dist\//g, '$1/runtime/')
      .replace(/<script\b[^>]*src\s*=\s*["'][^"']*@babel\/standalone[^"']*["'][^>]*>\s*<\/script>/gi, '');

    hosted = hosted.replace(
      /<script\b([^>]*\btype\s*=\s*["']text\/babel["'][^>]*)>([\s\S]*?)<\/script>/gi,
      (_full, _attrs, body) => {
        const transpiled = ts.transpileModule(body, {
          fileName: 'demo.tsx',
          compilerOptions: {
            target: ts.ScriptTarget.ES2020,
            module: ts.ModuleKind.None,
            jsx: ts.JsxEmit.React,
            jsxFactory: 'OmadaUI.React.createElement',
            jsxFragmentFactory: 'OmadaUI.React.Fragment',
          },
        });
        const safeJs = transpiled.outputText.replace(/<\/script>/gi, '<\\/script>');
        return `<script>\n${safeJs}\n</script>`;
      },
    );

    // 2. Portable standalone download (pinned CDN URLs)
    const portable = code.replace(/(["'])(?:\.\.\/dist|\/runtime)\//g, `$1${cdnBase}/`);
    return { hostedHtml: hosted, portableHtml: portable };
  }

  // format === 'tsx'
  const transpiled = ts.transpileModule(code, {
    fileName: 'Demo.tsx',
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  });
  const safeCjs = transpiled.outputText.replace(/<\/script>/gi, '<\\/script>');
  const alreadyHasProvider = code.includes('<OmadaProvider');
  const renderExpr = alreadyHasProvider
    ? 'node'
    : "React.createElement(window.OmadaUI.OmadaProvider, { defaultThemeMode: 'light' }, node)";

  const buildHarness = (cssUrl, jsUrl) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="${cssUrl}" />
    <script src="${jsUrl}"></script>
  </head>
  <body style="margin: 0;">
    <div id="root"></div>
    <script>
      (function () {
        const React = window.OmadaUI.React;
        const lucideFallback = new Proxy({}, {
          get: (_target, prop) => {
            if (prop === '__esModule') return true;
            return function LucideStub(props) {
              const sz = (props && props.size) || 16;
              return React.createElement('svg', {
                width: sz,
                height: sz,
                viewBox: '0 0 16 16',
                'aria-hidden': 'true',
                className: props && props.className,
                style: props && props.style,
              });
            };
          }
        });
        function requireShim(spec) {
          if (spec === 'react') return window.OmadaUI.React;
          if (spec === 'react-dom' || spec === 'react-dom/client') return window.OmadaUI.ReactDOM;
          if (spec.endsWith('.css')) return {};
          if (spec === 'antd' || spec.startsWith('antd/')) return window.OmadaUI.antd;
          if (spec === '@ant-design/icons') return window.OmadaUI.AntdIcons;
          if (spec === 'lucide-react') return lucideFallback;
          if (
            spec === '@chenyqthu/omada-ui-kit' ||
            spec.startsWith('@chenyqthu/omada-ui-kit/') ||
            spec === '@/omada' ||
            spec.startsWith('@/omada/')
          ) {
            return window.OmadaUI;
          }
          throw new Error('Unsupported import in standalone harness: ' + spec);
        }
        const module = { exports: {} };
        const exports = module.exports;
        (function (require, module, exports, React) {
${safeCjs}
        })(requireShim, module, exports, React);

        const modExports = module.exports || {};
        let TargetComp = modExports.default;
        if (typeof TargetComp !== 'function') {
          for (const key of Object.keys(modExports)) {
            if (/^[A-Z]/.test(key) && typeof modExports[key] === 'function') {
              TargetComp = modExports[key];
              break;
            }
          }
        }
        if (typeof TargetComp !== 'function') {
          throw new Error('No exported React component found in Demo.tsx');
        }
        const node = React.createElement(TargetComp);
        window.OmadaUI.render(${renderExpr}, '#root');
      })();
    </script>
  </body>
</html>`;

  return {
    hostedHtml: buildHarness('/runtime/style.css', '/runtime/standalone.js'),
    portableHtml: buildHarness(`${cdnBase}/style.css`, `${cdnBase}/standalone.js`).replace(
      '</head>',
      `  <!-- Pre-transpiled from TSX; original Babel CDN reference: ${babelCdn} -->\n  </head>`,
    ),
  };
}

export const TOOLS = [
  {
    name: 'uikit_get_docs',
    description:
      `Read Omada UI Kit (@chenyqthu/omada-ui-kit@${PKG.version}) progressive-disclosure documentation on demand: overview, SKILL.md guardrails, standalone bundle guide, blocks, layout, inputs, data-display, charts, feedback, emulator-v6, scenes (deterministic Remotion Reel models), assets, agent bridge, and custom-component formulas.`,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          enum: [
            'overview',
            'skill',
            'llms',
            'standalone',
            'blocks',
            'layout',
            'input',
            'data-display',
            'charts',
            'feedback',
            'emulator-v6',
            'scenes',
            'assets',
            'agent',
            'custom-component',
          ],
          description: 'Which documentation slice to retrieve.',
        },
      },
      required: ['topic'],
    },
  },
  {
    name: 'uikit_query_catalog',
    description:
      'Query the verified Omada Controller v6.4 catalog (catalog.json): exact TypeScript props for any S* component or Reel Scene, icon/product/illustration/client/brand slugs, semantic tokens, recipes, or full starter page templates (.html / .tsx). Always query before writing components or slugs to avoid hallucinating props.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: [
            'info',
            'list-components',
            'component',
            'search-icons',
            'search-assets',
            'tokens',
            'recipes',
            'templates',
            'template',
          ],
          default: 'info',
        },
        query: {
          type: 'string',
          description: 'Component name (mode=component), keyword (search-icons/search-assets/recipes), or template ID (mode=template).',
        },
        category: {
          type: 'string',
          description: 'Category filter for list-components, or "light"/"dark" for tokens.',
        },
        assetGroup: {
          type: 'string',
          enum: ['products', 'illustrations', 'clients', 'brand'],
          description: 'Required when mode=search-assets.',
        },
        format: {
          type: 'string',
          enum: ['html', 'tsx'],
          default: 'html',
          description: 'Template output format when mode=template.',
        },
        limit: { type: 'integer', default: 25 },
      },
    },
  },
  {
    name: 'uikit_verify_demo',
    description:
      'Run Omada UI Kit AST + Headless Chrome WCAG 2.1 AA verifier (verify-demo.mjs) on .html or .tsx demo code without publishing. Catches hallucinated S* props/slugs, deprecated AntD props, SEmulatorShell <|| quick-drawer overlaps, broken assets, Agent Bridge issues, and axe accessibility violations.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'Full single-file HTML (<script type="text/babel">) or React TSX source.' },
        format: { type: 'string', enum: ['html', 'tsx'], default: 'html' },
        render: { type: 'boolean', default: true, description: 'Run live Headless Chrome + axe-core verification.' },
        strictContrast: { type: 'boolean', default: false },
      },
      required: ['code'],
    },
  },
  {
    name: 'uikit_build_demo',
    description:
      'Compile, verify (AST + Headless Chrome + WCAG 2.1 AA + <|| overlap check + __OMADA_AGENT__ check), and host an interactive Omada Controller v6.3 PRD prototype from .html or .tsx code. Pre-transpiles JSX server-side onto self-hosted /runtime/* (zero CDN required) and returns a live HTTPS previewUrl plus a portable downloadable HTML URL.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'Full single-file HTML (<script type="text/babel">) or React TSX component source.' },
        format: { type: 'string', enum: ['html', 'tsx'], default: 'html' },
        title: { type: 'string', default: 'Omada Controller v6.3 Demo' },
        slug: { type: 'string', default: 'omada-demo' },
        verifyRender: { type: 'boolean', default: true },
        strictContrast: { type: 'boolean', default: false },
      },
      required: ['code'],
    },
  },
  {
    name: 'uikit_inspect_agent_bridge',
    description:
      'Open a hosted Omada UI Kit prototype in Headless Chrome, read window.__OMADA_AGENT__.snapshot() ([REDACTED] secrets enforced), and optionally run interactive steps via actAsync({ steps }) to verify end-to-end UI workflows.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        artifactId: { type: 'string', description: 'artifactId returned by uikit_build_demo (e.g. "ap-console-a1b2c3d4e5f60708.html").' },
        steps: {
          type: 'array',
          description: 'Optional steps array passed to window.__OMADA_AGENT__.actAsync({ steps }).',
          items: { type: 'object' },
        },
      },
      required: ['artifactId'],
    },
  },
];

function jsonContent(obj, isError = false) {
  return {
    content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }],
    isError,
  };
}

export async function callTool(name, rawArgs = {}, ctx) {
  const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};
  const { publicUrl, localBaseUrl, artifactsDir } = ctx;
  fs.mkdirSync(artifactsDir, { recursive: true });

  try {
    if (name === 'uikit_get_docs') {
      const topic = args.topic;
      if (topic === 'overview') {
        const catalog = getCatalog();
        return jsonContent({
          package: catalog.package,
          counts: catalog.counts,
          templates: (catalog.templates || []).map((t) => ({ id: t.id, title: t.title, summary: t.summary })),
          tools: TOOLS.map((t) => t.name),
          ecosystemBoundaries: {
            providedByThisMcp: [
              'Authentic Omada Controller v6.4 React S* component library (Ant Design 6 + Omada tokens + ECharts + 610 Figma SIcon slugs + SProductImage/SIllustration/SClientIcon/SBrandAsset + 9 Controlled Reel Scene models)',
              'Server-side JSX/TSX pre-transpilation & self-hosted interactive prototype URLs (/runtime/* + /artifacts/*)',
              'Full AST + Headless Chrome + WCAG 2.1 AA + SEmulatorShell <|| overlap + window.__OMADA_AGENT__ verification',
              'Live Agent Bridge snapshot() & actAsync() interactive flow testing',
            ],
            siblingMcps: {
              'omada-design-system':
                'LIVE separate Remote MCP at https://omada-ds.chenge.ink/mcp — use for 1920x1080 executive PPTX decks, borderless A4 PDF flyers/datasheets, 27-type editorial diagrams, AntV X6 flows, multi-level capability radars, Smart Axis-Break timelines, and Stageshow web motion.',
              'omada-reel':
                'Separate LIVE Remote MCP at https://omada-reel.chenge.ink/mcp — use for rendered MP4 launch/promo films, FilmManifest linting, 1080p keyframe contact sheets, async Remotion renders, and G0-G4 QA telemetry.',
              'jarvis-kos':
                'Separate knowledge MCP at https://kos.chenge.ink/mcp (source_id: "omada") — query for verified product SKUs, firmware features, and FAQs.',
            },
          },
        });
      }
      if (topic === 'skill') return { content: [{ type: 'text', text: safeReadSkillFile('SKILL.md') }] };
      if (topic === 'llms') return { content: [{ type: 'text', text: safeReadSkillFile('references/llms.txt') }] };
      if (topic === 'standalone') return { content: [{ type: 'text', text: safeReadSkillFile('references/standalone.md') }] };
      const validDocs = [
        'blocks',
        'layout',
        'input',
        'data-display',
        'charts',
        'feedback',
        'emulator-v6',
        'scenes',
        'assets',
        'agent',
        'custom-component',
      ];
      if (validDocs.includes(topic)) {
        return { content: [{ type: 'text', text: safeReadSkillFile(`references/docs/${topic}.md`) }] };
      }
      return jsonContent({ error: `Unsupported topic: ${topic}` }, true);
    }

    if (name === 'uikit_query_catalog') {
      const catalog = getCatalog();
      const mode = args.mode || 'info';
      const q = String(args.query || '').trim();
      const lower = q.toLowerCase();
      const limit = Math.max(1, Math.min(100, Number(args.limit) || 25));

      if (mode === 'info') {
        return jsonContent({ package: catalog.package, counts: catalog.counts });
      }
      if (mode === 'list-components') {
        const cat = String(args.category || '').trim().toLowerCase();
        const items = catalog.components.filter((c) => {
          if (!cat) return c.kind !== 'antd-primitive' && c.kind !== 'data';
          return c.category.toLowerCase() === cat;
        });
        return jsonContent({
          total: items.length,
          categories: [...new Set(catalog.components.map((c) => c.category))],
          components: items.slice(0, limit).map((c) => ({
            name: c.name,
            category: c.category,
            kind: c.kind,
            subpath: c.subpath,
            propCount: c.props?.length || 0,
            description: c.description || '',
          })),
        });
      }
      if (mode === 'component') {
        if (!lower) return jsonContent({ error: 'query (component name) is required for mode=component' }, true);
        const exact = catalog.components.find((c) => c.name.toLowerCase() === lower);
        const matches = exact
          ? [exact]
          : catalog.components.filter((c) => c.name.toLowerCase().includes(lower)).slice(0, 8);
        return jsonContent({ matches });
      }
      if (mode === 'search-icons') {
        const matches = (catalog.assets?.icons || []).filter(
          (i) =>
            !lower ||
            i.name.toLowerCase().includes(lower) ||
            i.category.toLowerCase().includes(lower) ||
            (i.figmaName && i.figmaName.toLowerCase().includes(lower)),
        );
        return jsonContent({
          total: matches.length,
          categories: catalog.assets?.iconCategories || [],
          icons: matches.slice(0, limit),
        });
      }
      if (mode === 'search-assets') {
        const group = args.assetGroup || 'products';
        const list = catalog.assets?.[group] || [];
        const matches = list.filter(
          (e) => !lower || e.name.toLowerCase().includes(lower) || (e.category && e.category.toLowerCase().includes(lower)),
        );
        return jsonContent({ group, total: matches.length, assets: matches.slice(0, limit) });
      }
      if (mode === 'tokens') {
        const theme = args.category === 'dark' ? 'dark' : 'light';
        return jsonContent({
          theme,
          semantic: catalog.tokens.semantic[theme],
          layout: catalog.tokens.layout,
          portColors: catalog.tokens.portColors[theme],
        });
      }
      if (mode === 'recipes') {
        const matches = (catalog.recipes || []).filter(
          (r) =>
            !lower ||
            r.id.toLowerCase().includes(lower) ||
            r.title.toLowerCase().includes(lower) ||
            r.summary.toLowerCase().includes(lower),
        );
        return jsonContent({ total: matches.length, recipes: matches });
      }
      if (mode === 'templates') {
        return jsonContent({ templates: catalog.templates || [] });
      }
      if (mode === 'template') {
        const templates = catalog.templates || [];
        const tpl = templates.find((t) => t.id === q);
        if (!tpl) {
          return jsonContent({ error: `Unknown template "${q}". Available: ${templates.map((t) => t.id).join(', ')}` }, true);
        }
        const ext = args.format === 'tsx' ? 'tsx' : 'html';
        const fp = path.join(TEMPLATES_DIR, `${tpl.id}.${ext}`);
        return { content: [{ type: 'text', text: fs.readFileSync(fp, 'utf8') }] };
      }
      return jsonContent({ error: `Unsupported catalog mode: ${mode}` }, true);
    }

    if (name === 'uikit_verify_demo') {
      const code = String(args.code || '');
      if (!code.trim()) return jsonContent({ error: 'code parameter is required' }, true);
      const res = await runVerifyDemoScript(code, {
        format: args.format || 'html',
        render: args.render !== false,
        strictContrast: Boolean(args.strictContrast),
      });
      return jsonContent(res, !res.ok);
    }

    if (name === 'uikit_build_demo') {
      const code = String(args.code || '');
      if (!code.trim()) return jsonContent({ error: 'code parameter is required' }, true);
      const format = args.format === 'tsx' ? 'tsx' : 'html';
      const verification = await runVerifyDemoScript(code, {
        format,
        render: args.verifyRender !== false,
        strictContrast: Boolean(args.strictContrast),
      });

      const { hostedHtml, portableHtml } = await compileHostedAndPortableHtml(code, {
        format,
        title: args.title || 'Omada Controller v6.3 Demo',
      });

      const slug = sanitizeSlug(args.slug || args.title || 'omada-demo');
      const rand = crypto.randomBytes(8).toString('hex');
      const hostedFile = `${slug}-${rand}.html`;
      const portableFile = `${slug}-${rand}.portable.html`;

      fs.writeFileSync(path.join(artifactsDir, hostedFile), hostedHtml, 'utf8');
      fs.writeFileSync(path.join(artifactsDir, portableFile), portableHtml, 'utf8');

      return jsonContent(
        {
          ok: verification.ok,
          artifactId: hostedFile,
          previewUrl: `${publicUrl}/artifacts/${hostedFile}`,
          portableUrl: `${publicUrl}/artifacts/${portableFile}`,
          bytes: Buffer.byteLength(hostedHtml),
          verification,
        },
        !verification.ok,
      );
    }

    if (name === 'uikit_inspect_agent_bridge') {
      const artifactId = String(args.artifactId || '').trim();
      if (!ARTIFACT_ID_RE.test(artifactId)) {
        return jsonContent({ error: `Invalid artifactId: ${artifactId}` }, true);
      }
      const abs = path.join(artifactsDir, artifactId);
      if (!fs.existsSync(abs)) {
        return jsonContent({ error: `Artifact not found: ${artifactId}` }, true);
      }

      const inspectRes = await withChromeSlot(async () => {
        const playwright = await import('playwright-core');
        const executablePath = findChromeExecutable();
        const browser = await playwright.chromium.launch({
          ...(executablePath ? { executablePath } : {}),
          headless: true,
          args: ['--no-sandbox', '--disable-gpu'],
        });
        const pageErrors = [];
        try {
          const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
          page.on('pageerror', (err) => pageErrors.push(`pageerror: ${err.message}`));
          page.on('console', (msg) => {
            if (msg.type() === 'error') pageErrors.push(`console.error: ${msg.text()}`);
          });
          await page.goto(`${localBaseUrl}/artifacts/${artifactId}`, { waitUntil: 'load', timeout: 20000 });
          await page
            .waitForFunction(
              () => {
                const root = document.getElementById('root');
                return Boolean(root && root.children.length > 0 && window.__OMADA_AGENT__);
              },
              null,
              { timeout: 10000 },
            )
            .catch(() => {});

          const steps = Array.isArray(args.steps) ? args.steps : [];
          const result = await page.evaluate(async (runSteps) => {
            const bridge = window.__OMADA_AGENT__;
            if (!bridge) {
              return { hasAgentBridge: false, initialSnapshot: null, actResult: null, finalSnapshot: null };
            }
            const initialSnapshot = bridge.snapshot();
            let actResult = null;
            let finalSnapshot = initialSnapshot;
            if (runSteps.length > 0) {
              actResult = await bridge.actAsync({ steps: runSteps });
              finalSnapshot = bridge.snapshot();
            }
            return { hasAgentBridge: true, initialSnapshot, actResult, finalSnapshot };
          }, steps);
          return { ...result, pageErrors };
        } finally {
          await browser.close();
        }
      });

      const ok = inspectRes.hasAgentBridge && inspectRes.pageErrors.length === 0;
      return jsonContent({ ok, artifactId, ...inspectRes }, !ok);
    }

    return jsonContent({ error: `Unknown tool: ${name}` }, true);
  } catch (err) {
    return jsonContent({ ok: false, error: err?.message || String(err) }, true);
  }
}
