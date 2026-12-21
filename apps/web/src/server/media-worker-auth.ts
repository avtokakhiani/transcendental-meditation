import { createHmac, timingSafeEqual } from 'node:crypto';

export function mediaWorkerSignature(timestamp: string, secret: string) {
  return createHmac('sha256', secret).update(`learntm-media-worker-v1:${timestamp}`).digest('hex');
}
export function verifyMediaWorker(timestamp: string | null, signature: string | null, secret: string, now = Date.now()) {
  if (secret.length < 32 || secret.startsWith('@Microsoft.KeyVault') || !timestamp || !/^\d{13}$/.test(timestamp) || !signature || !/^[a-f0-9]{64}$/.test(signature)
    || Math.abs(now - Number(timestamp)) > 60_000) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(mediaWorkerSignature(timestamp, secret)));
}
