import { OAuth2Client } from 'google-auth-library';
import { configuredWorkspaceTokenStore, type WorkspaceTokenStore } from './workspace-token-store';
import { WORKSPACE_ACCOUNT } from './meeting-workspace-policy';

export const WORKSPACE_SCOPES = ['openid', 'email', 'https://www.googleapis.com/auth/calendar.events.owned', 'https://www.googleapis.com/auth/gmail.send'];
const allowedScopes = new Set([...WORKSPACE_SCOPES, 'https://www.googleapis.com/auth/userinfo.email', 'https://www.googleapis.com/auth/calendar.events.owned.readonly']);
export function verifyWorkspaceScopes(scopes: string[]) {
  if (!WORKSPACE_SCOPES.slice(2).every(scope => scopes.includes(scope)) || scopes.some(scope => !allowedScopes.has(scope))) throw new Error('Workspace permissions do not match approved scopes');
}

export function workspaceConfiguration() {
  const local = process.env.NODE_ENV !== 'production';
  const clientId = process.env.GOOGLE_WORKSPACE_CLIENT_ID || (local ? process.env.GOOGLE_CALENDAR_TEST_CLIENT_ID : undefined);
  const clientSecret = process.env.GOOGLE_WORKSPACE_CLIENT_SECRET || (local ? process.env.GOOGLE_CALENDAR_TEST_CLIENT_SECRET : undefined);
  // Consent is operator-only on localhost. Production only refreshes a provisioned
  // grant for this same client; it exposes no browser authorization callback.
  const redirectUri = 'http://localhost:31997/api/admin/calendar-test/callback';
  if (!clientId?.endsWith('.apps.googleusercontent.com') || !clientSecret) throw new Error('Workspace OAuth configuration is incomplete');
  return { clientId, clientSecret, redirectUri };
}

export class GoogleRequestFailure extends Error {
  constructor(readonly status: number, readonly uncertain: boolean) { super('Google request did not complete'); }
}
export interface WorkspaceGoogle { request(path: string, method?: string, body?: unknown, headers?: Record<string, string>): Promise<Record<string, unknown>> }

/** No automatic mutation retries: the caller reconciles Calendar IDs and ambiguous Gmail sends. */
export function workspaceGoogle(store: WorkspaceTokenStore = configuredWorkspaceTokenStore()): WorkspaceGoogle {
  const config = workspaceConfiguration();
  const client = new OAuth2Client({ clientId: config.clientId, clientSecret: config.clientSecret, redirectUri: config.redirectUri });
  let access: { token: string; expires: number } | undefined;
  async function token() {
    if (access && access.expires > Date.now() + 60000) return access.token;
    try {
      const grant = await store.load();
      if (!grant || grant.email !== WORKSPACE_ACCOUNT) throw new Error('Authorization required');
      client.setCredentials({ refresh_token: grant.refreshToken });
      const result = await client.getAccessToken();
      if (!result.token) throw new Error('Authorization required');
      const info = await client.getTokenInfo(result.token);
      verifyWorkspaceScopes(info.scopes);
      const identityResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: `Bearer ${result.token}` }, signal: AbortSignal.timeout(10000), cache: 'no-store', redirect: 'error',
      });
      if (!identityResponse.ok) throw new Error('Identity verification failed');
      const identity = await identityResponse.json();
      if (identity.email !== WORKSPACE_ACCOUNT || identity.email_verified !== true || !identity.hd) throw new Error('Wrong Workspace account');
      if (client.credentials.refresh_token && client.credentials.refresh_token !== grant.refreshToken) {
        await store.save({ ...grant, refreshToken: client.credentials.refresh_token, scopes: info.scopes });
      }
      access = { token: result.token, expires: info.expiry_date };
      return result.token;
    } catch { throw new GoogleRequestFailure(401, false); }
  }
  return { async request(urlPath, method = 'GET', body, headers = {}) {
    if (!/^https:\/\/(www\.googleapis\.com\/calendar\/v3\/calendars\/primary\/events|gmail\.googleapis\.com\/gmail\/v1\/users\/me\/messages\/send)(?:[/?]|$)/.test(urlPath)) throw new Error('Unsupported Workspace endpoint');
    const bearer = await token(); // Authorization failure precedes any mutation.
    let response: Response;
    try {
      response = await fetch(urlPath, { method, headers: { ...headers, Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(10000), redirect: 'error', cache: 'no-store' });
    } catch { throw new GoogleRequestFailure(0, method !== 'GET'); }
    if (!response.ok) {
      if (response.status === 401) access = undefined;
      throw new GoogleRequestFailure(response.status, method !== 'GET' && (response.status >= 500 || response.status === 408));
    }
    if (response.status === 204) return {};
    try { return await response.json(); }
    catch { throw new GoogleRequestFailure(0, method !== 'GET'); }
  } };
}
