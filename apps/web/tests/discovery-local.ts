import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {createPrismaClient} from '../src/server/sql-client.mjs';
import {articleInputSchema} from '../src/lib/articles/authoring';
import {changeArticle,loadArticleEditor} from '../src/server/services/article-revisions';
import {getPublishedArticle,relatedPublishedArticles,listPublishedArticles} from '../src/server/services/published-articles';
import {saveCategory,createTag,editTag,resolveTagIds} from '../src/server/services/taxonomy';
import {bookDraftSchema,pageDraftSchema} from '../src/lib/books/publishing';
import {changeBook,changeBookPage,getBookForEdit,getBookPageForEdit,getPublishedChapter,deleteBook} from '../src/server/services/books';
import {isCanonicalContent} from '../src/lib/seo/public-content';
import {articleDescriptor} from '../src/server/article-metadata';
import {bookDescriptor} from '../src/server/book-metadata';

async function main(){
 process.loadEnvFile('.env');assert.match(process.env.DATABASE_URL!,/^sqlserver:\/\/(localhost|127\.0\.0\.1):1434;/);assert(!process.env.WEBSITE_INSTANCE_ID);assert.notEqual(process.env.INDEXNOW_ENABLED,'true');
 const db=createPrismaClient(),stamp='discovery-qa-'+Date.now(),postIds:string[]=[],bookIds:string[]=[],catIds:string[]=[],tagIds:string[]=[];const checks:string[]=[],analyticsRequests:string[]=[];
 const report=(s:string)=>{checks.push(s);console.log('PASS '+s);};
 await db.$queryRaw`SELECT 1 AS [ready]`;
 const originalJobs=await db.indexNowJob.findMany();const actor=await db.user.findFirstOrThrow();const base='http://localhost:31997';let browser:Awaited<ReturnType<typeof chromium.launch>>|undefined;
 const category={name:'ადგილობრივი ტესტი',slug:stamp,description:'მხოლოდ დროებითი ადგილობრივი შემოწმება',position:9999,isActive:true,isPublic:false,noindex:true,seoTitle:null,seoDescription:null};
 const input=(slug:string)=>articleInputSchema.parse({title:'ადგილობრივი შემოწმება',slug,displayHeading:null,cardTitle:null,excerpt:null,cardExcerpt:null,editorialByline:null,category:null,coverImageUrl:null,coverImageAlt:null,coverCrop:'center',seoTitle:null,seoDescription:null,layoutKey:'standard-v1',body:{format:'html',serialized:'<p>Temporary local published text.</p>'}});
 try{
  let cat=await saveCategory(db,undefined,0,category);catIds.push(cat.id);const t1=await createTag(db,stamp+'  alpha'),t2=await createTag(db,stamp+' beta');tagIds.push(t1.id,t2.id);assert.equal((await createTag(db,stamp.toUpperCase()+' ALPHA')).id,t1.id);
  await editTag(db,t2.id,t2.version,t2.name,t1.id);assert.deepEqual(await resolveTagIds(db,[t1.id,t2.id]),[t1.id]);await assert.rejects(()=>editTag(db,t1.id,t1.version,t1.name,t2.id));report('normalized tags merge without duplicate IDs or cycles');
  const first=await changeArticle(db,{intent:'publish',input:{...input(stamp+'-a'),discovery:{primaryCategoryId:cat.id,categoryIds:[cat.id],tagIds:[t2.id]}},actorId:actor.id,expectedVersion:0,expectedLegacyToken:''});postIds.push(first.id);
  let editor=(await loadArticleEditor(db,first.id))!;const date=editor.post.publicModifiedAt!.toISOString();const jobs=await db.indexNowJob.findMany();
  await changeArticle(db,{id:first.id,intent:'publish',input:editor.input,actorId:actor.id,expectedVersion:editor.post.version,expectedLegacyToken:editor.legacyToken});editor=(await loadArticleEditor(db,first.id))!;
  assert.equal(editor.post.publicModifiedAt!.toISOString(),date);assert.deepEqual(await db.indexNowJob.findMany({orderBy:{url:'asc'}}),jobs.sort((a,b)=>a.url.localeCompare(b.url)));report('unchanged article publish preserves public date and outbox generations');
  const publishedRevision=editor.post.publishedRevisionId;
  await changeArticle(db,{id:first.id,intent:'save',input:{...editor.input,title:'Unpublished local draft'},actorId:actor.id,expectedVersion:editor.post.version,expectedLegacyToken:editor.legacyToken});editor=(await loadArticleEditor(db,first.id))!;
  assert.equal(editor.post.publishedRevisionId,publishedRevision);assert.equal((await getPublishedArticle(db,stamp+'-a'))?.revision.title,'ადგილობრივი შემოწმება');assert.equal(editor.post.publicModifiedAt!.toISOString(),date);report('draft edits do not leak into public revisions or dates');
  cat=await saveCategory(db,cat.id,cat.version,{...category,isPublic:true,noindex:true,description:null});assert.equal(cat.description,null);report('public navigation permits optional descriptions while indexing stays excluded');
  cat=await saveCategory(db,cat.id,cat.version,{...category,isPublic:true,noindex:false});cat=await saveCategory(db,cat.id,cat.version,{...category,slug:stamp+'-renamed',isPublic:true,noindex:false});
  assert.equal((await db.articleCategoryAlias.findUnique({where:{slug:stamp}}))?.categoryId,cat.id);await assert.rejects(()=>saveCategory(db,undefined,0,{...category,slug:stamp}));
  // Renaming back points aliases straight at the stable identity; it cannot form a URL chain.
  cat=await saveCategory(db,cat.id,cat.version,{...category,isPublic:true,noindex:false});assert.equal(await db.articleCategoryAlias.findUnique({where:{slug:stamp}}),null);report('category rename/reclaim is stable and rejects alias collisions');
  const second=await changeArticle(db,{intent:'publish',input:{...input(stamp+'-b'),discovery:{tagIds:[t1.id]}},actorId:actor.id,expectedVersion:0,expectedLegacyToken:''});postIds.push(second.id);const catalog=await listPublishedArticles(db);assert.equal(relatedPublishedArticles(stamp+'-a',catalog)[0]?.postId,second.id);report('merged shared tags connect related articles across categories');
  editor=(await loadArticleEditor(db,first.id))!;await changeArticle(db,{id:first.id,intent:'publish',input:{...editor.input,discovery:{...editor.input.discovery,noindex:true}},actorId:actor.id,expectedVersion:editor.post.version,expectedLegacyToken:editor.legacyToken});assert(!isCanonicalContent(articleDescriptor((await getPublishedArticle(db,stamp+'-a'))!)));assert(await db.indexNowJob.findUnique({where:{url:'https://www.learntm.ge/blog/'+stamp+'-a'}}));report('indexability changes preserve old removal URL and exclude sitemap eligibility');
  const bookInput=bookDraftSchema.parse({slug:stamp,title:'ადგილობრივი მკითხველის შემოწმება',author:null,description:'Temporary local verification only'});const book=await changeBook(db,{version:0,intent:'save',input:bookInput});bookIds.push(book.id);
  for(let n=1;n<=8;n++)await changeBookPage(db,{bookId:book.id,version:0,intent:'publish',input:pageDraftSchema.parse({title:'თავი '+n,content:Array.from({length:18},(_,i)=>`<p>CHAPTER_BODY_${n}_ONLY პარაგრაფი ${i+1}. ${'წაკითხვის ადგილობრივი ტექსტი. '.repeat(7)}</p>`).join(''),contentFormat:'html'})});
  let b=(await getBookForEdit(db,book.id))!;await changeBook(db,{id:book.id,version:b.version,intent:'publish',input:bookInput});b=(await getBookForEdit(db,book.id))!;
  (globalThis as unknown as {prisma:typeof db}).prisma=db;const {publicInventory}=await import('../src/server/public-inventory');
  const chapter=await getPublishedChapter(db,stamp,4);assert(chapter);assert.equal(chapter.pages.length,1);assert.equal(chapter.book.pageNumbers.length,8);assert(isCanonicalContent(bookDescriptor(chapter.book,chapter.selected)));
  const bookDate=(await db.book.findUniqueOrThrow({where:{id:book.id}})).publicModifiedAt!.toISOString();await changeBook(db,{id:book.id,version:b.version,intent:'publish',input:{...bookInput,noindex:false,contributions:[]}});assert.equal((await db.book.findUniqueOrThrow({where:{id:book.id}})).publicModifiedAt!.toISOString(),bookDate);report('chapter adapter loads one body; unchanged book publication keeps its date');
  const inventory=await publicInventory();assert(inventory.some(c=>c.path==='/books/'+stamp+'/4'));assert(!inventory.some(c=>c.path==='/blog/'+stamp+'-a'));assert(!inventory.some(c=>c.path==='/blog/category/'+stamp));report('shared sitemap inventory excludes noindex content and empty categories');
  if(process.env.DISCOVERY_QA_STORAGE_ONLY!=='true'){
  const response=await fetch(base+'/books/'+stamp+'/4',{signal:AbortSignal.timeout(180000)});assert.equal(response.status,200);const html=await response.text();assert(html.includes('CHAPTER_BODY_4_ONLY'));assert(!html.includes('CHAPTER_BODY_3_ONLY'));assert(!html.includes('CHAPTER_BODY_5_ONLY'));assert(html.includes('https://www.learntm.ge/books/'+stamp+'/4'));report('direct chapter SSR contains its own body and canonical, not adjacent bodies');
  browser=await chromium.launch({channel:'chrome'});const context=await browser.newContext();context.on('request',r=>{if(/google-analytics|googletagmanager|doubleclick/.test(r.url()))analyticsRequests.push(r.url());});
  await context.route(/google-analytics|googletagmanager|doubleclick/,r=>r.abort());const page=await context.newPage();await mkdir('private/discovery-review',{recursive:true});
  for(const width of[390,820,1440]){await page.setViewportSize({width,height:1000});await page.goto(base+'/discovery-review',{waitUntil:'networkidle',timeout:180000});await page.evaluate(()=>localStorage.removeItem('learntm-analytics-consent'));await page.reload({waitUntil:'networkidle'});await page.getByRole('button',{name:'არ ვეთანხმები',exact:true}).waitFor();assert(await page.getByRole('button',{name:'ვეთანხმები',exact:true}).isVisible());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:`private/discovery-review/consent-category-${width}.png`,fullPage:true});}
  await page.getByRole('button',{name:'ვეთანხმები',exact:true}).click();assert.equal(analyticsRequests.length,0);await page.reload({waitUntil:'networkidle'});assert.equal(await page.getByRole('button',{name:'ვეთანხმები',exact:true}).count(),0);report('mobile/tablet/desktop consent preview; acceptance persists with zero analytics traffic');
  await page.addInitScript(()=>localStorage.setItem('tm:reader-prefs',JSON.stringify({theme:'dark',size:2,width:2,tocOpen:true})));await page.goto(base+'/books/'+stamp+'/4',{waitUntil:'networkidle',timeout:180000});
  const sheet=page.locator('[data-reader-page="4"]');await sheet.waitFor();await sheet.scrollIntoViewIfNeeded();await page.evaluate(()=>window.dispatchEvent(new Event('wheel')));
  await sheet.evaluate(el=>window.scrollTo(0,scrollY+el.getBoundingClientRect().bottom-innerHeight));
  await page.locator('[data-reader-page="5"]:not([data-reader-placeholder])').waitFor({state:'attached',timeout:120000});await page.locator('[data-reader-page="5"]').scrollIntoViewIfNeeded();await page.waitForURL('**/5',{timeout:15000});await page.locator('[data-reader-page="3"]:not([data-reader-placeholder])').waitFor({state:'attached',timeout:120000});await page.locator('[data-reader-page="3"]').scrollIntoViewIfNeeded();await page.waitForURL('**/3',{timeout:15000});report('continuous forward/backward loading updates the visible chapter URL');
  for(const width of[390,820,1440]){await page.setViewportSize({width,height:1000});await page.screenshot({path:`private/discovery-review/reader-${width}.png`,fullPage:false});const color=await page.locator('[data-reader-page="3"]').evaluate(e=>getComputedStyle(e).backgroundColor);assert.equal(color,'rgb(36, 28, 40)');}
  assert.equal(analyticsRequests.length,0);report('reader viewports remain free of analytics; visual captures saved privately');
  await context.close();
  }
  const p=(await getBookPageForEdit(db,book.id,(await db.bookPage.findFirstOrThrow({where:{bookId:book.id,number:4}})).id))!;await changeBookPage(db,{bookId:book.id,pageId:p.id,version:p.version,intent:'unpublish'});assert.equal(await getPublishedChapter(db,stamp,4),null);assert(!(await publicInventory()).some(c=>c.path==='/books/'+stamp+'/4'));assert(await db.indexNowJob.findUnique({where:{url:'https://www.learntm.ge/books/'+stamp+'/4'}}));report('unpublished chapter fails closed and retains removal notification');
  cat=await saveCategory(db,cat.id,cat.version,{...category,isActive:false,isPublic:false,noindex:true});assert.equal(await db.post.count({where:{id:{in:postIds}}}),2);report('category retirement preserves associated articles');
  await writeFile(process.env.DISCOVERY_QA_STORAGE_ONLY==='true'?'private/discovery-review/results-storage.json':'private/discovery-review/results.json',JSON.stringify({at:new Date().toISOString(),checks,analyticsRequests},null,2));
 }finally{
  await browser?.close();
  for(const row of await db.post.findMany({where:{slug:{startsWith:stamp}},select:{id:true}}))if(!postIds.includes(row.id))postIds.push(row.id);
  for(const row of await db.book.findMany({where:{slug:stamp},select:{id:true}}))if(!bookIds.includes(row.id))bookIds.push(row.id);
  for(const row of await db.articleCategory.findMany({where:{slug:{in:[stamp,stamp+'-renamed']}},select:{id:true}}))if(!catIds.includes(row.id))catIds.push(row.id);
  for(const row of await db.editorialTag.findMany({where:{normalized:{startsWith:stamp}},select:{id:true}}))if(!tagIds.includes(row.id))tagIds.push(row.id);
  for(const id of postIds){await db.post.updateMany({where:{id},data:{draftRevisionId:null,draftRevisionPostId:null,publishedRevisionId:null,publishedRevisionPostId:null}});await db.post.deleteMany({where:{id}});}
  for(const id of bookIds){const b=await db.book.findUnique({where:{id}});if(b)await deleteBook(db,id,b.version);}
  await db.articleCategoryAlias.deleteMany({where:{categoryId:{in:catIds}}});await db.articleCategory.deleteMany({where:{id:{in:catIds}}});await db.editorialTag.deleteMany({where:{id:{in:tagIds}}});
  const touched=(await db.indexNowJob.findMany()).filter(j=>j.url.includes(stamp)||j.url.startsWith('https://www.learntm.ge/blog?page=')||['https://www.learntm.ge/','https://www.learntm.ge/blog','https://www.learntm.ge/books'].includes(j.url));
  for(const job of touched){const old=originalJobs.find(j=>j.url===job.url);if(old)await db.indexNowJob.update({where:{url:job.url},data:old});else await db.indexNowJob.delete({where:{url:job.url}});}
  await db.$disconnect();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
