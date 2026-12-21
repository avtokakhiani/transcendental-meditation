import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createServer} from 'node:http';
import {createHmac} from 'node:crypto';
import {spawn} from 'node:child_process';
const secret='synthetic-worker-verification-only-123456789';
async function launcher(meetings,indexStatus){
 const calls=[];const server=createServer((request,response)=>{
  const name=request.url==='/api/internal/indexnow'?'indexnow':'meeting-worker';const timestamp=request.headers['x-tm-job-time'];
  assert.equal(request.headers['x-tm-job-signature'],createHmac('sha256',secret).update(`learntm-${name}-v1:${timestamp}`).digest('hex'));
  calls.push(request.url);
  if(name==='indexnow'&&indexStatus===null){request.socket.destroy();return;}
  response.writeHead(name==='indexnow'?indexStatus:200);response.end('{}');
 });await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{const child=spawn(process.execPath,['webjobs/meeting-delivery/run.mjs'],{env:{...process.env,PORT:String(server.address().port),AUTH_SECRET:secret,MEETING_WORKER_ENABLED:meetings?'true':'false',MEDIA_RENDITIONS_ENABLED:'false',INDEXNOW_ENABLED:'true',INDEXNOW_ACTIVATION_APPROVED:'true'},stdio:'pipe'});
  let stderr='';child.stdout.resume();child.stderr.setEncoding('utf8');child.stderr.on('data',chunk=>{stderr+=chunk;});const code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve);});return{calls,code,stderr};
 }finally{await new Promise(resolve=>server.close(resolve));}
}
test('IndexNow scheduler runs with email worker disabled',async()=>{const r=await launcher(false,200);assert.deepEqual(r.calls,['/api/internal/indexnow']);assert.equal(r.code,0);});
test('IndexNow failure cannot prevent the independent email worker invocation',async()=>{const r=await launcher(true,503);assert.deepEqual(r.calls.sort(),['/api/internal/indexnow','/api/internal/meeting-delivery'].sort());assert.equal(r.code,1);assert.match(r.stderr,/IndexNow worker callback returned HTTP 503/);});
test('IndexNow reports HTTP 404 without retrying the callback',async()=>{const r=await launcher(false,404);assert.deepEqual(r.calls,['/api/internal/indexnow']);assert.equal(r.code,1);assert.match(r.stderr,/IndexNow worker callback returned HTTP 404/);});
test('IndexNow reports transport failure without retrying the callback',async()=>{const r=await launcher(false,null);assert.deepEqual(r.calls,['/api/internal/indexnow']);assert.equal(r.code,1);assert.match(r.stderr,/IndexNow worker callback transport failed/);});
