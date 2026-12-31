import { env } from '@/env';
import { prisma } from '@/server/db';
import { workspaceGoogle } from '@/server/google-workspace';
import { runMeetingWorker } from '@/server/meeting-worker';
import { verifyMeetingWorker } from '@/server/meeting-worker-auth';
import { measureWorker } from '@/server/operational-metrics';

export const runtime = 'nodejs';
export const maxDuration = 180;
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
  if (process.env.MEETING_WORKER_ENABLED !== 'true' || !verifyMeetingWorker(request.headers.get('x-tm-job-time'),
    request.headers.get('x-tm-job-signature'), env.AUTH_SECRET)) return new Response(null, { status: 404, headers });
  try {
    const result = await measureWorker('meeting', () => runMeetingWorker(prisma, workspaceGoogle()),
      value => !value.enabled ? 'waiting' : value.calendarFailures || value.operatorAttention ? 'failed'
        : value.deliveryChecked || value.calendarChecked ? 'ok' : 'idle');
    return Response.json(result, { status: result.enabled && (result.calendarFailures || result.operatorAttention) ? 503 : 200, headers });
  } catch { return Response.json({ error: 'Meeting worker requires operator attention' }, { status: 503, headers }); }
}
