import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {performance,monitorEventLoopDelay} from 'node:perf_hooks';
import path from 'node:path';
import {PrismaMssql} from '@prisma/adapter-mssql';
import {PrismaClient} from '../src/generated/prisma/client';
import {sqlConfig} from '../src/server/sql-config.mjs';
import {saveCategory} from '../src/server/services/taxonomy';

async function main(){
 process.loadEnvFile('.env');assert.match(process.env.DATABASE_URL!,/^sqlserver:\/\/(localhost|127\.0\.0\.1):1434;/);assert(!process.env.WEBSITE_INSTANCE_ID);
 const events:Array<Record<string,unknown>>=[],outcomes:Array<Record<string,unknown>>=[],started=performance.now(),stamp='lifecycle-qa-'+Date.now(),wanted=process.env.SQL_PHASES?.split(',');let phase='preflight',transaction=0,delayed=false;
 const event=(kind:string,fields:Record<string,unknown>={})=>events.push({ms:Math.round(performance.now()-started),phase,kind,...fields});
 const factory=new PrismaMssql(sqlConfig(process.env.DATABASE_URL));
 const wrap=(target:any,label:string)=>new Proxy(target,{get(object,key){const value=Reflect.get(object,key,object);if(typeof value!=='function')return value;if(key==='startTransaction')return async(...args:any[])=>{const id=++transaction;event('begin-request',{id});try{const tx=await value.apply(object,args);event('began',{id});return wrap(tx,'tx-'+id);}catch(e){event('begin-error',{id,code:code(e)});throw e;}};
  if(['queryRaw','executeRaw','commit','rollback'].includes(String(key)))return async(...args:any[])=>{event(label+'-'+String(key)+'-start',{verb:args[0]?.sql?.trim().split(/\s+/)[0]});try{if(label.startsWith('tx-')&&!delayed&&(phase==='guard-to-driver-delay-injection'&&key==='queryRaw'||phase==='late-write-rollback-safety'&&args[0]?.sql?.includes('lifecycle-delay'))){delayed=true;event('injected-pre-driver-delay');await new Promise(r=>setTimeout(r,5600));}const result=await value.apply(object,args);event(label+'-'+String(key)+'-end');return result;}catch(e){event(label+'-'+String(key)+'-error',{code:code(e)});throw e;}};return value.bind(object);}});
 const adapter={provider:factory.provider,adapterName:factory.adapterName,connect:async()=>wrap(await factory.connect(),'pool')};
 const db=new PrismaClient({adapter:adapter as any,log:[]}),lag=monitorEventLoopDelay({resolution:20});lag.enable();
 async function run(name:string,action:()=>Promise<unknown>){if(wanted&&!wanted.includes(name))return;phase=name;delayed=false;const t=performance.now();try{await action();outcomes.push({name,success:true,ms:Math.round(performance.now()-t)});}catch(e){outcomes.push({name,success:false,code:code(e),ms:Math.round(performance.now()-t)});}console.log(JSON.stringify(outcomes.at(-1)));}
 try{
  await db.$queryRaw`SELECT 1 AS [ready]`;
  await run('warm-transaction-control',()=>db.$transaction(async tx=>{await tx.$queryRaw`SELECT 1 AS [ready]`;await tx.$queryRaw`SELECT 2 AS [ready]`;}));
  const input=(n:number)=>({name:'Local lifecycle diagnostic',slug:stamp+'-'+n,description:null,position:9999,isActive:true,isPublic:false,noindex:true,seoTitle:null,seoDescription:null});
  if(wanted?.some(n=>['two-concurrent-application-category-updates','late-write-rollback-safety','combined-media-concurrent-updates'].includes(n))&&!wanted.includes('two-concurrent-application-category-creates'))for(let n=0;n<2;n++)await saveCategory(db,undefined,0,input(n));
  await run('two-concurrent-application-category-creates',async()=>{const results=await Promise.allSettled([saveCategory(db,undefined,0,input(0)),saveCategory(db,undefined,0,input(1))]);for(const r of results)if(r.status==='rejected')throw r.reason;});
  const cats=await db.articleCategory.findMany({where:{slug:{startsWith:stamp}}});
  if(wanted?.includes('combined-media-concurrent-updates'))await run('combined-media-concurrent-updates',async()=>{
    assert.equal(cats.length,2);
    const results=await Promise.allSettled(cats.map(c=>saveCategory(db,c.id,c.version,{...input(0),slug:c.slug,name:'Combined resource diagnostic'})));
    for(let n=0;n<results.length;n++){
      const current=await db.articleCategory.findUniqueOrThrow({where:{id:cats[n]!.id}});
      assert.equal(current.version,results[n]!.status==='fulfilled'?cats[n]!.version+1:cats[n]!.version);
      assert.equal(current.name,results[n]!.status==='fulfilled'?'Combined resource diagnostic':cats[n]!.name);
    }
    event('concurrent-outcomes-and-atomic-state',{results:results.map(r=>r.status==='fulfilled'?'committed':code(r.reason))});
    for(const result of results)if(result.status==='rejected')throw result.reason;
  });
  await run('two-concurrent-application-category-updates',async()=>{assert.equal(cats.length,2);const results=await Promise.allSettled(cats.map((c,n)=>saveCategory(db,c.id,c.version,{...input(n),slug:c.slug,name:'Local lifecycle diagnostic update'})));for(const r of results)if(r.status==='rejected')throw r.reason;});
  await run('callback-after-expiry-control',()=>db.$transaction(async tx=>{await tx.$queryRaw`SELECT 1 AS [ready]`;await new Promise(r=>setTimeout(r,5600));try{await tx.$queryRaw`SELECT 2 AS [ready]`;}catch(e){event('callback-late-error',{code:code(e)});throw e;}},{maxWait:15000,timeout:5000}));
  await run('inflight-query-across-expiry',()=>db.$transaction(async tx=>{await tx.$queryRaw`SELECT 1 AS [ready]`;await tx.$queryRawUnsafe("WAITFOR DELAY '00:00:05.600'; SELECT 2 AS [ready]");try{await tx.$queryRaw`SELECT 3 AS [ready]`;}catch(e){event('callback-after-inflight-error',{code:code(e)});throw e;}},{maxWait:15000,timeout:5000}));
  await run('guard-to-driver-delay-injection',()=>db.$transaction(async tx=>{await tx.$queryRaw`SELECT 1 AS [ready]`;},{maxWait:15000,timeout:5000}));
  await run('late-write-rollback-safety',async()=>{const c=cats[0];assert(c);let failure:string|undefined;try{await db.$transaction(async tx=>{await tx.articleCategory.update({where:{id:c.id},data:{name:'Diagnostic write must roll back'}});await tx.$executeRaw`/* lifecycle-delay */ UPDATE [article_categories] SET [name]=${'Diagnostic late write must not run'} WHERE [id]=${c.id}`;},{maxWait:15000,timeout:5000});}catch(e){failure=code(e);}assert.equal(failure,'ENOTBEGUN');assert.equal((await db.articleCategory.findUniqueOrThrow({where:{id:c.id}})).name,c.name);event('rollback-and-late-write-safety-confirmed',{failure});});
  await run('post-failure-connection-and-transaction',async()=>{await db.$queryRaw`SELECT 1 AS [ready]`;await db.$transaction(async tx=>{await tx.$queryRaw`SELECT 1 AS [ready]`;});});
 }finally{
  phase='cleanup';const cats=await db.articleCategory.findMany({where:{slug:{startsWith:stamp}},select:{id:true}});await db.articleCategoryAlias.deleteMany({where:{categoryId:{in:cats.map(c=>c.id)}}});await db.articleCategory.deleteMany({where:{id:{in:cats.map(c=>c.id)}}});const remaining=await db.articleCategory.count({where:{slug:{startsWith:stamp}}});await db.$disconnect();lag.disable();const result={at:new Date().toISOString(),versions:{prisma:'7.10.1',adapter:'7.10.1'},outcomes,events,eventLoopMaxMs:lag.max/1e6,fixturesRemaining:remaining,note:'Local SQL only; explicit timeout cases deliberately expire. No dependency, pool or global timeout changes.'};const dir=path.join(process.env.LOCALAPPDATA!,'learnTM/prelaunch/release-followup-20261213');await mkdir(dir,{recursive:true});const name=process.env.SQL_DIAGNOSTIC_RUN??String(Date.now());assert.match(name,/^[a-z0-9-]+$/);await writeFile(path.join(dir,'sql-lifecycle-'+name+'.json'),JSON.stringify(result,null,2),{flag:'wx'});assert.equal(remaining,0);console.log(JSON.stringify({traceEvents:events.length,eventLoopMaxMs:result.eventLoopMaxMs,fixturesRemaining:remaining}));
 }
}
function code(error:any):string{return String(error?.code??error?.cause?.code??error?.originalCode??error?.name??'Unknown');}
main().catch(e=>{console.error(code(e));process.exitCode=1});
