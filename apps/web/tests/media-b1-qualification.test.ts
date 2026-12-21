import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {Readable} from 'node:stream';
import {assertImageExecutionAllowed,ImageProcessingOfflineRequired,processImage,withImageJob,stageImageStream,MAX_STREAMED_IMAGE_BYTES} from '../src/server/image-processing';
import {uploadError} from '../src/server/image-upload';
import {UploadRejected} from '../src/server/bounded-upload';

test('production rejects processing before admission or decoder work; offline cannot run on App Service',async t=>{
 for(const env of [{NODE_ENV:'production'},{NODE_ENV:'development',WEBSITE_INSTANCE_ID:'fixture'},{WEBSITE_SITE_NAME:'fixture'}])assert.throws(()=>assertImageExecutionAllowed('application',env),ImageProcessingOfflineRequired);
 assert.doesNotThrow(()=>assertImageExecutionAllowed('offline',{NODE_ENV:'production'}));
 assert.throws(()=>assertImageExecutionAllowed('offline',{WEBSITE_INSTANCE_ID:'fixture'}),ImageProcessingOfflineRequired);
 assert.throws(()=>assertImageExecutionAllowed('offline',{WEBSITE_SITE_NAME:'fixture'}),ImageProcessingOfflineRequired);
 const previous=process.env.NODE_ENV;Object.assign(process.env,{NODE_ENV:'production'});t.after(()=>previous===undefined?Reflect.deleteProperty(process.env,'NODE_ENV'):Object.assign(process.env,{NODE_ENV:previous}));
 let ran=false;await assert.rejects(withImageJob(async()=>{ran=true}),ImageProcessingOfflineRequired);assert.equal(ran,false);
 await assert.rejects(processImage(path.join(tmpdir(),'nonexistent-qualification-input')),ImageProcessingOfflineRequired);
 const response=uploadError(new ImageProcessingOfflineRequired());assert.equal(response.status,503);assert.equal(response.headers.get('Retry-After'),null);assert.equal(response.headers.get('Cache-Control'),'no-store');const body=await response.json();assert(body.error.includes('ოფლაინ'));assert(body.error.includes('ორიგინალები არ შეცვალოთ'));
});
test('qualified stream accepts four MiB and rejects the first excess byte without replacing prior input',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'learntm-qualification-'));
 try{const exact=path.join(root,'exact'),excess=path.join(root,'excess');const{mkdir}=await import('node:fs/promises');await mkdir(exact);await mkdir(excess);
 assert.equal(MAX_STREAMED_IMAGE_BYTES,4*1024*1024);
 assert.equal(await stageImageStream(Readable.from([Buffer.alloc(MAX_STREAMED_IMAGE_BYTES)]),exact),MAX_STREAMED_IMAGE_BYTES);
 const before=await readFile(path.join(exact,'input'));
 await assert.rejects(stageImageStream(Readable.from([Buffer.alloc(MAX_STREAMED_IMAGE_BYTES),Buffer.from([1])]),excess),(e:unknown)=>e instanceof UploadRejected&&e.status===413);
 assert.deepEqual(await readFile(path.join(exact,'input')),before);
 }finally{assert(path.dirname(root)===tmpdir()&&path.basename(root).startsWith('learntm-qualification-'));await rm(root,{recursive:true,force:true});}
});
