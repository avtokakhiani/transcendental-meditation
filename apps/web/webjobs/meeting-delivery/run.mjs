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
async function indexNow(){
 if(process.env.INDEXNOW_ENABLED!=='true'||process.env.INDEXNOW_ACTIVATION_APPROVED!=='true')return;
 const secret=process.env.AUTH_SECRET,port=process.env.PORT||'8080';
 if(!secret||secret.length<32||secret.startsWith('@Microsoft.KeyVault')||!/^\d{2,5}$/.test(port)){
  console.error('IndexNow worker configuration requires attention');
  process.exitCode=1;
  return;
 }
 const timestamp=String(Date.now()),signature=createHmac('sha256',secret).update('learntm-indexnow-v1:'+timestamp).digest('hex');
 try{
  const response=await fetch('http://127.0.0.1:'+port+'/api/internal/indexnow',{method:'POST',headers:{'x-tm-job-time':timestamp,'x-tm-job-signature':signature},signal:AbortSignal.timeout(20000)});
  if(!response.ok){
   console.error(`IndexNow worker callback returned HTTP ${response.status}`);
   process.exitCode=1;
  }
 }catch(error){
  console.error(error?.name==='TimeoutError'?'IndexNow worker callback timed out':'IndexNow worker callback transport failed');
  process.exitCode=1;
 }
}
async function mediaRenditions() {
  if (process.env.MEDIA_RENDITIONS_ENABLED === 'false') return;
  const secret = process.env.AUTH_SECRET, port = process.env.PORT || '8080';
  if (!secret || secret.length < 32 || secret.startsWith('@Microsoft.KeyVault') || !/^\d{2,5}$/.test(port)) throw new Error('Media worker configuration requires attention');
  const timestamp = String(Date.now()), signature = createHmac('sha256', secret).update(`learntm-media-worker-v1:${timestamp}`).digest('hex');
  const response = await fetch(`http://127.0.0.1:${port}/api/internal/media-renditions`, {
    method: 'POST', headers: { 'x-tm-job-time': timestamp, 'x-tm-job-signature': signature }, signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('Media worker requires operator attention');
}
// Independent tasks: media never gates meeting delivery, startup, or readiness.
mediaRenditions().catch(() => { console.error('Media worker failed; inspect protected operational evidence.'); process.exitCode = 1; });
indexNow().catch(()=>{console.error('IndexNow worker failed; inspect protected operational evidence.');process.exitCode=1;});
run().catch(() => { console.error('Meeting worker failed; inspect protected administrator queue.'); process.exitCode = 1; });
