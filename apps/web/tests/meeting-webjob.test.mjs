import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import process from 'node:process';

test('packaged WebJob invokes only signed loopback work and reports attention without disclosing secrets', async () => {
  const secret = 'synthetic-worker-secret-at-least-32-characters'; let calls = 0, status = 200;
  const server = createServer((request, response) => {
    calls++; assert.equal(request.url, '/api/internal/meeting-delivery'); assert.equal(request.method, 'POST');
    const timestamp = request.headers['x-tm-job-time']; assert.match(timestamp, /^\d{13}$/);
    assert.equal(request.headers['x-tm-job-signature'], createHmac('sha256', secret).update(`learntm-meeting-worker-v1:${timestamp}`).digest('hex'));
    response.writeHead(status); response.end('{}');
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening'); const port = server.address().port;
  async function run(enabled) {
    const child = spawn(process.execPath, [path.resolve('webjobs/meeting-delivery/run.mjs')], { env: { ...process.env, MEETING_WORKER_ENABLED: enabled, AUTH_SECRET: secret, PORT: String(port) }, windowsHide: true });
    let output = ''; child.stdout.on('data', data => { output += data; }); child.stderr.on('data', data => { output += data; });
    const [code] = await once(child, 'close'); assert(!output.includes(secret)); return code;
  }
  try {
    assert.equal(await run('false'), 0); assert.equal(calls, 0);
    assert.equal(await run('true'), 0); assert.equal(calls, 1);
    status = 503; assert.equal(await run('true'), 1); assert.equal(calls, 2);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
