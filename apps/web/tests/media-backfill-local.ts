import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {BlobServiceClient} from '@azure/storage-blob';
import {createPrismaClient} from '../src/server/sql-client.mjs';
const hash=(v:Buffer|string)=>createHash('sha256').update(v).digest('hex');
async function main(){
 process.loadEnvFile('.env');assert.match(process.env.DATABASE_URL!,/^sqlserver:\/\/(localhost|127\.0\.0\.1):1434;/);assert.match(process.env.AZURE_STORAGE_CONNECTION_STRING??'',/BlobEndpoint=http:\/\/(localhost|127\.0\.0\.1):/);assert(!process.env.WEBSITE_INSTANCE_ID&&!process.env.WEBSITE_SITE_NAME);
 const db=createPrismaClient(),container=BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING!).getContainerClient(process.env.AZURE_STORAGE_CONTAINER||'media');
 const fingerprint=async()=>hash(JSON.stringify(await db.media.findMany({orderBy:{id:'asc'}})));
 const before=await fingerprint(),owned:string[]=[],originals:string[]=[],results:Record<string,unknown>[]=[];
 async function command(id:string){return new Promise<{code:number|null;out:string;err:string}>((resolve,reject)=>{const child=spawn(process.execPath,['--import','tsx','scripts/process-media.ts','--apply','--limit=1','--id='+id],{windowsHide:true,env:{...process.env,NODE_ENV:'test'},stdio:['ignore','pipe','pipe']});let out='',err='';child.stdout.on('data',c=>out+=c);child.stderr.on('data',c=>err+=c);const timer=setTimeout(()=>child.kill('SIGKILL'),120000);child.once('error',reject);child.once('exit',code=>{clearTimeout(timer);resolve({code,out,err})});});}
 try{await db.$queryRaw`SELECT 1 AS [ready]`;const actor=await db.user.findFirstOrThrow({where:{role:'admin',isActive:true},select:{id:true}});
 for(const supported of [true,false]){const id=randomUUID(),blob='qualification/part1-'+id+'.png';owned.push(id);originals.push(blob);
 let image=sharp({create:{width:160,height:240,channels:3,background:'#241c28'}});if(!supported)image=image.toColourspace('rgb16');const bytes=await image.png().toBuffer();
 await container.getBlockBlobClient(blob).uploadData(bytes,{blobHTTPHeaders:{blobContentType:'image/png'}});
 await db.media.create({data:{id,blobName:blob,contentType:'image/png',byteSize:bytes.length,originalName:'part1-fixture.png',uploadedById:actor.id}});
 const outcome=await command(id),row=await db.media.findUniqueOrThrow({where:{id}});assert.equal(hash(await container.getBlockBlobClient(blob).downloadToBuffer()),hash(bytes));
 if(supported){assert.equal(outcome.code,0,outcome.err);const records=outcome.out.trim().split('\n').map(l=>JSON.parse(l)),done=records.find(r=>r.nextAfter);assert.equal(done.nextAfter,id);assert.equal(done.originalSha256,hash(bytes));assert.equal(row.imageState,'ready');const manifest=JSON.parse(row.imageManifest!);assert(manifest.variants.length>0);for(const v of manifest.variants){const data=await container.getBlockBlobClient(`renditions/${id}/v1/${v.key}.webp`).downloadToBuffer();assert.equal(hash(data),v.sha256);}
 const retry=await command(id);assert.equal(retry.code,0);assert.equal((await db.media.findUniqueOrThrow({where:{id}})).imageManifest,row.imageManifest);assert(!retry.out.includes('nextAfter'));results.push({supported:true,originalPreserved:true,manifestReady:true,variantHashesMatch:true,resumeSkippedReady:true});
 }else{assert.equal(outcome.code,1);const failure=JSON.parse(outcome.err.trim());assert.equal(failure.status,422);assert.equal(failure.cursorUnchanged,true);assert(!outcome.out.includes('nextAfter'));assert.equal(row.imageState,null);assert.equal(row.imageManifest,null);const list=[];for await(const item of container.listBlobsFlat({prefix:`renditions/${id}/`}))list.push(item.name);assert.equal(list.length,0);results.push({supported:false,originalPreserved:true,cursorUnchanged:true,noManifestOrRenditions:true});}
 }
 }finally{for(const id of owned){await db.media.deleteMany({where:{id}});for await(const blob of container.listBlobsFlat({prefix:`renditions/${id}/`})) {assert(blob.name.startsWith(`renditions/${id}/`));await container.deleteBlob(blob.name);}}for(const blob of originals){assert(blob.startsWith('qualification/part1-'));await container.getBlockBlobClient(blob).deleteIfExists();}const after=await fingerprint();await db.$disconnect();assert.equal(after,before,'Existing local media must remain unchanged');const dir=path.join(process.env.LOCALAPPDATA!,'learnTM/prelaunch/stability-media-20261213');await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'backfill-local-'+(process.env.BACKFILL_RUN??'verified')+'.json'),JSON.stringify({at:new Date().toISOString(),results,existingMediaUnchanged:true,ownedFixturesRemoved:true},null,2),{flag:'wx'});}
 console.log('PASS single-item offline backfill, immutable originals/variants, ready resume, persistent rejection, unchanged cursor and fixture cleanup');
}
main().catch(error=>{console.error(error instanceof assert.AssertionError?error.message:'Local backfill verification failed');process.exitCode=1});
