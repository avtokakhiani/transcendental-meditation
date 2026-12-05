import { createHmac, timingSafeEqual } from 'node:crypto';

export function meetingWorkerSignature(timestamp: string, secret: string) {
  return createHmac('sha256', secret).update(`learntm-meeting-worker-v1:${timestamp}`).digest('hex');
}
export function verifyMeetingWorker(timestamp: string | null, signature: string | null, secret: string, now = Date.now()) {
  if (secret.length < 32 || !timestamp || !/^\d{13}$/.test(timestamp) || !signature || !/^[a-f0-9]{64}$/.test(signature)
    || Math.abs(now - Number(timestamp)) > 60000) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(meetingWorkerSignature(timestamp, secret)));
}
