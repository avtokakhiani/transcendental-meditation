import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { beginWorkspaceOAuth, completeWorkspaceOAuth } from '../src/server/workspace-oauth';
import { workspaceGoogle, WORKSPACE_SCOPES } from '../src/server/google-workspace';
import { configuredWorkspaceTokenStore } from '../src/server/workspace-token-store';
import { WORKSPACE_ACCOUNT } from '../src/server/meeting-workspace-policy';

test('offline OAuth binds owner/cookie/PKCE/nonce and persists only the verified organizer; fresh clients renew without consent', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'learntm-workspace-oauth-'));
  const before = { ...process.env };
  Object.assign(process.env, { NODE_ENV: 'development', GOOGLE_WORKSPACE_ENABLED: 'true',
    GOOGLE_WORKSPACE_CLIENT_ID: 'synthetic.apps.googleusercontent.com', GOOGLE_WORKSPACE_CLIENT_SECRET: 'synthetic-secret',
    AUTH_SECRET: 'synthetic-auth-secret-at-least-32-characters', GOOGLE_WORKSPACE_TOKEN_FILE: path.join(directory, 'grant.enc') });
  let nonce = '', challenge = '', exchange = 0, identity = WORKSPACE_ACCOUNT, refresh = true, renewals = 0, mutations = 0;
  mock.method(OAuth2Client.prototype, 'getToken', async (options: { codeVerifier: string }) => {
    exchange++; assert.equal(createHash('sha256').update(options.codeVerifier).digest('base64url'), challenge);
    return { tokens: { id_token: 'synthetic-id', access_token: 'synthetic-access', refresh_token: refresh ? 'synthetic-refresh' : undefined } };
  });
  mock.method(OAuth2Client.prototype, 'verifyIdToken', async () => ({ getPayload: () => ({ nonce, email: identity, email_verified: true, hd: 'workspace.example' }) }));
  mock.method(OAuth2Client.prototype, 'getTokenInfo', async () => ({ scopes: WORKSPACE_SCOPES, expiry_date: Date.now() + 3600000 }));
  mock.method(OAuth2Client.prototype, 'getAccessToken', async () => { renewals++; return { token: 'synthetic-renewed' }; });
  mock.method(globalThis, 'fetch', async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url === 'https://openidconnect.googleapis.com/v1/userinfo') return Response.json({ email: identity, email_verified: true, hd: 'workspace.example' });
    assert.match(url, /^https:\/\/www.googleapis.com\/calendar\/v3\/calendars\/primary\/events/);
    mutations++; return Response.json({ id: 'synthetic' });
  });
  const start = () => {
    const flow = beginWorkspaceOAuth('owner-session'), params = new URL(flow.url).searchParams;
    nonce = params.get('nonce')!; challenge = params.get('code_challenge')!;
    assert.equal(params.get('access_type'), 'offline'); assert.equal(params.get('login_hint'), WORKSPACE_ACCOUNT);
    assert.equal(params.get('scope'), WORKSPACE_SCOPES.join(' '));
    return { flow, query: new URLSearchParams({ state: flow.state, code: 'synthetic-code' }) };
  };
  try {
    for (const variant of ['cookie', 'owner', 'error']) {
      const { flow, query } = start(); if (variant === 'error') query.set('error', 'access_denied');
      assert.equal(await completeWorkspaceOAuth(variant === 'owner' ? 'wrong' : 'owner-session', variant === 'cookie' ? 'wrong' : flow.state, query), false);
    }
    assert.equal(exchange, 0);
    let flow = start(); identity = 'wrong@example.invalid';
    assert.equal(await completeWorkspaceOAuth('owner-session', flow.flow.state, flow.query), false);
    identity = WORKSPACE_ACCOUNT; refresh = false; flow = start();
    assert.equal(await completeWorkspaceOAuth('owner-session', flow.flow.state, flow.query), false);
    refresh = true; flow = start(); nonce = 'wrong';
    assert.equal(await completeWorkspaceOAuth('owner-session', flow.flow.state, flow.query), false);
    flow = start(); assert.equal(await completeWorkspaceOAuth('owner-session', flow.flow.state, flow.query), true);
    assert.equal(await completeWorkspaceOAuth('owner-session', flow.flow.state, flow.query), false, 'One-time state must reject replay.');
    const store = configuredWorkspaceTokenStore(); assert.equal((await store.load())?.email, WORKSPACE_ACCOUNT);
    const client = workspaceGoogle(store), url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
    await client.request(url); await client.request(url); assert.equal(renewals, 1, 'Access token is reused within its safe lifetime.');
    const later = Date.now() + 3600000; mock.method(Date, 'now', () => later);
    await client.request(url); assert.equal(renewals, 2, 'Expired access is refreshed automatically without another consent.');
    await workspaceGoogle(configuredWorkspaceTokenStore()).request(url); assert.equal(renewals, 3, 'New process/client uses persistent refresh token.');
    identity = 'wrong@example.invalid'; await assert.rejects(workspaceGoogle(store).request(url, 'POST', {}));
    assert.equal(mutations, 4, 'Wrong-account refresh must fail before any provider mutation.');
  } finally {
    mock.restoreAll();
    for (const key of Object.keys(process.env)) if (!(key in before)) delete process.env[key];
    Object.assign(process.env, before);
    assert.equal(path.dirname(directory), path.resolve(tmpdir())); await rm(directory, { recursive: true, force: true });
  }
});
