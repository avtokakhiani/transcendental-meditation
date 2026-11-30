import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { packageAzure, verifyAzureZip } from './package-azure.mjs';
import { verifyDirectory } from './verify-artifact.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'learntm-azure-zip-'));
  t.after(async () => {
    assert.equal(path.dirname(root), path.resolve(os.tmpdir())); assert(path.basename(root).startsWith('learntm-azure-zip-'));
    await rm(root, { recursive: true, force: true });
  });
  const directory = path.join(root, 'runtime');
  for (const [name, bytes] of Object.entries({ 'apps/web/server.js': 'synthetic server', 'apps/web/package.json': '{}', 'apps/web/.next/BUILD_ID': 'synthetic-build', 'apps/web/public/ქართული.txt': 'preserved UTF-8 bytes' })) {
    const file = path.join(directory, name); await mkdir(path.dirname(file), { recursive: true }); await writeFile(file, bytes);
  }
  return { root, directory, output: path.join(root, 'release.zip') };
}

test('Azure ZIP preserves exact F01 inventory, UTF-8 names and bytes; disk readback verifies', async t => {
  const { directory, output } = await fixture(t);
  const report = await packageAzure(directory, output);
  assert.equal(report.passed, true); assert.equal(report.files, 4);
  const zip = await readFile(output), verified = await verifyDirectory(directory);
  assert.equal(verifyAzureZip(zip, verified.inventory).archiveSha256, report.archiveSha256);
  await assert.rejects(packageAzure(directory, output), { code: 'EEXIST' });
  const corrupt = Buffer.from(zip); corrupt[50] ^= 255;
  assert.throws(() => verifyAzureZip(corrupt, verified.inventory));
  const traversal = Buffer.from(zip);
  const name = Buffer.from('apps/web/server.js'), offset = traversal.indexOf(name); assert(offset >= 0);
  traversal.write('../x/web/server.js', offset);
  assert.throws(() => verifyAzureZip(traversal, verified.inventory));
  assert.throws(() => verifyAzureZip(Buffer.concat([zip, Buffer.from('hidden suffix')]), verified.inventory));
});

test('Azure packaging refuses private paths, known secrets and output inside runtime', async t => {
  const { directory, output } = await fixture(t);
  await assert.rejects(packageAzure(directory, path.join(directory, 'release.zip')));
  await writeFile(path.join(directory, 'apps/web/.env'), 'SYNTHETIC=private');
  await assert.rejects(packageAzure(directory, output), /F01/);
  await rm(path.join(directory, 'apps/web/.env'));
  await writeFile(path.join(directory, 'apps/web/server.js'), 'synthetic-known-secret');
  await assert.rejects(packageAzure(directory, output, { secrets: [Buffer.from('synthetic-known-secret')] }), /F01/);
});
