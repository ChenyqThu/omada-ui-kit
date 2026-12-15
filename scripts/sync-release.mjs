#!/usr/bin/env node
/**
 * End-to-end release alignment verifier & Mac mini Remote MCP updater.
 * Usage:
 *   node scripts/sync-release.mjs [--mcp-only] [--skip-ssh]
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const args = new Set(process.argv.slice(2));
const mcpOnly = args.has('--mcp-only');
const skipSsh = args.has('--skip-ssh');

function run(cmd, cmdArgs, opts = {}) {
  return execFileSync(cmd, cmdArgs, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...opts,
  }).trim();
}

function assert(cond, message) {
  if (!cond) {
    throw new Error(message);
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function loadMcpCredentials() {
  const stateDir =
    process.env.OMADA_UIKIT_MCP_STATE_DIR || path.join(os.homedir(), '.omada-ui-kit-mcp');
  let publicUrl = (process.env.OMADA_UIKIT_PUBLIC_URL || '').replace(/\/+$/, '');
  let ownerKey = (process.env.OMADA_UIKIT_OWNER_KEY || '').trim();

  const credsPath = path.join(stateDir, 'credentials-mbp.json');
  if (fs.existsSync(credsPath)) {
    try {
      const creds = readJson(credsPath);
      if (!publicUrl && typeof creds.public_url === 'string') {
        publicUrl = creds.public_url.replace(/\/+$/, '');
      }
      if (!ownerKey && typeof creds.owner_api_key === 'string') {
        ownerKey = creds.owner_api_key.trim();
      }
    } catch {
      // Ignore malformed local credentials cache and try fallback
    }
  }

  const ownerKeyFile = path.join(stateDir, 'owner-key.txt');
  if (!ownerKey && fs.existsSync(ownerKeyFile)) {
    ownerKey = fs.readFileSync(ownerKeyFile, 'utf8').trim();
  }

  return {
    publicUrl: publicUrl || 'https://omada-uikit.chenge.ink',
    ownerKey,
  };
}

function verifyLocalAndGit(pkg) {
  console.log(`==> [1/5] Checking local manifests & git tags for ${pkg.name}@${pkg.version}`);
  for (const manifestRel of ['plugin.json', '.claude-plugin/plugin.json']) {
    const manifest = readJson(path.join(ROOT_DIR, manifestRel));
    assert(
      manifest.version === pkg.version,
      `${manifestRel} version (${manifest.version}) !== package.json (${pkg.version})`,
    );
  }

  const expectedPinned = `${pkg.name}@${pkg.version}`;
  for (const docRel of ['skills/omada-ui-kit/SKILL.md', 'README.md', 'mcp/README.md']) {
    const text = fs.readFileSync(path.join(ROOT_DIR, docRel), 'utf8');
    assert(text.includes(expectedPinned), `${docRel} does not contain ${expectedPinned}`);
  }

  const dirty = run('git', ['status', '--porcelain']);
  assert(dirty === '', `Git working tree is dirty:\n${dirty}`);

  const latestTag = run('git', ['describe', '--tags', '--abbrev=0']);
  assert(
    latestTag === `v${pkg.version}`,
    `Latest git tag (${latestTag}) !== v${pkg.version}`,
  );
  console.log(`  ✓ Manifests, docs, clean working tree & tag v${pkg.version} verified.`);
}

function syncLocalSkills() {
  console.log('==> [2/5] Syncing local global agent skills');
  execFileSync(process.execPath, [path.join(ROOT_DIR, 'scripts/sync-local-skill.mjs')], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
}

function ensureGithubRelease(version) {
  const tag = `v${version}`;
  console.log(`==> [3/5] Checking GitHub Release ${tag}`);
  const check = spawnSync('gh', ['release', 'view', tag, '--json', 'tagName,url'], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
  });
  if (check.status === 0) {
    const info = JSON.parse(check.stdout);
    console.log(`  ✓ GitHub Release ${tag} exists: ${info.url}`);
    return;
  }
  console.log(`  Creating missing GitHub Release ${tag}...`);
  const created = spawnSync(
    'gh',
    ['release', 'create', tag, '--generate-notes', '--title', tag],
    { cwd: ROOT_DIR, stdio: 'inherit' },
  );
  assert(created.status === 0, `Failed to create GitHub Release ${tag}`);
}

async function verifyNpmAndCdn(pkg) {
  console.log(`==> [4/5] Verifying npm registry & jsDelivr CDN for ${pkg.name}@${pkg.version}`);
  const npmUrl = `https://registry.npmjs.org/${encodeURIComponent(pkg.name).replace('%40', '@')}/${pkg.version}`;
  const npmRes = await fetch(npmUrl, { signal: AbortSignal.timeout(15_000) });
  assert(
    npmRes.ok,
    `npm registry returned HTTP ${npmRes.status} for ${pkg.name}@${pkg.version}`,
  );

  const cdnBase = `https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}`;
  const pkgCdnUrl = `${cdnBase}/package.json`;
  let cdnRes = await fetch(pkgCdnUrl, { signal: AbortSignal.timeout(15_000) });
  if (!cdnRes.ok) {
    for (const rel of ['package.json', 'dist/style.css', 'dist/standalone.js']) {
      await fetch(`https://purge.jsdelivr.net/npm/${pkg.name}@${pkg.version}/${rel}`, {
        signal: AbortSignal.timeout(10_000),
      }).catch(() => {});
    }
    await new Promise((r) => setTimeout(r, 3000));
    cdnRes = await fetch(pkgCdnUrl, { signal: AbortSignal.timeout(15_000) });
  }
  assert(cdnRes.ok, `jsDelivr CDN returned HTTP ${cdnRes.status} for ${pkgCdnUrl}`);
  const cdnPkg = await cdnRes.json();
  assert(
    cdnPkg.version === pkg.version,
    `jsDelivr CDN version (${cdnPkg.version}) !== ${pkg.version}`,
  );
  console.log(`  ✓ npm & jsDelivr CDN both serving ${pkg.name}@${pkg.version}.`);
}

async function fetchHealth(publicUrl) {
  const res = await fetch(`${publicUrl}/health`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) {
    throw new Error(`Health endpoint returned HTTP ${res.status}`);
  }
  return await res.json();
}

function resolveSshTarget() {
  const candidates = [
    process.env.OMADA_UIKIT_SSH_TARGET?.trim(),
    'chenyuanquan@chenyuanquandeMac-mini.local',
    'chenyuanquan@10.176.48.85',
    'chenyuanquan@100.98.144.119',
  ].filter(Boolean);

  for (const target of candidates) {
    const probe = spawnSync(
      'ssh',
      [
        '-o',
        'BatchMode=yes',
        '-o',
        'StrictHostKeyChecking=accept-new',
        '-o',
        'ConnectTimeout=3',
        target,
        'true',
      ],
      { stdio: 'ignore' },
    );
    if (probe.status === 0) {
      return { target, batchMode: true };
    }
  }
  return { target: 'mac-mini', batchMode: false };
}

function runRemoteSshCommand({ target, batchMode }, remoteCmd) {
  const sshArgs = batchMode
    ? ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10', target, remoteCmd]
    : ['-o', 'ConnectTimeout=75', target, remoteCmd];
  return spawnSync('ssh', sshArgs, { cwd: ROOT_DIR, stdio: 'inherit' });
}

async function waitForHealthVersion(publicUrl, expectedVersion, attempts) {
  let health = null;
  for (let i = 0; i < attempts; i += 1) {
    await new Promise((r) => setTimeout(r, 2000));
    try {
      health = await fetchHealth(publicUrl);
      if (health.ok && health.version === expectedVersion) {
        return health;
      }
    } catch {
      // Daemon may be restarting under launchd KeepAlive
    }
  }
  return health;
}

async function syncRemoteMcp(pkg) {
  const stepLabel = mcpOnly ? '[1/1]' : '[5/5]';
  console.log(`==> ${stepLabel} Updating Remote MCP on Mac mini (${pkg.version})`);
  const { publicUrl, ownerKey } = loadMcpCredentials();
  assert(
    Boolean(ownerKey),
    'Missing Owner API Key (set OMADA_UIKIT_OWNER_KEY or store in ~/.omada-ui-kit-mcp/credentials-mbp.json)',
  );

  let updateRes = null;
  let updateBody = {};
  let updateErr = null;
  try {
    updateRes = await fetch(`${publicUrl}/admin/update`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerKey}` },
      signal: AbortSignal.timeout(180_000),
    });
    updateBody = await updateRes.json().catch(() => ({}));
  } catch (err) {
    updateErr = err;
  }

  if (!updateRes?.ok || !updateBody.ok) {
    const failureDetail = updateErr
      ? updateErr instanceof Error
        ? updateErr.message
        : String(updateErr)
      : `HTTP ${updateRes.status}: ${JSON.stringify(updateBody)}`;

    if (!skipSsh) {
      const sshInfo = resolveSshTarget();
      if (sshInfo.batchMode) {
        console.log(
          `  ! Remote /admin/update failed (${failureDetail}); recovering via direct SSH (${sshInfo.target})...`,
        );
        const sshRes = runRemoteSshCommand(
          sshInfo,
          'export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" && cd ~/Projects/omada-ui-kit && git fetch origin && git checkout main && git pull --ff-only origin main && (pnpm install --frozen-lockfile || pnpm install) && pnpm build:lib && node scripts/sync-local-skill.mjs && launchctl kickstart -k "gui/$(id -u)/ink.chenge.omada-uikit-mcp"',
        );
        assert(
          sshRes.status === 0,
          `Direct SSH recovery via ${sshInfo.target} failed (exit ${sshRes.status})`,
        );
        const recovered = await waitForHealthVersion(publicUrl, pkg.version, 6);
        assert(
          recovered?.ok && recovered.version === pkg.version,
          `Remote MCP /health version is ${recovered?.version ?? 'unreachable'} (expected ${pkg.version})`,
        );
        console.log(
          `  ✓ Remote MCP /health verified after direct SSH recovery: v${recovered.version} (${publicUrl})`,
        );
        return;
      }
    }

    throw new Error(`Remote /admin/update failed (${failureDetail})`);
  }

  console.log(
    `  ✓ Remote /admin/update built commit ${updateBody.commit || 'unknown'} (restarting=${Boolean(updateBody.restarting)})`,
  );

  let health = await waitForHealthVersion(publicUrl, pkg.version, 8);
  if (health?.ok && health.version === pkg.version) {
    console.log(`  ✓ Remote MCP /health verified: v${health.version} (${publicUrl})`);
    return;
  }

  if (!skipSsh) {
    const sshInfo = resolveSshTarget();
    const viaHint = sshInfo.batchMode
      ? `direct SSH (${sshInfo.target})`
      : `ssh ${sshInfo.target} (approve Cloudflare Access in browser if prompted)`;
    console.log(
      `  ! Remote disk updated to commit ${updateBody.commit || 'HEAD'}, restarting pre-0.9.0 launchd daemon via ${viaHint}...`,
    );
    const sshRes = runRemoteSshCommand(
      sshInfo,
      'export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" && launchctl kickstart -k "gui/$(id -u)/ink.chenge.omada-uikit-mcp" && node ~/Projects/omada-ui-kit/scripts/sync-local-skill.mjs',
    );
    assert(
      sshRes.status === 0,
      `ssh ${sshInfo.target} kickstart failed (exit ${sshRes.status}); approve Cloudflare Access or run 'bash ~/Projects/omada-ui-kit/mcp/deploy/install-mac-mini.sh' on Mac mini.`,
    );

    health = await waitForHealthVersion(publicUrl, pkg.version, 6);
    if (health?.ok && health.version === pkg.version) {
      console.log(`  ✓ Remote MCP /health verified after restart: v${health.version} (${publicUrl})`);
      return;
    }
  }

  throw new Error(
    `Remote MCP /health version is ${health?.version ?? 'unreachable'} (expected ${pkg.version})`,
  );
}

function reportConsumerDrift() {
  const driftScript = path.resolve(ROOT_DIR, '../omada-agent-kit/scripts/check-drift.mjs');
  if (!fs.existsSync(driftScript)) return;
  const res = spawnSync(process.execPath, [driftScript, '--live'], {
    cwd: path.dirname(path.dirname(driftScript)),
    encoding: 'utf8',
  });
  const output = res.stdout || '';
  const match = output.match(/(^|\n)uikit\n([\s\S]*?)(?=\n[a-z]+\n|\n共 )/);
  if (match) {
    console.log('\n==> Downstream Consumer Drift Summary (omada-agent-kit):');
    console.log(`uikit\n${match[2]}`);
  }
}

async function main() {
  const pkg = readJson(path.join(ROOT_DIR, 'package.json'));
  if (!mcpOnly) {
    verifyLocalAndGit(pkg);
    syncLocalSkills();
    ensureGithubRelease(pkg.version);
    await verifyNpmAndCdn(pkg);
  }
  await syncRemoteMcp(pkg);
  reportConsumerDrift();
  console.log(`\nDONE: Release ${pkg.name}@${pkg.version} is synchronized.`);
}

main().catch((err) => {
  console.error(`ERROR [sync-release]: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
