import { fork } from 'node:child_process';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdtemp, open, readFile, readdir, rm, stat, unlink, writeFile } from 'node:fs/promises';
import { tmpdir, setPriority } from 'node:os';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { imageManifestSchema, type ImageManifest } from '@/lib/media-images';
import { submissionOriginAllowed } from '@/lib/submission-origin';
import { UploadRejected } from './bounded-upload';
import { metrics } from './operational-metrics';

export const MAX_STREAMED_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_ORIGINAL_IMAGE_BYTES = 64 * 1024 * 1024;
export const IMAGE_WORKER_RSS = 224 * 1024 * 1024;
// The B1 worker has a smaller, separately qualified memory envelope.
// Keep a reserve for concurrent website activity beyond the child RSS budget.
export const SERVER_IMAGE_ADMISSION = 304 * 1024 * 1024;
const SERVER_IMAGE_RSS = 176 * 1024 * 1024;
const SERVER_IMAGE_RESERVE = 112 * 1024 * 1024;
const INSPECTION_RSS = 128 * 1024 * 1024;
// Allow for the entire staged input alongside the inspector and the B1 live reserve.
const ORIGINAL_ADMISSION = MAX_ORIGINAL_IMAGE_BYTES + INSPECTION_RSS + SERVER_IMAGE_RESERVE;
const MIN_TEMP_MIB = 384;

function hostedInspection() {
  return process.platform === 'linux' && process.env.NODE_ENV === 'production'
    && Boolean(process.env.WEBSITE_INSTANCE_ID || process.env.WEBSITE_SITE_NAME);
}

type ImageExecution = 'application' | 'offline' | 'server';
const executionContext = new AsyncLocalStorage<{ execution: ImageExecution; largeSource: boolean }>();
export class ImageProcessingOfflineRequired extends UploadRejected {
  constructor() { super(503); }
}
export class ImageAdmissionRejected extends UploadRejected {
  constructor(public resource: 'memory' | 'memory-before-child' | 'memory-during-child' | 'lease-held' | 'lease-reacquire' | 'temp-space',
    public availableMiB: number, public tempFreeMiB?: number, public requiredMiB?: number) {
    super(resource === 'lease-held' || resource === 'lease-reacquire' ? 429 : 503);
    metrics()?.admission(resource);
  }
}
/** Production encoding is owned by the bounded Linux worker, never an upload/public request. */
export function assertImageExecutionAllowed(execution: ImageExecution, env: { NODE_ENV?: string; WEBSITE_INSTANCE_ID?: string; WEBSITE_SITE_NAME?: string; MEDIA_RENDITIONS_ENABLED?: string } = process.env) {
  if (execution === 'server') {
    if (process.platform !== 'linux' || env.MEDIA_RENDITIONS_ENABLED === 'false') throw new ImageProcessingOfflineRequired();
    return;
  }
  if (env.WEBSITE_INSTANCE_ID || env.WEBSITE_SITE_NAME || execution === 'application' && env.NODE_ENV === 'production') throw new ImageProcessingOfflineRequired();
}
export interface ProcessedImage { contentType: string; manifest: ImageManifest; peakRss: number }

/** One job across Next processes and local operator commands on this host. No waiting request queue. */
export async function withImageJob<T>(action: (directory: string) => Promise<T>, options: { execution?: ImageExecution; largeSource?: boolean } = {}): Promise<T> {
  const execution = options.execution ?? 'application';
  assertImageExecutionAllowed(execution);
  if (options.largeSource && (execution !== 'offline' || process.platform !== 'win32')) throw new UploadRejected(422);
  return withImageWorkspace(directory => executionContext.run({ execution, largeSource: options.largeSource === true }, () => action(directory)), 'rendition', execution === 'server' ? SERVER_IMAGE_ADMISSION : undefined);
}

/** Upload/storage admission is independent of permission to generate renditions. */
export async function withOriginalUpload<T>(action: (directory: string) => Promise<T>): Promise<T> {
  return withImageWorkspace(action, 'original', hostedInspection() ? ORIGINAL_ADMISSION : undefined);
}
async function withImageWorkspace<T>(action: (directory: string) => Promise<T>, kind: 'original' | 'rendition', memoryMinimum = 512 * 1024 * 1024): Promise<T> {
  const prefix = kind === 'original' ? 'learntm-original-' : 'learntm-image-';
  const available = process.availableMemory();
  const availableMiB = Math.floor(available / 1024 / 1024);
  if (available < memoryMinimum) throw new ImageAdmissionRejected('memory', availableMiB, undefined, memoryMinimum / 1024 / 1024);
  const lock = path.join(tmpdir(), `${prefix}v1.lock`);
  async function acquire() {
    try { const handle = await open(lock, 'wx', 0o600); await handle.writeFile(String(process.pid)); await handle.close(); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      let alive = true;
      try {
        const pid = Number(await readFile(lock, 'utf8'));
        if (Number.isInteger(pid) && pid > 0) {
          try { process.kill(pid, 0); } catch (check) { if ((check as NodeJS.ErrnoException).code === 'ESRCH') alive = false; }
        } else if (Date.now() - (await stat(lock)).mtimeMs > 5000) alive = false;
      } catch { /* A racing creator/remover still owns admission. */ }
      if (alive) throw new ImageAdmissionRejected('lease-held', availableMiB);
      await unlink(lock).catch(() => {});
      const handle = await open(lock, 'wx', 0o600).catch(() => { throw new ImageAdmissionRejected('lease-reacquire', availableMiB); });
      await handle.writeFile(String(process.pid)); await handle.close();
    }
  }
  await acquire();
  let directory: string | undefined;
  try {
    const tempFree = await statfsFree(tmpdir());
    if (tempFree < MIN_TEMP_MIB * 1024 * 1024) throw new ImageAdmissionRejected('temp-space', availableMiB, Math.floor(tempFree / 1024 / 1024), MIN_TEMP_MIB);
    // Previous process crashes cannot retain staging files forever. The lease excludes live jobs;
    // the age exceeds the upload/decoder/storage operation deadlines.
    for (const entry of await readdir(tmpdir(), { withFileTypes: true })) {
      if (!entry.isDirectory() || !entry.name.startsWith(prefix)) continue;
      const candidate = path.resolve(tmpdir(), entry.name);
      if (path.dirname(candidate) !== path.resolve(tmpdir())) continue;
      const old = await stat(candidate).catch(() => null);
      if (old && Date.now() - old.mtimeMs > 15 * 60_000) await rm(candidate, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => {});
    }
    directory = await mkdtemp(path.join(tmpdir(), prefix)); return await action(directory);
  } finally {
    try {
      if (directory && path.dirname(directory) === path.resolve(tmpdir()) && path.basename(directory).startsWith(prefix)) await rm(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    } finally { await unlink(lock).catch(() => {}); }
  }
}

/** Raw File bodies avoid multipart buffering/copies; the legacy 8 MiB multipart API remains bounded. */
export async function stageImageRequest(request: Request, directory: string, original = false) {
  const maximum = original ? MAX_ORIGINAL_IMAGE_BYTES : MAX_STREAMED_IMAGE_BYTES;
  if (!submissionOriginAllowed(request)) throw new UploadRejected(403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/octet-stream') throw new UploadRejected(415);
  const length = request.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > maximum)) throw new UploadRejected(413);
  if (!request.body) throw new UploadRejected(400);
  const size = await stageBoundedImageStream(Readable.fromWeb(request.body as import('node:stream/web').ReadableStream), directory,
    AbortSignal.any([request.signal, AbortSignal.timeout(60_000)]), maximum);
  if (length !== null && Number(length) !== size) throw new UploadRejected(400);
  return size;
}

export async function stageImageStream(stream: NodeJS.ReadableStream, directory: string, signal?: AbortSignal) {
  return stageBoundedImageStream(stream, directory, signal, executionContext.getStore()?.largeSource ? MAX_ORIGINAL_IMAGE_BYTES : MAX_STREAMED_IMAGE_BYTES);
}
export async function stageOriginalRequest(request: Request, directory: string) { return stageImageRequest(request, directory, true); }
export async function stageOriginalStream(stream: NodeJS.ReadableStream, directory: string, signal?: AbortSignal) {
  return stageBoundedImageStream(stream, directory, signal, MAX_ORIGINAL_IMAGE_BYTES);
}
async function stageBoundedImageStream(stream: NodeJS.ReadableStream, directory: string, signal: AbortSignal | undefined, maximum: number) {
  let size = 0;
  const bounded = new Transform({ transform(chunk: Buffer, _encoding, callback) {
    size += chunk.length;
    callback(size > maximum ? new UploadRejected(413) : null, chunk);
  } });
  try {
    await pipeline(stream, bounded, createWriteStream(path.join(directory, 'input'), { flags: 'wx', mode: 0o600 }), { signal });
  } catch (error) {
    if (error instanceof UploadRejected) throw error;
    throw new UploadRejected(signal?.aborted ? 408 : 400);
  }
  if (!size) throw new UploadRejected(400);
  const free = await statfsFree(directory);
  if (free < MIN_TEMP_MIB * 1024 * 1024) {
    throw new ImageAdmissionRejected('temp-space', Math.floor(process.availableMemory() / 1024 / 1024), Math.floor(free / 1024 / 1024), MIN_TEMP_MIB);
  }
  return size;
}
async function statfsFree(directory: string) {
  const { statfs } = await import('node:fs/promises'); const stats = await statfs(directory); return stats.bavail * stats.bsize;
}

export async function processImage(directory: string, purpose: 'detail' | 'auto' = 'detail', signal?: AbortSignal): Promise<ProcessedImage> {
  const context = executionContext.getStore();
  assertImageExecutionAllowed(context?.execution ?? 'application');
  return runImageWorker(directory, purpose, signal, context?.largeSource ? 'offline-original' : undefined);
}
export async function inspectOriginalImage(directory: string, purpose: 'detail' | 'auto', signal?: AbortSignal): Promise<ProcessedImage & { eligible: boolean }> {
  return runImageWorker(directory, purpose, signal, 'inspect') as Promise<ProcessedImage & { eligible: boolean }>;
}
export function canProcessInApplication() { try { assertImageExecutionAllowed('application'); return true; } catch { return false; } }
export function renditionInputLimit() { return executionContext.getStore()?.largeSource ? MAX_ORIGINAL_IMAGE_BYTES : MAX_STREAMED_IMAGE_BYTES; }
async function runImageWorker(directory: string, purpose: 'detail' | 'auto', signal?: AbortSignal, mode?: 'inspect' | 'offline-original'): Promise<ProcessedImage> {
  const server = executionContext.getStore()?.execution === 'server';
  const protectReserve = server || (mode === 'inspect' && hostedInspection());
  const rssLimit = mode === 'inspect' ? INSPECTION_RSS : server ? SERVER_IMAGE_RSS : IMAGE_WORKER_RSS;
  if (signal?.aborted) throw new UploadRejected(408);
  await writeFile(path.join(directory, 'options.json'), JSON.stringify({ purpose }), { mode: 0o600 });
  let worker = path.join(process.cwd(), 'runtime/image-worker.cjs');
  try { await stat(worker); } catch { worker = path.join(process.cwd(), 'apps/web/runtime/image-worker.cjs'); }
  // Downloading the original and concurrent requests may have consumed memory
  // since admission. Recheck before starting either native child.
  const available = process.availableMemory();
  if (protectReserve && available < rssLimit + SERVER_IMAGE_RESERVE)
    throw new ImageAdmissionRejected('memory-before-child', Math.floor(available / 1024 / 1024), undefined, (rssLimit + SERVER_IMAGE_RESERVE) / 1024 / 1024);
  await new Promise<void>((resolve, reject) => {
    const child = fork(worker, [directory, mode ?? 'renditions', purpose], { execArgv: [mode === 'inspect' ? '--max-old-space-size=64' : '--max-old-space-size=128'],
      env: { NODE_ENV: process.env.NODE_ENV, SystemRoot: process.env.SystemRoot, PATH: process.env.PATH, TEMP: tmpdir(), TMP: tmpdir(),
        ...(server ? { MEDIA_SERVER_ENCODER: 'true', MALLOC_ARENA_MAX: '2', UV_THREADPOOL_SIZE: '1' } : {}) },
      stdio: ['ignore', 'ignore', 'ignore', 'ipc'], windowsHide: true });
    let failure: UploadRejected | undefined;
    const stop = (status: number) => { failure ??= new UploadRejected(status); child.kill('SIGKILL'); };
    const deadline = setTimeout(() => stop(422), mode === 'inspect' ? 30_000 : 90_000);
    // Yield the single B1 CPU to public requests and SQL/startup work. Failure to
    // establish background priority must not silently run a foreground encoder.
    if (server && child.pid) { try { setPriority(child.pid, 19); } catch { stop(503); } }
    const abort = () => stop(408);
    signal?.addEventListener('abort', abort, { once: true });
    if (signal?.aborted) abort();
    child.on('message', message => {
      const rss = (message as { rss?: number }).rss;
      if (typeof rss === 'number' && rss > rssLimit) stop(422);
    });
    // Linux supervision also measures native RSS independently of the child's JS event loop.
    const monitor = setInterval(() => {
      // Stop the child if competing application work consumes the live reserve.
      // The independent RSS limit and native high-water check still apply.
      const remaining = process.availableMemory();
      if (protectReserve && remaining < SERVER_IMAGE_RESERVE && !failure) {
        failure = new ImageAdmissionRejected('memory-during-child', Math.floor(remaining / 1024 / 1024), undefined, SERVER_IMAGE_RESERVE / 1024 / 1024);
        if (server) console.warn(JSON.stringify({ event: 'media-worker-skipped', reason: 'memory-during-child', availableMiB: Math.floor(remaining / 1024 / 1024) }));
        stop(503);
      }
      if (process.platform === 'linux' && child.pid) void readFile(`/proc/${child.pid}/status`, 'utf8').then(text => {
        const rss = Number(text.match(/^VmRSS:\s+(\d+)/m)?.[1] ?? 0) * 1024;
        if (rss > rssLimit) stop(422);
      }).catch(() => {});
    }, 100);
    const cleanup = () => { clearTimeout(deadline); clearInterval(monitor); signal?.removeEventListener('abort', abort); };
    child.once('error', () => { cleanup(); reject(new UploadRejected(503)); });
    child.once('exit', code => { cleanup(); if (failure || code !== 0) reject(failure ?? new UploadRejected(422)); else resolve(); });
  });
  const result = JSON.parse(await readFile(path.join(directory, mode === 'inspect' ? 'inspection.json' : 'result.json'), 'utf8')) as ProcessedImage;
  result.manifest = imageManifestSchema.parse(result.manifest);
  if (!Number.isFinite(result.peakRss) || result.peakRss > rssLimit) throw new UploadRejected(422);
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/tiff'].includes(result.contentType)) throw new UploadRejected(415);
  return result;
}

export async function stageImageFile(file: string, directory: string) {
  return stageImageStream(createReadStream(file), directory, AbortSignal.timeout(60_000));
}
