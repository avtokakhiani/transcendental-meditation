import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { boundedUploadForm, UploadRejected } from '../src/server/bounded-upload';

const local = 'http://localhost:31997';
const maximum = 1024;

function mode(t: TestContext, value: string) {
  const previous = process.env.NODE_ENV;
  Object.assign(process.env, { NODE_ENV: value });
  t.after(() => {
    if (previous === undefined) Reflect.deleteProperty(process.env, 'NODE_ENV');
    else Object.assign(process.env, { NODE_ENV: previous });
  });
}

function upload(origin: string | null, url = local) {
  const body = new FormData();
  body.append('file', new File(['RIFF0000WEBP'], 'cover.webp', { type: 'image/webp' }));
  return new Request(`${url}/api/admin/media`, {
    method: 'POST', headers: origin === null ? {} : { origin }, body,
  });
}

const rejected = (status: number) => (error: unknown) => error instanceof UploadRejected && error.status === status;

test('upload parses multipart files from both approved production origins behind the internal proxy', async t => {
  mode(t, 'production');
  for (const origin of ['https://www.learntm.ge', 'https://learntm.ge']) {
    const form = await boundedUploadForm(upload(origin), maximum);
    const file = form.get('file');
    assert(file instanceof File);
    assert.equal(file.name, 'cover.webp');
    assert.equal(file.type, 'image/webp');
    assert.equal(await file.text(), 'RIFF0000WEBP');
  }
});

test('upload rejects missing and unapproved production origins before reading the body', async t => {
  mode(t, 'production');
  for (const origin of [null, 'null', local, 'http://learntm.ge', 'https://unapproved.invalid',
    'https://learntm.ge.evil.invalid', 'https://learntm.ge/', 'https://learntm.ge:444']) {
    const request = upload(origin);
    request.headers.set('x-forwarded-host', 'www.learntm.ge');
    request.headers.set('x-forwarded-proto', 'https');
    Object.defineProperty(request, 'body', { get() { throw new Error('Rejected origin must not read the body'); } });
    await assert.rejects(boundedUploadForm(request, maximum), rejected(403));
  }
});

test('development uploads retain exact request-origin matching', async t => {
  mode(t, 'development');
  await boundedUploadForm(upload(local), maximum);
  for (const origin of [null, 'https://learntm.ge', 'https://www.learntm.ge', 'http://127.0.0.1:31997']) {
    await assert.rejects(boundedUploadForm(upload(origin), maximum), rejected(403));
  }
});

test('approved origins still enforce multipart parsing and declared and streamed request limits', async t => {
  mode(t, 'production');
  for (const origin of ['https://www.learntm.ge', 'https://learntm.ge']) {
    const wrongType = new Request(`${local}/api/admin/media`, {
      method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{}',
    });
    await assert.rejects(boundedUploadForm(wrongType, maximum), rejected(415));
    for (const length of ['invalid', String(maximum + 1)]) {
      const request = upload(origin);
      request.headers.set('content-length', length);
      await assert.rejects(boundedUploadForm(request, maximum), rejected(413));
    }
    const oversized = upload(origin);
    assert.equal(oversized.headers.get('content-length'), null);
    await assert.rejects(boundedUploadForm(oversized, 1), rejected(413));
    const malformed = new Request(`${local}/api/admin/media`, {
      method: 'POST', headers: { origin, 'content-type': 'multipart/form-data; boundary=missing' }, body: 'broken',
    });
    await assert.rejects(boundedUploadForm(malformed, maximum), rejected(400));
  }
});
