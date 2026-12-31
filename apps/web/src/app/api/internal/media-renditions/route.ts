import { env } from '@/env';
import { prisma } from '@/server/db';
import { privacyInitializationReady } from '@/server/privacy-startup';
import { verifyMediaWorker } from '@/server/media-worker-auth';
import { runMediaWorker } from '@/server/media-worker';
import { after } from 'next/server';
import { measureWorker } from '@/server/operational-metrics';

export const runtime = 'nodejs';
export const maxDuration = 210;
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
  if (process.env.MEDIA_RENDITIONS_ENABLED === 'false' || !verifyMediaWorker(request.headers.get('x-tm-job-time'),
    request.headers.get('x-tm-job-signature'), env.AUTH_SECRET)) return new Response(null, { status: 404, headers });
  if (!privacyInitializationReady()) return Response.json({ state: 'not-ready' }, { status: 503, headers });
  // A long encoder must not keep the shared singleton WebJob alive and suppress
  // the next meeting-delivery tick. The pending row survives process loss; the
  // next natural invocation retries admission, never a failed/deferred encoder.
  after(async () => {
    try {
      const result = await measureWorker('media', () => runMediaWorker(prisma),
        value => value.state === 'failed' || value.interrupted ? 'failed' : value.state === 'idle' ? 'idle'
          : ['busy', 'waiting', 'deferred'].includes(value.state) ? 'waiting' : 'ok');
      if (result.state === 'failed' || result.interrupted) console.error('Media rendition processing requires operator attention.');
    } catch { console.error('Media rendition processing requires operator attention.'); }
  });
  return Response.json({ state: 'scheduled' }, { status: 202, headers });
}
