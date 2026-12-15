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

import { createAuthStore, DEFAULT_IDENTITY_ISSUER } from './oauth.mjs';
import { createMcpServer } from './server.mjs';
import { ROOT } from './tools.mjs';

const subtle = crypto.webcrypto.subtle;

async function generateEs256KeyPair(kid = 'omada-id-test-v1') {
  const pair = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const privateJwk = await subtle.exportKey('jwk', pair.privateKey);
  const pubRaw = await subtle.exportKey('jwk', pair.publicKey);
  const publicJwk = {
    kty: pubRaw.kty,
    crv: pubRaw.crv,
    x: pubRaw.x,
    y: pubRaw.y,
    kid,
    alg: 'ES256',
    use: 'sig',
  };
  return { kid, privateJwk, publicJwk };
}

async function signEs256Jwt(payload, privateJwk, kid = 'omada-id-test-v1') {
  const key = await subtle.importKey('jwk', privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'ES256', typ: 'JWT', kid })).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(signingInput));
  return `${signingInput}.${Buffer.from(sig).toString('base64url')}`;
}

function flipChar(ch) {
  return ch === 'A' ? 'B' : 'A';
}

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

test('verifyAccessToken: ES256 JWT (valid, cached JWKS, expired, tampered, wrong key/issuer, scope), omada_pat_* introspect, & Owner/OAuth regression', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omada-uikit-auth-unit-'));
  const primaryKey = await generateEs256KeyPair('omada-id-es256-v1');
  const otherKey = await generateEs256KeyPair('omada-id-es256-v1');
  const nowSec = Math.floor(Date.now() / 1000);

  let jwksCalls = 0;
  let introspectCalls = 0;
  const patDb = new Map([
    [
      'omada_pat_active_pm',
      {
        active: true,
        sub: 'usr_pat_1',
        email: 'pat-pm@tp-link.com',
        role: 'pm',
        scopes: ['openid', 'uikit:build', 'specs:read'],
      },
    ],
    [
      'omada_pat_mkt_noscope',
      {
        active: true,
        sub: 'usr_pat_2',
        email: 'pat-mkt@omadanetworks.com',
        role: 'mkt',
        scopes: ['openid', 'ds:build', 'reel:build'],
      },
    ],
    ['omada_pat_revoked', { active: false, reason: 'revoked_or_unknown' }],
  ]);

  const mockFetcher = async (url, init = {}) => {
    if (url === `${DEFAULT_IDENTITY_ISSUER}/.well-known/jwks.json`) {
      jwksCalls += 1;
      return new Response(JSON.stringify({ keys: [primaryKey.publicJwk] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url === `${DEFAULT_IDENTITY_ISSUER}/api/oauth/introspect`) {
      introspectCalls += 1;
      const body = JSON.parse(String(init.body || '{}'));
      const entry = patDb.get(body.token) || { active: false };
      return new Response(JSON.stringify(entry), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    throw new Error(`Unexpected fetch URL: ${url}`);
  };

  try {
    const auth = createAuthStore(dir, { fetcher: mockFetcher });
    const ownerKey = fs.readFileSync(auth.ownerKeyFile, 'utf8').trim();

    // 1. Valid ES256 JWT (pm with uikit:build + owner with *) + 5-min JWKS cache
    const pmJwt = await signEs256Jwt(
      {
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_pm_1',
        email: 'alice@tp-link.com',
        role: 'pm',
        scopes: ['openid', 'uikit:build'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      },
      primaryKey.privateJwk,
      primaryKey.kid,
    );
    const pmRes = await auth.verifyAccessToken(`Bearer ${pmJwt}`);
    assert.deepEqual(pmRes, {
      ok: true,
      kind: 'omada-id',
      sub: 'usr_pm_1',
      email: 'alice@tp-link.com',
      role: 'pm',
      scopes: ['openid', 'uikit:build'],
    });
    assert.equal(jwksCalls, 1);

    const ownerJwt = await signEs256Jwt(
      {
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_owner_1',
        email: 'boss@omadanetworks.com',
        role: 'owner',
        scopes: ['*'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      },
      primaryKey.privateJwk,
      primaryKey.kid,
    );
    const ownerJwtRes = await auth.verifyAccessToken(`Bearer ${ownerJwt}`);
    assert.deepEqual(ownerJwtRes, {
      ok: true,
      kind: 'omada-id',
      sub: 'usr_owner_1',
      email: 'boss@omadanetworks.com',
      role: 'owner',
      scopes: ['*'],
    });
    assert.equal(jwksCalls, 1, 'JWKS response must be cached for 5 minutes');

    // 2. Expired & tampered ES256 JWTs
    const expiredJwt = await signEs256Jwt(
      {
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_pm_1',
        email: 'alice@tp-link.com',
        role: 'pm',
        scopes: ['uikit:build'],
        iat: nowSec - 600,
        exp: nowSec - 30,
      },
      primaryKey.privateJwk,
      primaryKey.kid,
    );
    assert.equal((await auth.verifyAccessToken(`Bearer ${expiredJwt}`)).ok, false);

    const parts = pmJwt.split('.');
    const tamperedPayload = Buffer.from(
      JSON.stringify({
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_evil',
        email: 'evil@tp-link.com',
        role: 'owner',
        scopes: ['*'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      }),
    ).toString('base64url');
    assert.equal((await auth.verifyAccessToken(`Bearer ${parts[0]}.${tamperedPayload}.${parts[2]}`)).ok, false);

    const midIdx = Math.floor(parts[2].length / 2);
    const tamperedSigMid = parts[2].slice(0, midIdx) + flipChar(parts[2][midIdx]) + parts[2].slice(midIdx + 1);
    assert.equal((await auth.verifyAccessToken(`Bearer ${parts[0]}.${parts[1]}.${tamperedSigMid}`)).ok, false);

    const lastIdx = parts[2].length - 1;
    const tamperedSigEnd = parts[2].slice(0, lastIdx) + flipChar(parts[2][lastIdx]);
    assert.equal((await auth.verifyAccessToken(`Bearer ${parts[0]}.${parts[1]}.${tamperedSigEnd}`)).ok, false);

    const wrongKeyJwt = await signEs256Jwt(
      {
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_pm_1',
        email: 'alice@tp-link.com',
        role: 'pm',
        scopes: ['uikit:build'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      },
      otherKey.privateJwk,
      otherKey.kid,
    );
    assert.equal((await auth.verifyAccessToken(`Bearer ${wrongKeyJwt}`)).ok, false);

    const wrongIssuerJwt = await signEs256Jwt(
      {
        iss: 'https://other.example.com',
        sub: 'usr_ext',
        email: 'ext@example.com',
        role: 'pm',
        scopes: ['uikit:build'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      },
      primaryKey.privateJwk,
      primaryKey.kid,
    );
    assert.equal((await auth.verifyAccessToken(`Bearer ${wrongIssuerJwt}`)).ok, false);
    assert.equal(jwksCalls, 1, 'Non-identity issuer JWT must not trigger JWKS fetch');

    // 3. Insufficient scope JWT (mkt without uikit:build or *)
    const mktJwt = await signEs256Jwt(
      {
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_mkt_1',
        email: 'mkt@tp-link.com',
        role: 'mkt',
        scopes: ['ds:build', 'reel:build'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      },
      primaryKey.privateJwk,
      primaryKey.kid,
    );
    const mktRes = await auth.verifyAccessToken(`Bearer ${mktJwt}`);
    assert.equal(mktRes.ok, false);
    assert.equal(mktRes.error, 'insufficient_scope');

    // 4. omada_pat_* introspection + 60s cache + scope/inactive checks
    const patRes1 = await auth.verifyAccessToken('Bearer omada_pat_active_pm');
    assert.deepEqual(patRes1, {
      ok: true,
      kind: 'omada-id',
      sub: 'usr_pat_1',
      email: 'pat-pm@tp-link.com',
      role: 'pm',
      scopes: ['openid', 'uikit:build', 'specs:read'],
    });
    assert.equal(introspectCalls, 1);

    const patRes2 = await auth.verifyAccessToken('Bearer omada_pat_active_pm');
    assert.equal(patRes2.ok, true);
    assert.equal(introspectCalls, 1, 'PAT introspection must be cached for 60 seconds');

    const patNoScopeRes = await auth.verifyAccessToken('Bearer omada_pat_mkt_noscope');
    assert.equal(patNoScopeRes.ok, false);
    assert.equal(patNoScopeRes.error, 'insufficient_scope');
    assert.equal(introspectCalls, 2);

    const patRevokedRes = await auth.verifyAccessToken('Bearer omada_pat_revoked');
    assert.equal(patRevokedRes.ok, false);
    assert.equal(introspectCalls, 3);

    // 5. Regression: Owner Key + local OAuth client_credentials token
    const ownerRes = await auth.verifyAccessToken(`Bearer ${ownerKey}`);
    assert.equal(ownerRes.ok, true);
    assert.equal(ownerRes.kind, 'owner');

    const client = auth.registerClient({
      client_name: 'Regression Client',
      grant_types: ['client_credentials'],
      token_endpoint_auth_method: 'client_secret_post',
    });
    const localTok = auth.exchangeToken({
      grant_type: 'client_credentials',
      client_id: client.client_id,
      client_secret: client.client_secret,
    });
    assert.ok(localTok.access_token.startsWith('omada_uikit_at_'));
    const localRes = await auth.verifyAccessToken(`Bearer ${localTok.access_token}`);
    assert.equal(localRes.ok, true);
    assert.equal(localRes.kind, 'oauth');
    assert.equal(localRes.clientId, client.client_id);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('omada-ui-kit MCP server: ES256 JWT & omada_pat_* end-to-end /mcp access, actor audit log, and scope/admin guards', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omada-uikit-id-e2e-'));
  const keyPair = await generateEs256KeyPair('omada-id-es256-v1');
  const nowSec = Math.floor(Date.now() / 1000);
  const logs = [];

  const mockFetcher = async (url, init = {}) => {
    if (url === `${DEFAULT_IDENTITY_ISSUER}/.well-known/jwks.json`) {
      return new Response(JSON.stringify({ keys: [keyPair.publicJwk] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url === `${DEFAULT_IDENTITY_ISSUER}/api/oauth/introspect`) {
      const body = JSON.parse(String(init.body || '{}'));
      if (body.token === 'omada_pat_e2e_rd') {
        return new Response(
          JSON.stringify({
            active: true,
            sub: 'usr_rd_e2e',
            email: 'rd-e2e@omadanetworks.com',
            role: 'rd',
            scopes: ['openid', 'uikit:build'],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ active: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    throw new Error(`Unexpected fetch URL: ${url}`);
  };

  const app = createMcpServer({
    port: 0,
    bind: '127.0.0.1',
    stateDir: dir,
    fetcher: mockFetcher,
    logger: (line) => logs.push(line),
  });

  try {
    const { publicUrl } = await app.start();

    const pkg = JSON.parse(
      fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    );
    const health = await fetch(`${publicUrl}/health`).then((r) => r.json());
    assert.equal(health.ok, true);
    assert.equal(health.version, pkg.version);

    const prm = await fetch(`${publicUrl}/.well-known/oauth-protected-resource`).then((r) => r.json());
    assert.ok(prm.authorization_servers.includes(DEFAULT_IDENTITY_ISSUER));
    assert.ok(prm.scopes_supported.includes('uikit:build'));

    const pmJwt = await signEs256Jwt(
      {
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_pm_e2e',
        email: 'pm-e2e@tp-link.com',
        role: 'pm',
        scopes: ['openid', 'uikit:build'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      },
      keyPair.privateJwk,
      keyPair.kid,
    );

    const jwtCall = await fetch(`${publicUrl}/mcp`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${pmJwt}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: { name: 'uikit_query_catalog', arguments: { mode: 'component', query: 'SEmulatorShell' } },
      }),
    });
    assert.equal(jwtCall.status, 200);
    const jwtJson = await jwtCall.json();
    assert.equal(jwtJson.result.isError, false);
    assert.ok(logs.some((line) => line.includes('actor: pm-e2e@tp-link.com')));

    const patCall = await fetch(`${publicUrl}/mcp`, {
      method: 'POST',
      headers: { Authorization: 'Bearer omada_pat_e2e_rd', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 11,
        method: 'tools/call',
        params: { name: 'uikit_query_catalog', arguments: { mode: 'component', query: 'SEmulatorShell' } },
      }),
    });
    assert.equal(patCall.status, 200);
    const patJson = await patCall.json();
    assert.equal(patJson.result.isError, false);
    assert.ok(logs.some((line) => line.includes('actor: rd-e2e@omadanetworks.com')));

    // Insufficient scope -> 403
    const mktJwt = await signEs256Jwt(
      {
        iss: DEFAULT_IDENTITY_ISSUER,
        sub: 'usr_mkt_e2e',
        email: 'mkt-e2e@tp-link.com',
        role: 'mkt',
        scopes: ['ds:build'],
        iat: nowSec - 10,
        exp: nowSec + 300,
      },
      keyPair.privateJwk,
      keyPair.kid,
    );
    const mktCall = await fetch(`${publicUrl}/mcp`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${mktJwt}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 12, method: 'tools/list' }),
    });
    assert.equal(mktCall.status, 403);
    assert.ok((mktCall.headers.get('www-authenticate') || '').includes('insufficient_scope'));

    // /admin/update remains Owner-Key-only even for omada-id owner/pm JWT
    const adminResp = await fetch(`${publicUrl}/admin/update`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${pmJwt}` },
    });
    assert.equal(adminResp.status, 403);
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
