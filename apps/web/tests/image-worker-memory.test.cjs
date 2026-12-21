const assert = require('node:assert/strict');
const { test } = require('node:test');
const { fork } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

test('Linux inspection accounts for its own peak after a resident parent forks', { skip: process.platform !== 'linux' }, async () => {
  const ballast = Buffer.alloc(192 * 1024 * 1024, 1);
  assert(process.memoryUsage().rss > 128 * 1024 * 1024);
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'learntm-rss-regression-'));
  try {
    await fs.writeFile(path.join(directory, 'input'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1sAAAAASUVORK5CYII=', 'base64'));
    await fs.writeFile(path.join(directory, 'options.json'), JSON.stringify({ purpose: 'detail' }));
    const exit = await new Promise((resolve, reject) => {
      const child = fork(path.resolve('runtime/image-worker.cjs'), [directory, 'inspect', 'detail'], {
        execArgv: ['--max-old-space-size=64'], env: { NODE_ENV: 'test', PATH: process.env.PATH }, stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
      });
      const timer = setTimeout(() => child.kill('SIGKILL'), 30000);
      child.once('error', error => { clearTimeout(timer); reject(error); });
      child.once('exit', code => { clearTimeout(timer); resolve(code); });
    });
    assert.equal(exit, 0);
    const result = JSON.parse(await fs.readFile(path.join(directory, 'inspection.json'), 'utf8'));
    assert(result.peakRss > 0 && result.peakRss <= 128 * 1024 * 1024);
    assert.equal(result.manifest.width, 1);
    assert.deepEqual(result.manifest.variants, []);
    assert.equal(ballast[0], 1); // Keep the resident allocation alive through child exit.
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()));
    assert(path.basename(directory).startsWith('learntm-rss-regression-'));
    await fs.rm(directory, { recursive: true, force: true });
  }
});
