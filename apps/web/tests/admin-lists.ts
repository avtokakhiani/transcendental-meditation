import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { BlobServiceClient } from '@azure/storage-blob';
import sharp from 'sharp';
import { chromium } from 'playwright';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { sqlConfig } from '../src/server/sql-config.mjs';
import { adminPage, adminSearch } from '../src/lib/admin-pagination';
import { searchMedia, listRecentMedia } from '../src/server/services/media';
import { searchInquiries } from '../src/server/services/admin-inquiries';
import { deliveryKindLabel, deliveryStateLabel } from '../src/lib/delivery-labels';
import { publicMeetingRegistrationEnabled } from '../src/lib/meeting-registration-policy';
import { publicCorporateInquiryEnabled } from '../src/lib/corporate-registration-policy';
import { meetingPrivacyBlocked } from '../src/server/meeting-workspace-policy';

process.loadEnvFile('.env');
const config=sqlConfig(process.env.DATABASE_URL);
assert.ok(['localhost','127.0.0.1'].includes(config.server??''));assert.equal(config.database,'transcendental_meditation');
assert.ok(!process.env.WEBSITE_INSTANCE_ID);
const connection=process.env.AZURE_STORAGE_CONNECTION_STRING??'';
assert.match(connection,/BlobEndpoint=http:\/\/(127\.0\.0\.1|localhost):/);
const container=BlobServiceClient.fromConnectionString(connection).getContainerClient(process.env.AZURE_STORAGE_CONTAINER??'media');
const db=createPrismaClient();
const prefix=`admin-list-qa-${Date.now()}`;
const media=Array.from({length:65},(_,i)=>({id:randomUUID(),blobName:`${prefix}/${i}-asset.png`,originalName:`${prefix}-${i===0?'oldest':i}.png`,contentType:'image/png',byteSize:1,createdAt:new Date(Date.UTC(2020,0,1,0,i))}));
const inquiries=Array.from({length:105},(_,i)=>({id:randomUUID(),deduplicationKey:randomUUID().replaceAll('-',''),organization:`${prefix} organization ${i}`,name:`Contact-${prefix}-${i}`,email:`${prefix}-${i}@example.invalid`,phone:`+995555${String(i).padStart(6,'0')}`,contactMethod:'email',message:'Local search QA only',createdAt:new Date(Date.UTC(2020,0,1,0,i)),lastBusinessContactAt:new Date(),retentionExpiresAt:new Date(Date.now()+86400000),processingRestrictedAt:new Date()}));
const jobId=randomUUID();
const uploadName=`${prefix}-uploaded.png`;
const results:string[]=[];
const pass=(value:string)=>{results.push(value);console.log(`PASS ${value}`);};
async function main(){
  const baseline=JSON.stringify({media:await db.media.findMany({orderBy:{id:'asc'}}),inquiries:await db.corporateInquiry.findMany({orderBy:{id:'asc'}}),deliveries:await db.meetingDelivery.findMany({orderBy:{id:'asc'}})});
  const actor=await db.user.findFirst({where:{role:'admin',isActive:true},select:{id:true}});assert.ok(actor);
  assert.ok(await container.exists(),'Reuse the existing local media container.');
  const png=await sharp({create:{width:4,height:4,channels:4,background:{r:100,g:80,b:120,alpha:1}}}).png().toBuffer();
  const browser=await chromium.launch({channel:'chrome'});
  await mkdir('private/admin-list-review',{recursive:true});
  try{
    for(const item of media){item.byteSize=png.length;await container.getBlockBlobClient(item.blobName).uploadData(png,{blobHTTPHeaders:{blobContentType:'image/png'}});}
    await db.media.createMany({data:media});await db.corporateInquiry.createMany({data:inquiries});
    await db.meetingDelivery.create({data:{id:jobId,scope:'corporate',targetId:inquiries[0]!.id,corporateInquiryId:inquiries[0]!.id,kind:'administrator',state:'cancelled',dueAt:new Date(Date.now()+86400000)}});
    if(!process.argv.includes('--browser-only')&&!process.argv.includes('--presentation-only')){
    const found:string[]=[];
    for(let p=1;p<=3;p++){const result=await searchMedia(db,prefix,String(p));assert.equal(result.total,65);found.push(...result.items.map(item=>item.id));}
    assert.equal(new Set(found).size,65);assert.ok(found.includes(media[0]!.id));
    assert.equal((await searchMedia(db,`${prefix}/0-asset`)).items[0]?.id,media[0]!.id);
    assert.ok((await searchMedia(db,'image/png')).total>=65);
    assert.equal((await searchMedia(db,prefix,'999999')).page,3);
    assert.ok((await listRecentMedia(db)).some(item=>item.id===media[0]!.id));
    assert.equal(adminPage('-9'),1);assert.equal(adminPage('Infinity'),1);assert.equal(adminSearch('x'.repeat(1000)).length,260);
    const inquiryIds:string[]=[];
    for(let p=1;p<=4;p++){const result=await searchInquiries(db,prefix,String(p));assert.equal(result.total,105);inquiryIds.push(...result.items.map(item=>item.id));}
    assert.equal(new Set(inquiryIds).size,105);assert.ok(inquiryIds.includes(inquiries[0]!.id));
    for(const q of [inquiries[0]!.organization,inquiries[0]!.name,inquiries[0]!.email,inquiries[0]!.phone])assert.equal((await searchInquiries(db,q)).items[0]?.id,inquiries[0]!.id);
    assert.equal((await searchInquiries(db,prefix,'999999')).page,4);
    assert.equal((await searchInquiries(db,`${prefix}-missing`)).total,0);
    pass('Service search, stable pagination beyond old limits, metadata, picker completeness and input bounds');
    }
    const context=await browser.newContext({viewport:{width:1440,height:950},permissions:['clipboard-read','clipboard-write']});
    const payload=Buffer.from(JSON.stringify({userId:actor.id,expiresAt:Date.now()+1800000})).toString('base64url');
    await context.addCookies([{name:'tm_session',value:`${payload}.${createHmac('sha256',process.env.AUTH_SECRET!).update(payload).digest('base64url')}`,url:'http://localhost:31997',httpOnly:true,sameSite:'Lax'}]);
    await context.route('**/*',route=>{const request=route.request(),url=new URL(request.url());if(url.origin!=='http://localhost:31997'||!['GET','HEAD'].includes(request.method())&&!['/api/admin/media','/admin/inquiries'].includes(url.pathname))return route.abort();return route.continue();});
    const page=await context.newPage();
    const browserErrors:string[]=[];
    page.on('pageerror',error=>browserErrors.push(error.message));
    const goto=async(path:string)=>{const response=await page.goto(`http://localhost:31997${path}`,{waitUntil:'load',timeout:60000});assert.equal(response?.status(),200);};
    const search=async(q:string,total:number)=>{
      await page.locator('input[type="search"]').fill(q);
      const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/admin/inquiries');
      await page.locator('form:has(input[type="search"]) button[type="submit"]').click();await response;
      await page.waitForFunction(expected=>{const nav=document.querySelector('nav[aria-label="მოთხოვნების გვერდები"]');return nav?.textContent?.includes(`სულ: ${expected} ·`)&&document.querySelector('[aria-busy="false"]');},total);
      assert.equal(new URL(page.url()).search,'');
    };
    if(!process.argv.includes('--presentation-only')){
    await goto(`/admin/media?q=${prefix}&page=3`);await page.locator(`li:has(p[title="${media[0]!.originalName}"])`).waitFor();
    const card=page.locator('li').filter({has:page.locator(`p[title="${media[0]!.originalName}"]`)});
    await card.scrollIntoViewIfNeeded();
    await card.locator('img').evaluate(async(element:HTMLImageElement)=>element.decode());
    assert.equal(await card.locator('img').evaluate((element:HTMLImageElement)=>element.complete&&element.naturalWidth>0),true);
    await card.locator('button').click();assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes(`/api/media/${media[0]!.id}`));
    const previous=page.locator('nav[aria-label="მედიის გვერდები"] a').first();assert.ok((await previous.getAttribute('href'))?.includes(`q=${prefix}`));
    await goto('/admin/media');await page.locator('input[type="file"]').setInputFiles({name:uploadName,mimeType:'image/png',buffer:png});
    await page.locator(`p[title="${uploadName}"]`).waitFor({timeout:45000});
    const uploaded=await db.media.findFirst({where:{originalName:uploadName}});assert.ok(uploaded);
    assert.equal((await context.request.get(`http://localhost:31997/api/media/${uploaded.id}`)).status(),200);
    await goto('/admin/posts/new');
    const picker=page.locator('select').filter({has:page.locator(`option[value="${media[0]!.id}"]`)}).last();await picker.waitFor();
    await picker.selectOption(media[0]!.id);await page.locator(`img[src="/api/media/${media[0]!.id}"]`).waitFor();
    pass('Older media preview/copy and existing editor selection; real local upload remains functional');
    await goto('/admin/inquiries');
    await search(prefix,105);
    for(let p=2;p<=4;p++){
      const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/admin/inquiries');
      await page.locator('nav[aria-label="მოთხოვნების გვერდები"] button').last().click();await response;
      await page.waitForFunction(current=>document.querySelector('nav[aria-label="მოთხოვნების გვერდები"] [role="status"]')?.textContent?.includes(`გვერდი ${current} /`),p);
    }
    await page.locator(`a[href="/admin/inquiries/${inquiries[0]!.id}"]`).waitFor();
    for(const q of [inquiries[0]!.organization,inquiries[0]!.name,inquiries[0]!.email,inquiries[0]!.phone]){await search(q,1);await page.locator(`a[href="/admin/inquiries/${inquiries[0]!.id}"]`).waitFor();}
    const section=page.locator('section').filter({has:page.locator(`a[href="/admin/inquiries/${inquiries[0]!.id}"]`)});
    assert.ok((await section.innerText()).includes(deliveryKindLabel('administrator')));assert.ok((await section.innerText()).includes(deliveryStateLabel('cancelled')));
    await goto(`/admin/inquiries/${inquiries[0]!.id}`);assert.ok(await page.locator('a[href="/admin/privacy"]').count());assert.ok(await page.locator('a[href="/admin/workspace"]').count());
    await goto('/admin/inquiries');await search(`${prefix}-missing`,0);
    pass('Inquiry browser search across four fields, pagination past 100, details/status preservation and no contact data in URLs');
    }
    for(const width of [1440,390]){
      await page.setViewportSize({width,height:950});
      for(const path of [`/admin/media?q=${prefix}&page=3`,'/admin/inquiries','/admin/workspace']){
        await goto(path);await page.locator('h1').waitFor();
        if(path==='/admin/inquiries')await search(inquiries[0]!.email,1);
        if(path.startsWith('/admin/media'))await page.locator('ul img').evaluateAll(elements=>Promise.all(elements.map(async element=>{const image=element as HTMLImageElement;image.loading='eager';await image.decode();})));
        for(const link of await page.locator('nav[aria-label="მართვის მენიუ"] a').all()){
          assert.ok((await link.innerText()).trim());assert.ok(await link.getAttribute('aria-label'));
        }
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
        if(path==='/admin/workspace'){
          const text=await page.locator('main').innerText();
          assert.ok(!text.includes('საჯარო რეგისტრაცია ცალკე წესით კვლავ გამორთულია'));
          assert.ok(text.includes(`საჯარო რეგისტრაცია: ${publicMeetingRegistrationEnabled()&&!meetingPrivacyBlocked()?'ჩართულია':'გამორთულია'}`));
          assert.ok(text.includes(`ორგანიზაციების მოთხოვნების მიღება: ${publicCorporateInquiryEnabled()&&!meetingPrivacyBlocked()?'ჩართულია':'გამორთულია'}`));
        }
        await page.screenshot({path:`private/admin-list-review/${path.startsWith('/admin/media')?'media':path.endsWith('workspace')?'workspace':'inquiries'}-${width}.png`,fullPage:true});
      }
    }
    assert.deepEqual(browserErrors,[]);
    pass('Desktop/mobile navigation names, compact layout, list presentation and configuration-derived Workspace status');
    await context.close();
  }finally{
    await browser.close();
    const uploads=await db.media.findMany({where:{originalName:uploadName}});
    await db.meetingDelivery.deleteMany({where:{id:jobId}});
    await db.corporateInquiry.deleteMany({where:{id:{in:inquiries.map(item=>item.id)}}});
    await db.media.deleteMany({where:{id:{in:[...media.map(item=>item.id),...uploads.map(item=>item.id)]}}});
    for(const blobName of [...media.map(item=>item.blobName),...uploads.map(item=>item.blobName)])await container.getBlockBlobClient(blobName).deleteIfExists();
    assert.equal(JSON.stringify({media:await db.media.findMany({orderBy:{id:'asc'}}),inquiries:await db.corporateInquiry.findMany({orderBy:{id:'asc'}}),deliveries:await db.meetingDelivery.findMany({orderBy:{id:'asc'}})}),baseline);
    await writeFile(`private/admin-list-review/${process.argv.includes('--presentation-only')?'presentation-results':process.argv.includes('--browser-only')?'browser-results':'results'}.json`,JSON.stringify({results,temporaryRecordsAndBlobsRemoved:true,originalRecordsUnchanged:true},null,2));
  }
}
main().finally(()=>db.$disconnect()).catch(error=>{console.error(error);process.exitCode=1;});
