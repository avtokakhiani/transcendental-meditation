import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { URL } from 'node:url';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const { Headers } = globalThis;

const require = createRequire(import.meta.url);
const settings = { NODE_ENV: 'production', AZURE_ADMIN_AUTH_VERIFIED: 'true', AZURE_ADMIN_TENANT_ID: 'tenant', AZURE_ADMIN_OBJECT_IDS: 'owner' };

// Exercise the actual server component with platform/session dependencies isolated.
// No database, credentials, Azure calls or global environment changes are involved.
function loadSource(path, imports, env = settings, globals = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } });
  const module = { exports: {} };
  runInNewContext(outputText, {
    module, exports: module.exports, Buffer, process: { env }, ...globals,
    require: (id) => {
      if (Object.hasOwn(imports, id)) return imports[id];
      if (id === 'react/jsx-runtime') return require(id);
      throw new Error(`Unexpected dependency: ${id}`);
    },
  });
  return module.exports;
}

function principal(tenant = 'tenant', owner = 'owner') {
  return new Headers({ 'x-ms-client-principal': Buffer.from(JSON.stringify({
    auth_typ: 'aad', claims: [{ typ: 'tid', val: tenant }, { typ: 'oid', val: owner }],
  })).toString('base64') });
}

async function render(headers, env = settings, user = null, error) {
  let sessionReads = 0;
  const policy = loadSource('../src/server/admin-access.ts', {}, env);
  const Page = loadSource('../src/app/admin/login/page.tsx', {
    'next/headers': { headers: async () => headers },
    'next/navigation': {
      redirect: (path) => { throw new Error(`redirect:${path}`); },
      notFound: () => { throw new Error('notFound'); },
    },
    '@/server/admin-access': policy,
    '@/server/auth': { getCurrentUser: async () => { sessionReads++; return user; } },
    '@/components/admin/login-form-fields': { LoginFormFields: () => null },
    '@/components/site/logo': { LogoMark: () => null },
    './actions': { loginAction: () => { throw new Error('Must not submit credentials'); } },
  }, env).default;
  try {
    return { page: await Page({ searchParams: Promise.resolve({ error }) }), sessionReads };
  } catch (failure) {
    return { failure: failure.message, sessionReads };
  }
}

test('direct login and expired-platform-session return initiate Microsoft sign-in before session lookup', async () => {
  for (const error of [undefined, 'invalid']) {
    const result = await render(new Headers(), settings, { id: 'existing-app-session' }, error);
    assert.equal(result.failure, 'redirect:/.auth/login/aad?post_login_redirect_uri=/admin/login');
    assert.equal(result.sessionReads, 0);
  }
});

test('unapproved or malformed platform identity and disabled gate fail closed without redirect loops', async () => {
  for (const [headers, env] of [
    [principal('foreign'), settings],
    [principal('tenant', 'stranger'), settings],
    [new Headers({ 'x-ms-client-principal': 'malformed' }), settings],
    [new Headers(), { ...settings, AZURE_ADMIN_AUTH_VERIFIED: 'false' }],
    [new Headers(), { ...settings, AZURE_ADMIN_OBJECT_IDS: '' }],
    [new Headers(), { ...settings, AZURE_ADMIN_TENANT_ID: '' }],
  ]) {
    const result = await render(headers, env);
    assert.equal(result.failure, 'notFound');
    assert.equal(result.sessionReads, 0);
  }
});

test('approved owner retains password form and existing application-session behavior', async () => {
  const login = await render(principal());
  assert.equal(login.failure, undefined);
  assert.equal(login.page.type, 'main');
  assert.equal(login.sessionReads, 1);
  assert.equal((await render(principal(), settings, { id: 'existing' })).failure, 'redirect:/admin/posts');
});

test('local development retains direct password form without Microsoft sign-in', async () => {
  const result = await render(new Headers(), { NODE_ENV: 'development' });
  assert.equal(result.failure, undefined);
  assert.equal(result.page.type, 'main');
  assert.equal(result.sessionReads, 1);
});

test('application cookie persists for exactly 14 days, keeps secure flags and expires without sliding', async () => {
  let now = 1800000000000;
  let cookie;
  let databaseReads = 0;
  let allowed = true;
  class Clock extends Date { static now() { return now; } }
  const cookieStore = {
    set: (name, value, options) => { cookie = { name, value, options }; },
    get: () => cookie && { value: cookie.value },
    delete: (name) => { assert.equal(name, 'tm_session'); cookie = undefined; },
  };
  const auth = loadSource('../src/server/auth.ts', {
    'server-only': {},
    'node:crypto': require('node:crypto'),
    'next/headers': { cookies: async () => cookieStore, headers: async () => new Headers() },
    'next/navigation': { redirect: () => { throw new Error('Unexpected redirect'); } },
    '@/env': { env: { AUTH_SECRET: 'synthetic-test-only-session-signing-secret' } },
    '@/server/db': { prisma: { user: { findFirst: async () => { databaseReads++; return { id: 'owner' }; } } } },
    './admin-access': { productionAdminAllowed: () => allowed },
  }, settings, { Date: Clock });
  await auth.createSession('owner');
  assert.equal(cookie.name, 'tm_session');
  assert.equal(cookie.options.maxAge, 14 * 24 * 60 * 60);
  assert.equal(cookie.options.httpOnly, true);
  assert.equal(cookie.options.secure, true);
  assert.equal(cookie.options.sameSite, 'lax');
  assert.equal(cookie.options.path, '/');
  const issued = cookie.value;
  allowed = false;
  assert.equal(await auth.getCurrentUser(), null);
  assert.equal(databaseReads, 0);
  allowed = true;
  now += 14 * 24 * 60 * 60 * 1000 - 1;
  assert.equal((await auth.getCurrentUser()).id, 'owner');
  assert.equal(cookie.value, issued);
  now++;
  assert.equal(await auth.getCurrentUser(), null);
  assert.equal(databaseReads, 1);
  await auth.destroySession();
  assert.equal(cookie, undefined);
});

function logoutHandler(destroySession) {
  return loadSource('../src/app/admin/logout/route.ts', {
    '@/server/auth': { destroySession },
    '@/server/admin-access': loadSource('../src/server/admin-access.ts', {}),
    '@/lib/submission-origin': loadSource('../src/lib/submission-origin.ts', {}),
    '@/lib/seo/public-content': loadSource('../src/lib/seo/public-content.ts', {}),
  }, settings, { Response: globalThis.Response }).POST;
}

function logoutRequest(headers = principal(), origin = 'https://www.learntm.ge') {
  headers.set('origin', origin);
  return new globalThis.Request('https://www.learntm.ge/admin/logout', { method: 'POST', headers });
}

test('only a confirmed revocation redirects the document to Azure and the canonical homepage', async () => {
  const response = await logoutHandler(async () => true)(logoutRequest());
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/.auth/logout?post_logout_redirect_uri=https%3A%2F%2Fwww.learntm.ge%2F');
  const stale = await logoutHandler(async () => false)(logoutRequest());
  assert.equal(stale.status, 401);
  assert.equal(stale.headers.get('location'), null);
  await assert.rejects(logoutHandler(async () => { throw new Error('SQL failure'); })(logoutRequest()), /SQL failure/);
});

test('logout rejects untrusted origins and missing or incorrect platform identities before mutation', async () => {
  const post = logoutHandler(() => assert.fail('unexpected revocation'));
  for (const request of [
    logoutRequest(principal(), 'https://example.invalid'),
    logoutRequest(new Headers()),
    logoutRequest(principal('foreign')),
  ]) {
    assert.equal((await post(request)).status, 403);
  }
});
