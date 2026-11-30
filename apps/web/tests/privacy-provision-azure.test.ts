import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

test('privacy operator rejects ambiguous modes and missing/shared account identity before Azure access', () => {
  const common = { ...process.env, AZURE_STORAGE_ACCOUNT: '', PRIVACY_AZURE_STORAGE_ACCOUNT: 'independentstate',
    PRIVACY_AZURE_STORE_ID: '00000000-0000-0000-0000-000000000001' };
  const cases = [
    { args: ['--verify-only', '--initialize-empty-after-prior-history-review'], env: common },
    { args: ['--verify-only', '--azure-cli-operator'], env: common },
    { args: ['--verify-only', '--azure-cli-operator'], env: { ...common, AZURE_STORAGE_ACCOUNT: 'independentstate' } },
  ];
  for (const item of cases) {
    const result = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/privacy-provision-azure.ts', ...item.args],
      { env: item.env, encoding: 'utf8', timeout: 20000, windowsHide: true });
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^Privacy state operation failed; no overwrite or empty fallback attempted\.\s*$/);
  }
});
