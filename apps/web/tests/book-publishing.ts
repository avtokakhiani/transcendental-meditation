import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { sqlConfig } from '../src/server/sql-config.mjs';
import { bookDraftSchema, pageDraftSchema } from '../src/lib/books/publishing';
import { changeBook, changeBookPage, deleteBook, deleteBookPage, moveBookPage, getBookForEdit, getBookPageForEdit, getPublishedBook, getReaderBook, listPublishedBooks, previewBook, setFeaturedBook, getFeaturedBook, BookConflict } from '../src/server/services/books';
import { bookMetadata } from '../src/server/book-metadata';

process.loadEnvFile('.env');
const settings=sqlConfig(process.env.DATABASE_URL);
assert.ok(['127.0.0.1','localhost'].includes(settings.server ?? ''));
assert.equal(settings.database,'transcendental_meditation');
assert.ok(!process.env.WEBSITE_INSTANCE_ID);
const db=createPrismaClient();
const fixtures:string[]=[];
const checks:string[]=[];
const stamp=Date.now();
const base='http://localhost:31997';
const image='/images/books-hero-water.jpeg';
const report=(name:string)=>{checks.push(name);console.log(`PASS ${name}`);};
const bookInput=(slug:string,title='Publishing QA book')=>bookDraftSchema.parse({slug,title,author:'QA author',description:'QA description',coverImageUrl:image,seoTitle:'Book SEO QA',seoDescription:'Book search description',socialImageUrl:image});
const pageInput=(title='QA chapter',content='<p>Original <strong>formatted</strong> chapter.</p>')=>pageDraftSchema.parse({title,content,contentFormat:'html',seoTitle:`${title} SEO`,seoDescription:'Chapter search description',socialImageUrl:image});
async function book(id:string){const row=await getBookForEdit(db,id);assert.ok(row);return row;}
async function chapter(bookId:string,id:string){const row=await getBookPageForEdit(db,bookId,id);assert.ok(row);return row;}
async function createBook(slug:string){const row=await changeBook(db,{version:0,intent:'save',input:bookInput(slug)});fixtures.push(row.id);return book(row.id);}

async function storageLifecycle(){
  const a=await createBook(`qa-book-${stamp}`),b=await createBook(`qa-other-${stamp}`);
  const first=await changeBookPage(db,{bookId:a.id,version:0,intent:'save',input:pageInput()});
  let p=await chapter(a.id,first.id);
  const initialPageRevision=p.draftRevisionId!;
  assert.equal(await getPublishedBook(db,a.slug),null);
  assert.equal((await previewBook(db,a.id))?.pages.length,1);
  assert.equal(await previewBook(db,a.id,b.draftRevisionId!),null);
  await assert.rejects(changeBook(db,{id:a.id,version:(await book(a.id)).version,intent:'restore',revisionId:b.draftRevisionId!}));
  report('Private drafts and owner-scoped history');
  let current=await book(a.id);
  await changeBook(db,{id:a.id,version:current.version,intent:'publish',input:bookInput(a.slug)});
  assert.equal((await getPublishedBook(db,a.slug))?.pageCount,0);
  await changeBookPage(db,{bookId:a.id,pageId:p.id,version:p.version,intent:'publish',input:pageInput()});
  const firstPublished=(await book(a.id)).publishedAt?.getTime();
  p=await chapter(a.id,p.id);
  await changeBookPage(db,{bookId:a.id,pageId:p.id,version:p.version,intent:'save',input:pageInput('Private replacement','<p>Private replacement text</p><script>alert(1)</script>')});
  assert.match((await getReaderBook(db,a.slug))!.pages[0]!.content,/Original/);
  assert.match((await previewBook(db,a.id))!.pages[0]!.content,/Private replacement/);
  assert.doesNotMatch((await previewBook(db,a.id))!.pages[0]!.content,/<script/);
  p=await chapter(a.id,p.id);
  await changeBookPage(db,{bookId:a.id,pageId:p.id,version:p.version,intent:'restore',revisionId:initialPageRevision});
  assert.match((await chapter(a.id,p.id)).content,/Original/);
  assert.match((await getReaderBook(db,a.slug))!.pages[0]!.content,/Original/);
  report('Chapter publication isolation, sanitization and restoration');
  current=await book(a.id);const initialBookRevision=current.publishedRevisionId!;
  await changeBook(db,{id:a.id,version:current.version,intent:'save',input:bookInput(a.slug,'Private book title')});
  assert.equal((await getPublishedBook(db,a.slug))!.title,'Publishing QA book');
  current=await book(a.id);
  await changeBook(db,{id:a.id,version:current.version,intent:'restore',revisionId:initialBookRevision});
  assert.equal((await book(a.id)).title,'Publishing QA book');
  report('Book draft isolation and restoration');
  current=await book(a.id);
  const competing=await Promise.allSettled([1,2].map(n=>changeBook(db,{id:a.id,version:current.version,intent:'save',input:bookInput(a.slug,`Concurrent ${n}`)})));
  assert.equal(competing.filter(r=>r.status==='fulfilled').length,1);
  assert.ok(competing.some(r=>r.status==='rejected'&&r.reason instanceof BookConflict));
  p=await chapter(a.id,p.id);
  const competingPages=await Promise.allSettled([1,2].map(n=>changeBookPage(db,{bookId:a.id,pageId:p.id,version:p.version,intent:'save',input:pageInput(`Concurrent chapter ${n}`)})));
  assert.equal(competingPages.filter(r=>r.status==='fulfilled').length,1);
  assert.ok(competingPages.some(r=>r.status==='rejected'&&r.reason instanceof BookConflict));
  current=await book(a.id);p=await chapter(a.id,p.id);
  await changeBookPage(db,{bookId:a.id,pageId:p.id,version:p.version,intent:'save',input:pageInput()});
  await assert.rejects(deleteBook(db,a.id,current.version),BookConflict);
  report('Concurrent book and chapter edits reject stale versions');
  const second=await changeBookPage(db,{bookId:a.id,version:0,intent:'publish',input:pageInput('Second chapter')});
  const secondRow=await chapter(a.id,second.id);p=await chapter(a.id,p.id);
  await moveBookPage(db,a.id,second.id,'up',(await book(a.id)).version);
  assert.deepEqual((await getReaderBook(db,a.slug))!.pages.map(p=>p.number),[p.number,secondRow.number]);
  current=await book(a.id);
  await changeBook(db,{id:a.id,version:current.version,intent:'publish',input:bookInput(a.slug)});
  assert.deepEqual((await getReaderBook(db,a.slug))!.pages.map(p=>p.number),[secondRow.number,p.number]);
  assert.equal((await book(a.id)).publishedAt?.getTime(),firstPublished);
  await assert.rejects(moveBookPage(db,a.id,p.id,'up',current.version),BookConflict);
  current=await book(a.id);
  await deleteBookPage(db,a.id,second.id,secondRow.version,current.version);
  const third=await changeBookPage(db,{bookId:a.id,version:0,intent:'save',input:pageInput('Third chapter')});
  assert.ok((await chapter(a.id,third.id)).number>secondRow.number);
  assert.equal((await getReaderBook(db,a.slug))!.pages[0]!.number,p.number);
  report('Order publication, permanent chapter numbers, deletion and no URL reuse');
  current=await book(a.id);const alias=`qa-alias-${stamp}`;
  await changeBook(db,{id:a.id,version:current.version,intent:'alias',alias});
  assert.equal((await getPublishedBook(db,alias))!.slug,a.slug);
  await assert.rejects(changeBook(db,{id:b.id,version:(await book(b.id)).version,intent:'alias',alias:a.slug}));
  await assert.rejects(changeBook(db,{id:a.id,version:(await book(a.id)).version,intent:'save',input:bookInput('changed-canonical')}));
  await assert.rejects(db.book.update({where:{id:a.id},data:{publishedRevisionId:b.draftRevisionId,publishedRevisionBookId:a.id}}));
  assert.equal((await getPublishedBook(db,a.slug))!.title,'Publishing QA book');
  report('Alias namespace, immutable slugs and database revision ownership');
  const reader=(await getReaderBook(db,a.slug))!;
  const metadata=bookMetadata(reader.book,reader.pages[0]);
  assert.equal(metadata.alternates?.canonical,`/books/${a.slug}/${p.number}`);
  assert.equal(metadata.description,'Chapter search description');
  assert.ok(metadata.openGraph&&'images' in metadata.openGraph);
  assert.equal(await setFeaturedBook(db,a.id),true);
  assert.ok(await getFeaturedBook(db));
  current=await book(a.id);await changeBook(db,{id:a.id,version:current.version,intent:'unpublish'});
  assert.equal(await getPublishedBook(db,alias),null);assert.equal(await getFeaturedBook(db),null);
  current=await book(a.id);await changeBook(db,{id:a.id,version:current.version,intent:'publish',input:bookInput(a.slug)});
  p=await chapter(a.id,p.id);await changeBookPage(db,{bookId:a.id,pageId:p.id,version:p.version,intent:'unpublish'});
  assert.equal((await getReaderBook(db,a.slug))!.pages.length,0);
  assert.ok((await chapter(a.id,p.id)).revisions.length>1);
  report('SEO, sharing, featured selection, unpublication and retained history');
}

async function browserLifecycle(){
  const actor=await db.user.findFirst({where:{role:'admin',isActive:true},select:{id:true}});assert.ok(actor);
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const context=await browser.newContext({viewport:{width:1440,height:1000}});
    const payload=Buffer.from(JSON.stringify({userId:actor.id,expiresAt:Date.now()+1800000})).toString('base64url');
    await context.addCookies([{name:'tm_session',value:`${payload}.${createHmac('sha256',process.env.AUTH_SECRET!).update(payload).digest('base64url')}`,url:base,httpOnly:true,sameSite:'Lax'}]);
    await context.route('**/*',route=>{
      const request=route.request(),url=new URL(request.url());
      if(url.origin!==base||!['GET','HEAD'].includes(request.method())&&!url.pathname.startsWith('/admin/books'))return route.abort();
      return route.continue();
    });
    const page=await context.newPage();
    page.on('dialog',dialog=>dialog.accept());
    const goto=async(path:string)=>{const response=await page.goto(base+path,{waitUntil:'load',timeout:60000});assert.equal(response?.status(),200);};
    const submit=async(intent:string)=>{
      const version=Number(await page.locator('form:has(button[name="intent"]) input[name="version"]').inputValue());
      await page.locator(`button[name="intent"][value="${intent}"]`).click();
      await page.waitForFunction(old=>{const input=document.querySelector<HTMLInputElement>('form:has(button[name="intent"]) input[name="version"]');return input&&Number(input.value)!==old;},version,{timeout:45000});
      await page.locator('form:has(button[name="intent"]) [role="status"]').waitFor();assert.equal(await page.locator('form:has(button[name="intent"]) [role="alert"]').count(),0);
    };
    await goto('/admin/books/new');
    await page.locator('[name="title"]').fill('Browser QA book');
    await page.locator('[name="slug"]').fill(`qa-browser-${stamp}`);
    await page.locator('[name="author"]').fill('Browser QA author');
    await page.locator('textarea[name="description"]').fill('Browser QA description');
    await page.locator('[name="seoTitle"]').fill('Browser book SEO');
    await page.locator('[name="seoDescription"]').fill('Browser book SEO description');
    await page.locator('[name="socialImageUrl"]').fill(image);
    await submit('save');
    const row=await db.book.findUnique({where:{slug:`qa-browser-${stamp}`}});assert.ok(row);fixtures.push(row.id);
    await page.waitForURL(new RegExp(`/admin/books/${row.id}`));
    assert.equal((await context.request.get(`${base}/books/${row.slug}`)).status(),404);
    const previewResponse=await context.request.get(`${base}/admin/book-preview/${row.id}`);
    assert.equal(previewResponse.status(),200);assert.match(previewResponse.headers()['cache-control']??'',/no-store/);assert.match(previewResponse.headers()['x-robots-tag']??'',/noindex/);
    const anonymous=await browser.newContext();const denied=await anonymous.request.get(`${base}/admin/book-preview/${row.id}`,{maxRedirects:0});assert.ok([303,307].includes(denied.status()));await anonymous.close();
    await goto(`/admin/books/${row.id}/pages/new`);
    await page.locator('[name="title"]').fill('Browser chapter one');
    await page.locator('.tiptap').fill('Browser chapter original body');
    await page.locator('[name="seoTitle"]').fill('Browser chapter SEO');
    await page.locator('[name="seoDescription"]').fill('Browser chapter SEO description');
    await page.locator('[name="socialImageUrl"]').fill(image);
    await submit('save');
    const p=await db.bookPage.findFirst({where:{bookId:row.id}});assert.ok(p);
    await page.waitForURL(new RegExp(`/pages/${p.id}`));
    await goto(`/admin/book-preview/${row.id}/${p.number}`);await page.locator('[data-reader-page]').waitFor();
    assert.match(await page.locator('[data-reader-page]').innerText(),/Browser chapter original body/);
    await page.evaluate(slug=>localStorage.setItem(`tm:reading:${slug}`,'99'),row.slug);
    await page.reload({waitUntil:'load'});await page.locator('[data-reader-page]').waitFor();
    assert.equal(await page.evaluate(slug=>localStorage.getItem(`tm:reading:${slug}`),row.slug),'99');
    await goto(`/admin/books/${row.id}/pages/${p.id}`);await submit('publish');
    assert.equal((await context.request.get(`${base}/books/${row.slug}/${p.number}`)).status(),404);
    await goto(`/admin/books/${row.id}`);await submit('publish');
    assert.ok((await listPublishedBooks(db)).some(book=>book.id===row.id));
    report('Browser admin creation, authenticated previews, draft privacy and explicit publication');
    await goto(`/admin/books/${row.id}/pages/${p.id}`);await page.locator('.tiptap').fill('Browser private replacement');await submit('save');
    assert.match((await getReaderBook(db,row.slug))!.pages[0]!.content,/original body/);
    assert.match((await previewBook(db,row.id))!.pages[0]!.content,/private replacement/);
    const history=await chapter(row.id,p.id);const first=history.revisions.at(-1)!;
    await page.locator('[name="revisionId"]').selectOption(first.id);await submit('restore');
    assert.match((await chapter(row.id,p.id)).content,/original body/);
    const staleVersion=(await chapter(row.id,p.id)).version-1;
    await page.locator('form:has(button[name="intent"]) input[name="version"]').evaluate((element,value)=>{(element as HTMLInputElement).value=String(value);},staleVersion);
    await page.locator('button[name="intent"][value="save"]').click();await page.locator('form:has(button[name="intent"]) [role="alert"]').waitFor();
    assert.match(await page.locator('.tiptap').innerText(),/original body/);
    await goto(`/admin/books/${row.id}/pages/${p.id}`);
    page.removeAllListeners('dialog');let warned=false;page.once('dialog',async dialog=>{warned=true;await dialog.dismiss();});
    await page.locator('.tiptap').fill('UNSAVED browser text');await page.locator(`a[href="/admin/books/${row.id}"]`).first().click();assert.ok(warned);assert.match(await page.locator('.tiptap').innerText(),/UNSAVED/);
    page.on('dialog',dialog=>dialog.accept());await goto(`/admin/books/${row.id}`);
    report('Browser restoration, visible conflict feedback and unsaved-link warning');
    for(const width of [1440,390]){
      await page.setViewportSize({width,height:1000});
      for(const path of ['/books',`/books/${row.slug}`,`/books/${row.slug}/${p.number}`]){
        await goto(path);await page.locator(path.endsWith(`/${p.number}`)?'[data-reader-page]':'h1').waitFor();
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
        if(path.includes(row.slug)){
          const canonical=await page.locator('link[rel="canonical"]').getAttribute('href');assert.ok(canonical?.endsWith(path));
          assert.ok((await page.locator('meta[property="og:image"]').getAttribute('content'))?.includes(image));
        }
        await page.screenshot({path:`private/book-publishing-review/${path==='/books'?'catalog':path.endsWith(`/${p.number}`)?'reader':'detail'}-${width}.png`,fullPage:true});
      }
    }
    const alias=`qa-browser-alias-${stamp}`;let current=await book(row.id);
    await changeBook(db,{id:row.id,version:current.version,intent:'alias',alias});
    for(const suffix of ['',`/${p.number}`]){const response=await context.request.get(`${base}/books/${alias}${suffix}`,{maxRedirects:0});assert.equal(response.status(),308);assert.equal(response.headers().location,`/books/${row.slug}${suffix}`);}
    const padded=await context.request.get(`${base}/books/${row.slug}/0${p.number}`,{maxRedirects:0});assert.equal(padded.status(),308);
    await goto(`/admin/books/${row.id}/pages/${p.id}`);await submit('unpublish');assert.equal((await context.request.get(`${base}/books/${row.slug}/${p.number}`)).status(),404);
    await submit('publish');
    await goto(`/admin/books/${row.id}`);await submit('unpublish');assert.equal((await context.request.get(`${base}/books/${row.slug}`)).status(),404);await submit('publish');
    current=await book(row.id);assert.equal(current.status,'published');
    report('Desktop/mobile approved presentation, chapter metadata, redirects and browser unpublish/republish');
    await context.close();
  }finally{await browser.close();}
}

async function main(){
  assert.equal(await db.book.count(),0,'Run only against the explicitly cleared local book catalog.');
  const originalSettings=await db.homepageSettings.findUnique({where:{id:1}});
  const unrelated=JSON.stringify({posts:await db.post.findMany({orderBy:{id:'asc'}}),revisions:await db.postRevision.findMany({orderBy:{id:'asc'}}),media:await db.media.findMany({orderBy:{id:'asc'}})});
  await mkdir('private/book-publishing-review',{recursive:true});
  try{
    if(process.argv.includes('--storage-only'))await storageLifecycle();
    else if(process.argv.includes('--reader-only')||process.argv.includes('--warnings-only'))await readerAndWarnings();
    else{if(!process.argv.includes('--browser-only'))await storageLifecycle();await browserLifecycle();}
  }
  catch(error){console.error('Lifecycle failure before fixture cleanup:',error);throw error;}
  finally{
    const browserFixture=await db.book.findUnique({where:{slug:`qa-browser-${stamp}`},select:{id:true}});
    if(browserFixture&&!fixtures.includes(browserFixture.id))fixtures.push(browserFixture.id);
    for(const id of fixtures.reverse()){const row=await db.book.findUnique({where:{id},select:{version:true}});if(row)await deleteBook(db,id,row.version);}
    if(originalSettings)await db.homepageSettings.update({where:{id:1},data:{featuredBookId:originalSettings.featuredBookId}});
    else await db.homepageSettings.deleteMany({where:{id:1}});
    assert.equal(await db.book.count(),0);assert.equal(await db.bookPage.count(),0);assert.equal(await db.bookRevision.count(),0);assert.equal(await db.bookPageRevision.count(),0);assert.equal(await db.bookSlugAlias.count(),0);
    assert.equal(JSON.stringify({posts:await db.post.findMany({orderBy:{id:'asc'}}),revisions:await db.postRevision.findMany({orderBy:{id:'asc'}}),media:await db.media.findMany({orderBy:{id:'asc'}})}),unrelated);
    await writeFile(`private/book-publishing-review/${process.argv.includes('--storage-only')?'storage-results':process.argv.includes('--warnings-only')?'warning-results':process.argv.includes('--reader-only')?'reader-results':process.argv.includes('--browser-only')?'browser-results':'results'}.json`,JSON.stringify({checks,fixturesRemoved:true,unrelatedContentUnchanged:true},null,2));
  }
}

async function readerAndWarnings(){
  const row=await createBook(`qa-reader-${stamp}`);
  const content=Array.from({length:20},(_,i)=>`<p>Reader paragraph ${i+1}. Preserved continuous reading layout and typography.</p>`).join('');
  const one=await changeBookPage(db,{bookId:row.id,version:0,intent:'publish',input:pageInput('First identity',content)});
  const two=await changeBookPage(db,{bookId:row.id,version:0,intent:'publish',input:pageInput('Second identity',content)});
  const three=await changeBookPage(db,{bookId:row.id,version:0,intent:'save',input:pageInput('Private third identity',content)});
  const p1=await chapter(row.id,one.id),p2=await chapter(row.id,two.id),p3=await chapter(row.id,three.id);
  await moveBookPage(db,row.id,p2.id,'up',(await book(row.id)).version);
  await changeBook(db,{id:row.id,version:(await book(row.id)).version,intent:'publish',input:bookInput(row.slug)});
  const actor=await db.user.findFirst({where:{role:'admin',isActive:true},select:{id:true}});assert.ok(actor);
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const ctx=await browser.newContext({viewport:{width:1440,height:950}});
    const payload=Buffer.from(JSON.stringify({userId:actor.id,expiresAt:Date.now()+1800000})).toString('base64url');
    await ctx.addCookies([{name:'tm_session',value:`${payload}.${createHmac('sha256',process.env.AUTH_SECRET!).update(payload).digest('base64url')}`,url:base,httpOnly:true,sameSite:'Lax'}]);
    await ctx.route('**/*',route=>new URL(route.request().url()).origin===base&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
    const page=await ctx.newPage();
    const goto=async(path:string)=>{const response=await page.goto(base+path,{waitUntil:'load',timeout:60000});assert.equal(response?.status(),200);};
    if(!process.argv.includes('--warnings-only')){
    await goto(`/books/${row.slug}/${p1.number}`);await page.locator('[data-reader-page]').first().waitFor();
    await page.waitForFunction(()=>window.scrollY>100);
    assert.deepEqual(await page.locator('[data-reader-page]').evaluateAll(elements=>elements.map(el=>Number((el as HTMLElement).dataset.readerPage))),[p2.number,p1.number]);
    await page.locator('.reader-toc button[aria-current="location"]').filter({hasText:'First identity'}).waitFor();
    await page.keyboard.press('ArrowLeft');
    await page.waitForURL(new RegExp(`/books/${row.slug}/${p2.number}$`));
    await page.locator('.reader-toc button[aria-current="location"]').filter({hasText:'Second identity'}).waitFor();
    await page.evaluate(({slug,number})=>{localStorage.setItem(`tm:reading:${slug}`,String(number));localStorage.setItem('tm:reader-prefs',JSON.stringify({theme:'dark',size:3,width:2,tocOpen:true}));},{slug:row.slug,number:p1.number});
    await goto(`/books/${row.slug}`);
    const resume=page.locator(`a[href="/books/${row.slug}/${p1.number}"]`).first();await resume.waitFor();
    assert.match(await resume.innerText(),/2/);
    assert.ok(await page.locator(`a[href="/books/${row.slug}/${p2.number}"]`).count());
    await goto(`/admin/book-preview/${row.id}/${p3.number}`);await page.locator(`[data-reader-page="${p3.number}"]`).waitFor();
    await page.locator('[data-reader-theme="dark"][data-reader-size="3"]').waitFor();
    assert.equal(await page.evaluate(slug=>localStorage.getItem(`tm:reading:${slug}`),row.slug),String(p1.number));
    report('Reordered reader navigation, stable remembered position and preserved preferences');
    }
    await goto(`/admin/books/${row.id}`);
    await goto(`/admin/books/${row.id}/pages/${p1.id}`);
    for(const width of [1440,390]){
      await page.setViewportSize({width,height:950});await page.locator('.tiptap').waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
      await page.screenshot({path:`private/book-publishing-review/admin-chapter-${width}.png`,fullPage:true});
    }
    await page.locator('.tiptap').fill('UNSAVED back and reload verification');
    await page.waitForFunction(()=>history.state?.bookDraftGuard===true);
    let backWarning=false;
    await Promise.all([page.waitForEvent('dialog',{timeout:5000}).then(async dialog=>{backWarning=true;await dialog.dismiss();}),page.goBack({waitUntil:'domcontentloaded'})]);
    assert.ok(backWarning);assert.ok(page.url().includes(`/pages/${p1.id}`));assert.match(await page.locator('.tiptap').innerText(),/UNSAVED/);
    let reloadWarning=false;
    await Promise.all([page.waitForEvent('dialog',{timeout:5000}).then(async dialog=>{reloadWarning=true;await dialog.dismiss();}),page.reload({waitUntil:'domcontentloaded',timeout:5000}).catch(error=>{assert.match(String(error),/ERR_ABORTED|Timeout/);})]);
    assert.ok(reloadWarning);assert.match(await page.locator('.tiptap').innerText(),/UNSAVED/);
    report('Admin responsive layout and unsaved Back/reload protection');
    page.on('dialog',dialog=>dialog.accept());
    await ctx.close();
  }finally{await browser.close();}
}
main().finally(()=>db.$disconnect()).catch(error=>{console.error(error);process.exitCode=1;});
