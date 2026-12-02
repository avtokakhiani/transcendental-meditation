import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqlConfig } from '../src/server/sql-config.mjs';

test('contained SQL credentials survive semicolon and equals characters without becoming options', () => {
  const config = sqlConfig('sqlserver://sql-learntm-prod.database.windows.net;database=learntm;user=learntm_runtime;password={secret;encrypt=false=a};encrypt=true');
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
