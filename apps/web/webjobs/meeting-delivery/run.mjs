import { createHmac } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';
const { fetch, AbortSignal } = globalThis;
async function run() {
  if (process.env.MEETING_WORKER_ENABLED !== 'true') return;
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith('@Microsoft.KeyVault')) throw new Error('Worker secret reference is unresolved');
  const timestamp = String(Date.now());
  const signature = createHmac('sha256', secret).update(`learntm-meeting-worker-v1:${timestamp}`).digest('hex');
  const port = process.env.PORT || '8080';
  if (!/^\d{2,5}$/.test(port)) throw new Error('Invalid application port');
  const response = await fetch(`http://127.0.0.1:${port}/api/internal/meeting-delivery`, {
    method: 'POST', headers: { 'x-tm-job-time': timestamp, 'x-tm-job-signature': signature }, signal: AbortSignal.timeout(180000),
  });
  if (!response.ok) throw new Error('Meeting worker needs operator attention');
}
run().catch(() => { console.error('Meeting worker failed; inspect protected administrator queue.'); process.exitCode = 1; });
