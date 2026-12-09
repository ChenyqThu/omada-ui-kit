#!/usr/bin/env node
/**
 * Omada UI Kit Remote MCP — Pure-Node OAuth 2.1 & Tool Integration Suite
 * Run: pnpm test:mcp  (node --test mcp/mcp.test.mjs)
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { createMcpServer } from './server.mjs';
import { ROOT } from './tools.mjs';

test('omada-ui-kit MCP: OAuth 2.1 (DCR + PKCE + client_credentials), /runtime/*, catalog query & demo hosting', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omada-uikit-mcp-test-'));
  const app = createMcpServer({ port: 0, bind: '127.0.0.1', stateDir: dir });
  try {
    const { publicUrl } = await app.start();
    const ownerKey = fs.readFileSync(app.auth.ownerKeyFile, 'utf8').trim();
    assert.ok(ownerKey.startsWith('omada_uikit_ak_'));

    // 1. Health & Discovery
    const health = await fetch(`${publicUrl}/health`).then((r) => r.json());
    assert.equal(health.ok, true);
    assert.equal(health.toolsCount, 5);
    assert.equal(health.runtimeBuilt, true);

    const prm = await fetch(`${publicUrl}/.well-known/oauth-protected-resource`).then((r) => r.json());
    assert.equal(prm.resource, `${publicUrl}/mcp`);

    const asm = await fetch(`${publicUrl}/.well-known/oauth-authorization-server`).then((r) => r.json());
    assert.equal(asm.registration_endpoint, `${publicUrl}/register`);

    // 2. Self-hosted runtime assets
    const cssResp = await fetch(`${publicUrl}/runtime/style.css`);
    assert.equal(cssResp.status, 200);
    await cssResp.body?.cancel();

    // 3. Unauthenticated /mcp -> 401 + WWW-Authenticate
    const unauth = await fetch(`${publicUrl}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
    });
    assert.equal(unauth.status, 401);
    assert.ok((unauth.headers.get('www-authenticate') || '').includes('resource_metadata='));

    // 4. DCR + PKCE S256 flow
    const dcr = await fetch(`${publicUrl}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name: 'Notion UIKit Test',
        redirect_uris: ['https://notion.so/oauth/callback'],
        grant_types: ['authorization_code', 'refresh_token'],
        token_endpoint_auth_method: 'none',
      }),
    }).then((r) => r.json());
    assert.ok(dcr.client_id.startsWith('omada_uikit_cl_'));

    const verifier = crypto.randomBytes(32).toString('base64url');
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
    const consentHtml = await fetch(
      `${publicUrl}/authorize?client_id=${encodeURIComponent(dcr.client_id)}&redirect_uri=${encodeURIComponent('https://notion.so/oauth/callback')}&response_type=code&code_challenge=${challenge}&code_challenge_method=S256&state=s1`,
    ).then((r) => r.text());
    const csrf = consentHtml.match(/name="csrf_token"\s+value="([^"]+)"/)?.[1];
    assert.ok(csrf);

    const approve = await fetch(`${publicUrl}/authorize`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: dcr.client_id,
        redirect_uri: 'https://notion.so/oauth/callback',
        state: 's1',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        scope: 'read build',
        csrf_token: csrf,
        owner_key: ownerKey,
      }),
    });
    assert.equal(approve.status, 302);
    const code = new URL(approve.headers.get('location')).searchParams.get('code');
    assert.ok(code?.startsWith('omada_uikit_ac_'));

    const pkceTok = await fetch(`${publicUrl}/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: dcr.client_id,
        redirect_uri: 'https://notion.so/oauth/callback',
        code,
        code_verifier: verifier,
      }),
    }).then((r) => r.json());
    assert.ok(pkceTok.access_token?.startsWith('omada_uikit_at_'));

    // 5. MCP initialize -> tools/list -> uikit_query_catalog -> uikit_build_demo (static AST fast path)
    const rpc = (payload) =>
      fetch(`${publicUrl}/mcp`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${pkceTok.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then((r) => r.json());

    const init = await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
    assert.equal(init.result.serverInfo.name, 'omada-ui-kit');

    const list = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    assert.equal(list.result.tools.length, 5);

    const cat = await rpc({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'uikit_query_catalog', arguments: { mode: 'component', query: 'SEmulatorShell' } },
    });
    assert.equal(cat.result.isError, false);
    const catJson = JSON.parse(cat.result.content[0].text);
    assert.equal(catJson.matches[0].name, 'SEmulatorShell');

    const scenesDoc = await rpc({
      jsonrpc: '2.0',
      id: 31,
      method: 'tools/call',
      params: { name: 'uikit_get_docs', arguments: { topic: 'scenes' } },
    });
    assert.notEqual(scenesDoc.result.isError, true);
    assert.ok(scenesDoc.result.content[0].text.includes('SiteHealthHeroScene'));

    const tplHtml = fs.readFileSync(path.join(ROOT, 'skills/omada-ui-kit/templates/dashboard.html'), 'utf8');
    const built = await rpc({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'uikit_build_demo', arguments: { code: tplHtml, format: 'html', slug: 'dash-test', verifyRender: false } },
    });
    assert.equal(built.result.isError, false);
    const builtJson = JSON.parse(built.result.content[0].text);
    assert.equal(builtJson.ok, true);
    assert.ok(builtJson.previewUrl.startsWith(`${publicUrl}/artifacts/dash-test-`));

    const previewResp = await fetch(builtJson.previewUrl);
    assert.equal(previewResp.status, 200);
    assert.ok((previewResp.headers.get('content-security-policy') || '').includes("connect-src 'none'"));
    const previewHtml = await previewResp.text();
    assert.ok(previewHtml.includes('/runtime/standalone.js'));
    assert.equal(previewHtml.includes('@babel/standalone'), false, 'Hosted preview must pre-transpile JSX server-side');
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
