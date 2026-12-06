import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { encryptedWorkspaceTokenStore } from '../src/server/workspace-token-store';
import { verifyWorkspaceScopes, workspaceConfiguration } from '../src/server/google-workspace';
import { PRIVACY_APPROVALS, WORKSPACE_ACCOUNT } from '../src/server/meeting-workspace-policy';

// Operator-only. Default is preparation/read-only inspection. Never run in CI,
// App Service or a release. Secret values stay in this process, never CLI args/files.
const subscription = 'f7ff43d5-000b-4081-93bb-e9691743cb95';
const tenant = '7cfc7d08-958d-4739-b686-164688cb7d17';
const site = `https://management.azure.com/subscriptions/${subscription}/resourceGroups/rg-learntm-prod/providers/Microsoft.Web/sites/app-learntm-prod`;
const vault = 'https://kv-learntm-prod.vault.azure.net';
const api = '?api-version=2023-12-01';
const sha = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');

async function main() {
  assert(!process.env.CI && !process.env.WEBSITE_INSTANCE_ID && !process.env.VERCEL);
  process.loadEnvFile('.env');
  const args = process.argv.slice(2);
  assert(args.every(arg => ['--inspect-azure', '--apply-secrets-and-settings'].includes(arg)));
  const apply = args.includes('--apply-secrets-and-settings');
  const out = path.join(process.env.LOCALAPPDATA!, 'learnTM/prelaunch/meeting-production-20261206');
  const evidence = JSON.parse(await readFile(path.join(process.env.LOCALAPPDATA!,
    'learnTM/prelaunch/meeting-corporate-20261205/final-checkpoint-verification.json'), 'utf8'));
  const config = workspaceConfiguration();
  const file = process.env.GOOGLE_WORKSPACE_TOKEN_FILE!;
  assert(path.isAbsolute(file));
  assert.equal(sha(await readFile(file)), evidence.encryptedGrantSha256, 'Grant custody changed since accepted checkpoint');
  const grant = await encryptedWorkspaceTokenStore(file, process.env.AUTH_SECRET!).load();
  assert(grant && grant.email === WORKSPACE_ACCOUNT && evidence.refreshSucceeded && evidence.approvedScopesVerified);
  verifyWorkspaceScopes(grant.scopes);
  const desired: Record<string, string> = {
    GOOGLE_WORKSPACE_CLIENT_ID: config.clientId,
    GOOGLE_WORKSPACE_CLIENT_SECRET: '@Microsoft.KeyVault(VaultName=kv-learntm-prod;SecretName=google-workspace-client-secret)',
    GOOGLE_WORKSPACE_REFRESH_TOKEN: '@Microsoft.KeyVault(VaultName=kv-learntm-prod;SecretName=google-workspace-refresh-token)',
    GOOGLE_WORKSPACE_ENABLED: 'false', MEETING_WORKER_ENABLED: 'false',
    MEETING_DELIVERY_ENABLED: 'false', CORPORATE_DELIVERY_ENABLED: 'false',
    WEBSITE_SKIP_RUNNING_KUDUAGENT: 'false',
  };
  // Privacy attestations are evidence, not deployment defaults. Preserve false.
  for (const key of PRIVACY_APPROVALS) desired[key] = 'false';
  await mkdir(out, { recursive: true });
  await writeFile(path.join(out, 'proposed-appsettings.json'), JSON.stringify(desired, null, 2) + '\n');
  const report: Record<string, unknown> = { at: new Date().toISOString(), checkpoint: '87f0b7d',
    encryptedGrantMatchesAcceptedCheckpoint: true, noGoogleCalls: true,
    secretValuesWrittenToDiskOrArguments: false, applied: false };
  if (args.includes('--inspect-azure') || apply) {
    const cli = path.join(process.env.LOCALAPPDATA!, 'Programs/AzureCLI/python.exe');
    const az = (...values: string[]) => execFileSync(cli, ['-IBm', 'azure.cli', ...values],
      { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    const account = JSON.parse(az('account', 'show', '--subscription', subscription, '-o', 'json'));
    assert.equal(account.id, subscription); assert.equal(account.tenantId, tenant);
    const token = (resource: string) => az('account', 'get-access-token', '--subscription', subscription,
      '--resource', resource, '--query', 'accessToken', '-o', 'tsv');
    const arm = token('https://management.azure.com/');
    const call = async (url: string, bearer: string, method = 'GET', body?: unknown) => {
      const response = await fetch(url, { method, redirect: 'error', signal: AbortSignal.timeout(30000),
        headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body) });
      assert(response.ok, `Azure ${method} HTTP ${response.status}`);
      return response.json();
    };
    // ARM POST /list is read-only. Never serialize the returned existing settings.
    const settings = await call(`${site}/config/appsettings/list${api}`, arm, 'POST');
    const web = await call(`${site}/config/web${api}`, arm);
    const group = `https://management.azure.com/subscriptions/${subscription}/resourceGroups/rg-learntm-prod`;
    const alerts = await call(`${group}/providers/Microsoft.Insights/metricAlerts?api-version=2018-03-01`, arm);
    report.healthAlerts = alerts.value.filter((alert: { properties: { scopes: string[]; criteria: { allOf?: { metricName: string }[] } } }) =>
      alert.properties.scopes?.includes(site.replace('https://management.azure.com', ''))
      && alert.properties.criteria?.allOf?.some(rule => rule.metricName === 'HealthCheckStatus'))
      .map((alert: { name: string; properties: { enabled: boolean; actions: { actionGroupId: string }[] } }) =>
        ({ name: alert.name, enabled: alert.properties.enabled, ownerActionGroup: alert.properties.actions?.some(action => action.actionGroupId.endsWith('/learntm-ops-owner')) }));
    assert.equal(settings.properties.SITE_URL, 'https://www.learntm.ge');
    for (const key of [...PRIVACY_APPROVALS, 'MEETING_WORKER_ENABLED', 'MEETING_DELIVERY_ENABLED', 'CORPORATE_DELIVERY_ENABLED']) {
      assert(settings.properties[key] === undefined || settings.properties[key] === 'false', `Unexpected enabled gate: ${key}`);
    }
    assert.equal(web.properties.alwaysOn, true);
    assert.equal(web.properties.scmIpSecurityRestrictionsUseMain, false);
    assert.equal(web.properties.scmIpSecurityRestrictionsDefaultAction, 'Deny');
    report.azure = { subscriptionMatched: true, alwaysOn: true, scmBoundaryPreserved: true,
      workerDeliveryPrivacyGatesClosed: true, requiredSettingNames: Object.keys(desired),
      healthCheckPath: web.properties.healthCheckPath };
    if (apply) {
      // Invoke ONLY after explicit owner production approval. Does not deploy,
      // migrate, grant access, open forms, approve privacy or enable delivery.
      const vaultToken = token('https://vault.azure.net');
      for (const [name, value] of [['google-workspace-client-secret', config.clientSecret],
        ['google-workspace-refresh-token', grant.refreshToken]]) {
        const url = `${vault}/secrets/${name}?api-version=7.4`;
        const response = await fetch(url, { headers: { Authorization: `Bearer ${vaultToken}` },
          redirect: 'error', signal: AbortSignal.timeout(30000) });
        if (response.ok) {
          assert.equal((await response.json()).value, value, 'Existing vault secret differs; rotation requires separate review');
        } else {
          assert.equal(response.status, 404, 'Vault read denied; preserve network/RBAC boundaries');
          const saved = await call(url, vaultToken, 'PUT', { value, attributes: { enabled: true },
            contentType: 'Google Workspace sole-organizer OAuth credential' });
          assert.equal(saved.value, value);
        }
      }
      const current = await call(`${site}/config/appsettings/list${api}`, arm, 'POST');
      assert.deepEqual(current.properties, settings.properties, 'Settings changed during preparation; stop before merge');
      await call(`${site}/config/appsettings${api}`, arm, 'PUT', { properties: { ...settings.properties, ...desired } });
      const after = await call(`${site}/config/appsettings/list${api}`, arm, 'POST');
      assert.deepEqual(after.properties, { ...settings.properties, ...desired });
      report.applied = true;
    }
  }
  await writeFile(path.join(out, 'workspace-preparation.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
}
main().catch(() => { console.error('Workspace production preparation stopped. No credentials logged; inspect owner session, custody and Azure access. Partial approved writes, if any, require reconciliation.'); process.exitCode = 1; });
