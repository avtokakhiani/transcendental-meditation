import assert from 'node:assert/strict';
import {test} from 'node:test';
import {canonicalRedirect,resolvedCanonical,isCanonicalContent,canonicalUrl} from '../src/lib/seo/public-content';
import {contentGraph,jsonLdString} from '../src/lib/seo/structured-data';
import {makeConsent,parseConsent} from '../src/lib/analytics/consent';
import {validIndexNowUrl,retryDelay,processIndexNow} from '../src/server/services/indexnow';
import {indexNowSignature,verifyIndexNow} from '../src/server/indexnow-auth';
import {meetingWorkerSignature} from '../src/server/meeting-worker-auth';
import {crawlerPolicy,PRIVATE_CRAWL_PATHS} from '../src/lib/seo/crawler-policy';
import {chapterMarkdownHtml} from '../src/server/chapter-markdown';
import {relatedPublishedArticles,type PublishedArticle} from '../src/server/services/published-articles';
test('explicit crawler groups retain private restrictions and public media exceptions',()=>{
 const rules=crawlerPolicy();for(const rule of rules.slice(0,2)){assert.deepEqual(rule.disallow,PRIVATE_CRAWL_PATHS);assert('allow' in rule&&rule.allow.includes('/api/media/'));}
 assert.equal(rules[2]?.disallow,'/');assert((rules[1]?.userAgent as string[]).includes('Google-Extended'));
});
test('continuous markdown preserves raw HTML as text and normal formatted prose',()=>{
 const html=chapterMarkdownHtml('**Known text**\n\n<div>literal raw HTML</div>');assert(html.includes('<strong>Known text</strong>'));assert(html.includes('&lt;div&gt;literal raw HTML&lt;/div&gt;'));assert(!html.includes('<div>'));
});
test('related articles retain latest fallback and exclude duplicate identities',()=>{
 const row=(slug:string,tagIds:string[])=>({slug,canonicalSlug:slug,postId:slug,publishedAt:'2026-12-01',tagIds,category:'',categoryIds:[]} as unknown as PublishedArticle);
 const current=row('current',['same']),related=row('related',['same']);const output=relatedPublishedArticles('current',[current,related,related,row('unrelated',['other'])]);assert.deepEqual(output.map(a=>a.slug),['related','unrelated']);
});
test('canonical redirects preserve public path/query and exclude operational origins',()=>{
 assert.equal(canonicalRedirect({host:'learntm.ge',protocol:'http:',path:'/blog/example',search:'?page=2&utm_source=a',method:'GET'}),'https://www.learntm.ge/blog/example?page=2&utm_source=a');
 for(const path of ['/admin','/admin/login','/api/auth/callback','/api/media/upload','/api/ready','/api/internal/meeting-delivery','/_next/static/a.js'])assert.equal(canonicalRedirect({host:'learntm.ge',protocol:'http:',path,method:'GET'}),null);
 assert.equal(canonicalRedirect({host:'localhost:31997',protocol:'http:',path:'/',method:'GET'}),null);
 assert.equal(canonicalRedirect({host:'learntm.ge',protocol:'http:',path:'/blog/x',method:'POST'}),null);
 assert.throws(()=>canonicalUrl('//attacker.invalid/'));
});
test('canonical overrides and noindex eligibility agree',()=>{
 assert.equal(resolvedCanonical('/blog/x','http://learntm.ge/blog/y'),'https://www.learntm.ge/blog/y');
 for(const override of ['https://attacker.invalid/x','https://www.learntm.ge/admin/x','https://user@www.learntm.ge/blog/y'])assert.equal(resolvedCanonical('/blog/x',override),canonicalUrl('/blog/x'));
 const c={path:'/blog/x',title:'x',description:'text',kind:'Article' as const};assert(isCanonicalContent(c));assert(!isCanonicalContent({...c,noindex:true}));assert(!isCanonicalContent({...c,canonical:'/blog/y'}));
});
test('JSON-LD escapes script boundaries, keeps dates factual, and links books/people',()=>{
 const c={path:'/books/example/2',title:'</script><script>bad',description:'text',kind:'Chapter' as const,parent:{path:'/books/example',title:'Example'},authors:[{name:'Known author'},{name:'Known translator',role:'translator' as const}]};
 const graph=contentGraph(c);const text=jsonLdString(graph);assert(!text.includes('</script>'));assert.equal(JSON.parse(text)['@graph'][1]['@type'],'Chapter');
 const work=graph['@graph'][1] as Record<string,unknown>;assert(!('dateModified' in work));assert(!('publisher' in work));assert(work.isPartOf);assert(work.translator);
 const author=graph['@graph'].find(n=>n['@type']==='Person');const other=contentGraph({...c,path:'/books/example/3'})['@graph'].find(n=>n['@type']==='Person');assert.equal(author?.['@id'],other?.['@id']);
});
test('six-month choices expire, reject stale versions, invalid storage and future grants',()=>{
 const now=new Date('2026-08-31T12:30:00Z'),c=makeConsent('accepted',now);assert.equal(new Date(c.expiresAt).toISOString(),'2027-02-28T12:30:00.000Z');
 assert.equal(parseConsent(JSON.stringify(c),now.getTime())?.choice,'accepted');assert.equal(parseConsent(JSON.stringify(c),c.expiresAt),null);assert.equal(parseConsent(JSON.stringify({...c,version:0}),now.getTime()),null);assert.equal(parseConsent(JSON.stringify(c),now.getTime()-1),null);assert.equal(parseConsent('broken'),null);
 assert.equal(makeConsent('rejected',now).expiresAt,c.expiresAt);
});
test('IndexNow permits only public canonical URLs; Retry-After wins over backoff',()=>{
 for(const p of ['/','/blog','/blog/example','/blog/category/example','/books/example/12'])assert(validIndexNowUrl(canonicalUrl(p)),p);
 for(const p of ['/api/ready','/admin','/blog/example?email=x','/books/example/0'])assert(!validIndexNowUrl(canonicalUrl(p)),p);
 assert(!validIndexNowUrl('https://learntm.ge/blog/example'));assert(!validIndexNowUrl('https://www.learntm.ge/blog/example#secret'));
 assert.equal(retryDelay(1,'3600',0),3600000);assert.equal(retryDelay(1,'Thu, 01 Jan 1970 01:00:00 GMT',0),3600000);
});
test('IndexNow is inactive without approval and HMAC cannot be reused by email worker',async()=>{
 let touched=false;const db={$transaction(){touched=true;throw new Error();}};const result=await processIndexNow(db as never,{enabled:false});assert.equal(result.sent,0);assert(!touched);
 const timestamp='1797148800000',secret='synthetic'.repeat(8),signature=indexNowSignature(timestamp,secret);assert(verifyIndexNow(timestamp,signature,secret,Number(timestamp)));assert(!verifyIndexNow(timestamp,meetingWorkerSignature(timestamp,secret),secret,Number(timestamp)));assert(!verifyIndexNow(timestamp,signature,secret,Number(timestamp)+61000));
});
test('outbox transport is bounded, retryable and generation-safe, with permanent/exhausted failures',async()=>{
 for(const [status,attempts,state] of [[202,0,'sent'],[429,0,'pending'],[503,5,'failed'],[400,0,'failed']] as const){
  const changes:unknown[]=[];let body:Record<string,unknown>|undefined;
  const row={url:canonicalUrl('/blog/example'),generation:7,attempts};
  const tx={$executeRaw:async()=>0,$queryRaw:async()=>[row],indexNowJob:{update:async()=>({})}};
  const db={$transaction:async(fn:(tx:unknown)=>unknown)=>fn(tx),indexNowJob:{updateMany:async(c:unknown)=>{changes.push(c);return{count:0};}}};
  await processIndexNow(db as never,{enabled:true,now:()=>new Date(0),transport:async(_url,init)=>{body=JSON.parse(String(init?.body));assert.equal(init?.redirect,'error');assert(init?.signal);return new Response(null,{status,headers:{'Retry-After':'3600'}});}});
  assert.deepEqual(body?.urlList,[row.url]);const change=changes[0] as {where:{generation:number};data:{state:string;dueAt:Date}};assert.equal(change.where.generation,7);assert.equal(change.data.state,state);assert(change.data.dueAt.getTime()>=3600000);
 }
});
