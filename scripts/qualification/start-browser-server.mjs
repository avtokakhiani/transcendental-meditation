import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import process from 'node:process';
import { parseEnv } from 'node:util';

// Reuse repository modules and Next's normal development bundler. Copied
// workspaces and a simultaneous release build made prior browser runs unstable.
const root = path.resolve(import.meta.dirname, '../..');
const web = path.join(root, 'apps/web');
assert.equal(process.version, `v${(await readFile(path.join(root, '.node-version'), 'utf8')).trim()}`);
assert(process.argv[2], 'Provide an ignored disposable-fixture environment file');
const fixture = parseEnv(await readFile(path.resolve(process.argv[2]), 'utf8'));
assert(/^sqlserver:\/\/(?:localhost|127\.0\.0\.1):1434;database=article_foundation_restore_\d+;/i.test(fixture.DATABASE_URL ?? ''), 'Disposable loopback SQL restore required');
assert(/BlobEndpoint=http:\/\/(?:localhost|127\.0\.0\.1):10010\//.test(fixture.AZURE_STORAGE_CONNECTION_STRING ?? ''), 'Local Azurite endpoint required');
assert.equal(fixture.AZURE_STORAGE_ACCOUNT, 'devstoreaccount1');
assert.match(fixture.AZURE_STORAGE_CONTAINER ?? '', /^stack7-media-\d+$/);
assert((fixture.AUTH_SECRET ?? '').length >= 32, 'Fixture authentication key required');
assert(fixture.PRIVACY_STORAGE_DIR && path.isAbsolute(fixture.PRIVACY_STORAGE_DIR), 'Absolute fixture privacy directory required');
const state = path.relative(path.join(web, 'private'), path.resolve(fixture.PRIVACY_STORAGE_DIR));
assert(state.startsWith(`..${path.sep}`) || path.isAbsolute(state), 'Original privacy directory is forbidden');
const previewRunning = await new Promise(resolve => {
  const socket = net.connect({ host: '127.0.0.1', port: 31997 });
  socket.once('connect', () => { socket.destroy(); resolve(true); });
  socket.once('error', () => { socket.destroy(); resolve(false); });
  socket.setTimeout(1000, () => { socket.destroy(); resolve(false); });
});
assert(!previewRunning, 'Stop the normal preview on port 31997 before browser qualification');
const child = spawn(process.execPath, [path.join(web, 'node_modules/next/dist/bin/next'), 'dev', '-p', '31998'], {
  cwd: web,
  windowsHide: true,
  stdio: 'inherit',
  env: {
    ...process.env, ...fixture,
    NODE_ENV: 'development',
    NODE_OPTIONS: '--max-old-space-size=1024',
    DEBUG: '', NEXT_TEST_MODE: '', __NEXT_TEST_MODE: '',
    NEXT_TELEMETRY_DISABLED: '1', ARTICLE_TEST_SERVER: 'true',
    PRIVACY_LOCAL_BACKUPS: 'false', PRIVACY_EMAIL_DELIVERY_ENABLED: 'false',
    PRIVACY_LAUNCH_APPROVED: 'false', PRIVACY_STORAGE_BACKEND: 'filesystem',
  },
});
child.on('error', () => { process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code ?? 1; });
