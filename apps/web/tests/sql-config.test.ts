import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqlConfig } from '../src/server/sql-config.mjs';

test('contained SQL credentials survive semicolon and equals characters without becoming options', () => {
  const config = sqlConfig('sqlserver://sql-learntm-prod.database.windows.net;database=learntm;user=learntm_runtime;password={secret;encrypt=false=a};encrypt=true');
  assert.ok('password' in config);
  assert.equal(config.password, 'secret;encrypt=false=a');
  assert.equal(config.options.encrypt, true);
  assert.equal(config.options.trustServerCertificate, false);
  assert.equal(config.pool.max, 5);
  assert.equal(config.pool.min, 0);
  assert.equal(config.connectionTimeout, 15000);
  assert.equal(config.requestTimeout, 30000);
});

test('certificate exceptions are limited to local SQL and malformed options fail without exposing credentials', () => {
  const local = 'sqlserver://127.0.0.1:1434;database=test;user=synthetic;password=DO_NOT_LOG';
  assert.equal(sqlConfig(local + ';trustServerCertificate=true').options.trustServerCertificate, true);
  for (const suffix of [';encrypt=false', ';encrypt=true;Encrypt=false', ';password=duplicate', ';unexpected=option', ';password={unclosed']) {
    assert.throws(() => sqlConfig(local + suffix), error => error instanceof Error && !error.message.includes('DO_NOT_LOG'));
  }
  assert.throws(() => sqlConfig(local.replace('127.0.0.1:1434', 'sql-learntm-prod.database.windows.net') + ';trustServerCertificate=true'));
});

const managedIdentityUrl = 'sqlserver://sql-learntm-prod.database.windows.net:1433;database=learntm;schema=dbo;authentication=ActiveDirectoryManagedIdentity;encrypt=true;trustServerCertificate=false';

test('system-assigned Managed Identity uses driver credential acquisition and preserves the qualified pool and TLS policy', () => {
  const config = sqlConfig(managedIdentityUrl);
  assert.ok('authentication' in config);
  assert.deepEqual(config.authentication, { type: 'azure-active-directory-msi-app-service', options: {} });
  assert.equal('user' in config, false);
  assert.equal('password' in config, false);
  assert.deepEqual(config.pool, { max: 5, min: 0, idleTimeoutMillis: 30000, acquireTimeoutMillis: 15000 });
  assert.equal(config.connectionTimeout, 15000);
  assert.equal(config.requestTimeout, 30000);
  assert.deepEqual(config.options, { encrypt: true, trustServerCertificate: false, useUTC: true });
});

test('Managed Identity rejects credential mixing, non-Azure endpoints and authentication or TLS downgrades', () => {
  for (const url of [
    managedIdentityUrl + ';password=DO_NOT_LOG', managedIdentityUrl + ';user=synthetic',
    managedIdentityUrl.replace('sql-learntm-prod.database.windows.net', 'localhost'),
    managedIdentityUrl.replace(':1433', ':1434'),
    managedIdentityUrl.replace('ActiveDirectoryManagedIdentity', 'DefaultAzureCredential'),
    managedIdentityUrl.replace('encrypt=true', 'encrypt=false'),
    managedIdentityUrl.replace('trustServerCertificate=false', 'trustServerCertificate=true'),
  ]) assert.throws(() => sqlConfig(url), error => error instanceof Error && !error.message.includes('DO_NOT_LOG'));
});

test('App Service requires Managed Identity while host development keeps contained SQL authentication', () => {
  const previous = process.env.WEBSITE_INSTANCE_ID;
  try {
    process.env.WEBSITE_INSTANCE_ID = 'synthetic-app-service';
    const managed = sqlConfig(managedIdentityUrl);
    assert.ok('authentication' in managed);
    assert.equal(managed.authentication.type, 'azure-active-directory-msi-app-service');
    assert.throws(() => sqlConfig('sqlserver://sql-learntm-prod.database.windows.net;database=learntm;user=synthetic;password=DO_NOT_LOG;encrypt=true'));
    delete process.env.WEBSITE_INSTANCE_ID;
    const local = sqlConfig('sqlserver://localhost:1434;database=test;user=synthetic;password=synthetic;encrypt=true;trustServerCertificate=true');
    assert.ok('user' in local);
    assert.equal(local.user, 'synthetic');
  } finally {
    if (previous === undefined) delete process.env.WEBSITE_INSTANCE_ID;
    else process.env.WEBSITE_INSTANCE_ID = previous;
  }
});
