import type { Prisma, PrismaClient } from '../../generated/prisma/client';
import { CANONICAL_ORIGIN, PUBLIC_LANDINGS, canonicalUrl } from '../../lib/seo/public-content';
export const INDEXNOW_KEY='fe7950faacb748029a366906f43b221b';
export function validIndexNowUrl(value:string):boolean {
  try{const u=new URL(value);return value.length<=450&&u.origin===CANONICAL_ORIGIN&&!u.username&&!u.password&&!u.hash
    && (u.pathname==='/'||PUBLIC_LANDINGS.includes(u.pathname as typeof PUBLIC_LANDINGS[number])||/^\/blog\/(?:category\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/.test(u.pathname)||/^\/books\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[1-9][0-9]*)?$/.test(u.pathname))
    && (!u.search||u.pathname==='/blog'&&/^\?page=[1-9][0-9]*$/.test(u.search));}catch{return false;}
}
export async function enqueueIndexNow(tx:Prisma.TransactionClient,paths:readonly string[]){
  const urls=[...new Set(paths.map(p=>canonicalUrl(p)))].sort();
  if(urls.some(url=>!validIndexNowUrl(url)))throw new Error('Invalid publication notification URL');
  if(!urls.length)return;const input=JSON.stringify(urls);
  await tx.$executeRaw`MERGE [indexnow_jobs] WITH (HOLDLOCK) AS target USING (SELECT CONVERT(nvarchar(450),[value]) AS [url] FROM OPENJSON(${input})) AS source ON target.[url]=source.[url]
    WHEN MATCHED THEN UPDATE SET [generation]=target.[generation]+1,[state]='pending',[attempts]=0,[dueAt]=SYSUTCDATETIME(),[leaseUntil]=NULL,[lastStatus]=NULL,[updatedAt]=SYSUTCDATETIME()
    WHEN NOT MATCHED THEN INSERT ([url]) VALUES (source.[url]);`;
}
export function retryDelay(attempt:number,retryAfter:string|null,now:number){
  const seconds=retryAfter&&/^\d+$/.test(retryAfter)?Number(retryAfter)*1000:retryAfter?Date.parse(retryAfter)-now:0;
  return Math.max(60000*Math.pow(2,Math.min(attempt,8)),Number.isFinite(seconds)?seconds:0);
}
export async function processIndexNow(db:PrismaClient,options:{enabled?:boolean;transport?:typeof fetch;now?:()=>Date}={}):Promise<{enabled:boolean;sent:number;failed?:number;retrying?:boolean}>{
  const enabled=options.enabled??(process.env.INDEXNOW_ENABLED==='true'&&process.env.INDEXNOW_ACTIVATION_APPROVED==='true');if(!enabled)return{enabled:false,sent:0};
  const now=options.now?.()??new Date();
  const claimed=await db.$transaction(async tx=>{
    await tx.$executeRaw`UPDATE [indexnow_jobs] SET [state]='pending',[leaseUntil]=NULL WHERE [state]='sending' AND [leaseUntil]<${now}`;
    await tx.$executeRaw`UPDATE [indexnow_jobs] SET [state]='failed',[leaseUntil]=NULL WHERE [state]='pending' AND [attempts]>=6`;
    const rows=await tx.$queryRaw<Array<{url:string;generation:number;attempts:number}>>`SELECT TOP (50) [url],[generation],[attempts] FROM [indexnow_jobs] WITH (UPDLOCK,READPAST,ROWLOCK) WHERE [state]='pending' AND [dueAt]<=${now} ORDER BY [url]`;
    for(const row of rows)await tx.indexNowJob.update({where:{url:row.url},data:{state:'sending',leaseUntil:new Date(now.getTime()+60000),attempts:{increment:1}}});return rows;
  });
  const invalid=claimed.filter(j=>!validIndexNowUrl(j.url));
  for(const job of invalid)await db.indexNowJob.updateMany({where:{url:job.url,generation:job.generation,state:'sending'},data:{state:'failed',lastStatus:400,leaseUntil:null}});
  const jobs=claimed.filter(j=>validIndexNowUrl(j.url));
  if(!jobs.length)return{enabled:true,sent:0,failed:invalid.length};
  let status:number,retryAfter:string|null=null;
  try{if(jobs.some(j=>!validIndexNowUrl(j.url)))throw new Error('Invalid persisted notification URL');const r=await(options.transport??fetch)('https://api.indexnow.org/indexnow',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({host:'www.learntm.ge',key:INDEXNOW_KEY,keyLocation:CANONICAL_ORIGIN+'/'+INDEXNOW_KEY+'.txt',urlList:jobs.map(j=>j.url)}),signal:AbortSignal.timeout(5000)});status=r.status;retryAfter=r.headers.get('retry-after');await r.body?.cancel();}catch{status=0;}
  const success=status===200||status===202,transient=status===0||status===408||status===429||status>=500;
  for(const job of jobs){const attempts=job.attempts+1;await db.indexNowJob.updateMany({where:{url:job.url,generation:job.generation,state:'sending'},data:{state:success?'sent':transient&&attempts<6?'pending':'failed',lastStatus:status,leaseUntil:null,dueAt:new Date(now.getTime()+retryDelay(attempts,retryAfter,now.getTime())),updatedAt:now}});}
  return{enabled:true,sent:success?jobs.length:0,failed:invalid.length+(!success?jobs.filter(j=>!transient||j.attempts+1>=6).length:0),
    ...(!success && transient && jobs.some(j=>j.attempts+1<6) ? {retrying:true} : {})};
}
