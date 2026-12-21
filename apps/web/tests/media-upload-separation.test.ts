import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {Readable} from 'node:stream';
import {withOriginalUpload,stageOriginalStream,inspectOriginalImage,canProcessInApplication,withImageJob} from '../src/server/image-processing';
import {processUploadedImage} from '../src/server/image-upload';
import {UploadRejected} from '../src/server/bounded-upload';
import {mediaImageAttributes,type ImageManifest} from '../src/lib/media-images';
import {unstable_doesMiddlewareMatch as doesProxyMatch} from 'next/experimental/testing/server';
import {config as proxyConfig} from '../src/proxy';

test('production original admission is separate from disabled rendition generation',async t=>{
 const old=process.env.NODE_ENV;Object.assign(process.env,{NODE_ENV:'production'});t.after(()=>old===undefined?Reflect.deleteProperty(process.env,'NODE_ENV'):Object.assign(process.env,{NODE_ENV:old}));
 assert.equal(canProcessInApplication(),false);await assert.rejects(withImageJob(async()=>{}));
 await withOriginalUpload(async directory=>{const input=path.join(process.env.LOCALAPPDATA!,'learnTM/prelaunch/media-separation-20261213/inputs/wide.png');await stageOriginalStream(Readable.from([await readFile(input)]),directory);const inspection=await inspectOriginalImage(directory,'detail');assert.equal(inspection.manifest.width,3000);assert.equal(inspection.eligible,false);assert.deepEqual(inspection.manifest.variants,[]);assert.equal(inspection.contentType,'image/png');});
});
test('original stream accepts 64 MiB and independently rejects the first excess byte',async()=>{
 await withOriginalUpload(async directory=>{async function* chunks(){for(let n=0;n<64;n++)yield Buffer.alloc(1024*1024)}assert.equal(await stageOriginalStream(Readable.from(chunks()),directory),64*1024*1024)});
 await withOriginalUpload(async directory=>{async function* chunks(){for(let n=0;n<64;n++)yield Buffer.alloc(1024*1024);yield Buffer.from([1])}await assert.rejects(stageOriginalStream(Readable.from(chunks()),directory),(e:unknown)=>e instanceof UploadRejected&&e.status===413)});
});
test('background rendition admission failure records a failed derivative without rejecting the stored original',async t=>{
 t.mock.method(process,'availableMemory',()=>0);const calls:unknown[]=[];const db={media:{updateMany:async(value:unknown)=>{calls.push(value);return{count:1}}}};
 await processUploadedImage(db as unknown as Parameters<typeof processUploadedImage>[0],'11111111-1111-4111-8111-111111111111');assert.deepEqual(calls,[{where:{id:'11111111-1111-4111-8111-111111111111',imageState:'pending'},data:{imageState:'failed'}}]);
});
test('Retina candidates retain the full original and never advertise TIFF as a browser fallback',()=>{
 const image:ImageManifest={version:1,width:3000,height:1800,animated:false,profile:'detail',originalSha256:'a'.repeat(64),originalContentType:'image/png',variants:[{key:1280,width:1280,height:768,bytes:100,sha256:'b'.repeat(64)}]},url='/api/media/11111111-1111-4111-8111-111111111111';
 assert(mediaImageAttributes(url,image,'1440px').srcSet?.includes(url+' 3000w'));assert(!mediaImageAttributes(url,{...image,originalContentType:'image/tiff'},'1440px').srcSet?.includes(url+' 3000w'));
});
test('only exact original-upload endpoints bypass Proxy body buffering',()=>{
 for(const url of ['http://localhost:31997/api/admin/media','http://localhost:31997/api/admin/media/upload','http://localhost:31997/api/admin/media/upload/'])assert.equal(doesProxyMatch({config:proxyConfig,url}),false);
 for(const url of ['http://localhost:31997/blog','http://localhost:31997/admin/media','http://localhost:31997/api/admin/media/11111111-1111-4111-8111-111111111111/process','http://localhost:31997/api/admin/mediaevil'])assert.equal(doesProxyMatch({config:proxyConfig,url}),true);
});
test('a busy rendition lease does not block independent original admission',async()=>{
 let release!:()=>void,started!:()=>void;const began=new Promise<void>(r=>started=r),held=new Promise<void>(r=>release=r);
 const job=withImageJob(async()=>{started();await held});await began;
 try{let uploaded=false;await withOriginalUpload(async()=>{uploaded=true});assert.equal(uploaded,true);}finally{release();await job;}
});
