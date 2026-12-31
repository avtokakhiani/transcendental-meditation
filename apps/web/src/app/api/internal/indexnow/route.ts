import {env} from '@/env';
import {prisma} from '@/server/db';
import {verifyIndexNow} from '@/server/indexnow-auth';
import {processIndexNow} from '@/server/services/indexnow';
import {measureWorker} from '@/server/operational-metrics';
export const runtime='nodejs';
export const maxDuration=20;
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'};
 if(process.env.INDEXNOW_ENABLED!=='true'||process.env.INDEXNOW_ACTIVATION_APPROVED!=='true'||!verifyIndexNow(request.headers.get('x-tm-job-time'),request.headers.get('x-tm-job-signature'),env.AUTH_SECRET))return new Response(null,{status:404,headers});
 try {
   const result = await measureWorker('indexNow', () => processIndexNow(prisma),
     value => value.failed ? 'failed' : value.sent ? 'ok' : value.retrying ? 'waiting' : 'idle');
   return Response.json({ enabled: result.enabled, sent: result.sent, failed: result.failed }, {headers});
 } catch {return Response.json({error:'IndexNow processing requires operator attention'},{status:503,headers});}
}
