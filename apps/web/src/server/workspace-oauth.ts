import { createHash, randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { WORKSPACE_ACCOUNT } from './meeting-workspace-policy';
import { verifyWorkspaceScopes, WORKSPACE_SCOPES, workspaceConfiguration } from './google-workspace';
import { configuredWorkspaceTokenStore } from './workspace-token-store';

const globalState = globalThis as typeof globalThis & { workspaceOAuthFlows?: Map<string, { owner: string; verifier: string; nonce: string; expires: number }> };
const flows = globalState.workspaceOAuthFlows ??= new Map();
export const WORKSPACE_FLOW_COOKIE = 'tm_workspace_oauth';
export const WORKSPACE_PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };

export function beginWorkspaceOAuth(owner: string) {
  // Production authorization/custody is an operator provisioning operation, never a public consent flow.
  if (process.env.NODE_ENV !== 'development' || process.env.GOOGLE_WORKSPACE_ENABLED !== 'true') throw new Error('Local operator authorization is disabled');
  for (const [key, flow] of flows) if (flow.expires <= Date.now()) flows.delete(key);
  if (flows.size >= 10) throw new Error('Authorization already pending');
  const config = workspaceConfiguration(), state = `ws.${randomBytes(32).toString('base64url')}`;
  const verifier = randomBytes(32).toString('base64url'), nonce = randomBytes(24).toString('base64url');
  flows.set(state, { owner, verifier, nonce, expires: Date.now() + 600000 });
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({ client_id: config.clientId, redirect_uri: config.redirectUri, response_type: 'code',
    scope: WORKSPACE_SCOPES.join(' '), state, nonce, code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256', access_type: 'offline', include_granted_scopes: 'false', prompt: 'consent select_account',
    login_hint: WORKSPACE_ACCOUNT }).toString();
  return { state, url: url.href };
}

export async function completeWorkspaceOAuth(owner: string, cookie: string | undefined, params: URLSearchParams) {
  const state = params.get('state') || '';
  const flow = flows.get(state); flows.delete(state);
  if (!flow || cookie !== state || flow.owner !== owner || flow.expires <= Date.now() || params.has('error')) return false;
  const code = params.get('code');
  if (!code || code.length > 4096) return false;
  try {
    const config = workspaceConfiguration();
    const client = new OAuth2Client({ clientId: config.clientId, clientSecret: config.clientSecret, redirectUri: config.redirectUri });
    const { tokens } = await client.getToken({ code, codeVerifier: flow.verifier, redirect_uri: config.redirectUri });
    if (!tokens.id_token || !tokens.access_token || !tokens.refresh_token) return false;
    const identity = (await client.verifyIdToken({ idToken: tokens.id_token, audience: config.clientId })).getPayload();
    if (identity?.email !== WORKSPACE_ACCOUNT || identity.email_verified !== true || !identity.hd || identity.nonce !== flow.nonce) return false;
    const info = await client.getTokenInfo(tokens.access_token); verifyWorkspaceScopes(info.scopes);
    await configuredWorkspaceTokenStore().save({ refreshToken: tokens.refresh_token, email: WORKSPACE_ACCOUNT, scopes: info.scopes });
    return true;
  } catch { return false; } // Never expose OAuth codes, tokens, provider bodies or credential-bearing exceptions.
}
