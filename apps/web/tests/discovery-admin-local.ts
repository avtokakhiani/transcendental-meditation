import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {chromium} from 'playwright';
import {createPrismaClient} from '../src/server/sql-client.mjs';
async function main(){
 process.loadEnvFile('.env');assert.match(process.env.DATABASE_URL!,/^sqlserver:\/\/(localhost|127\.0\.0\.1):1434;/);assert(!process.env.WEBSITE_INSTANCE_ID);
 const db=createPrismaClient(),stamp='discovery-admin-'+Date.now();const actor=await db.user.findFirstOrThrow({where:{role:'admin',isActive:true}});const browser=await chromium.launch({channel:'chrome'});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1000}});await context.route('**/*',route=>new URL(route.request().url()).origin==='http://localhost:31997'?route.continue():route.abort());
  const payload=Buffer.from(JSON.stringify({userId:actor.id,expiresAt:Date.now()+3600000})).toString('base64url');await context.addCookies([{name:'tm_session',value:payload+'.'+createHmac('sha256',process.env.AUTH_SECRET!).update(payload).digest('base64url'),url:'http://localhost:31997',httpOnly:true,sameSite:'Lax'}]);
  const page=await context.newPage();const response=await page.goto('http://localhost:31997/admin/taxonomy',{waitUntil:'networkidle',timeout:180000});assert.equal(response?.status(),200);assert(response?.headers()['x-robots-tag']?.includes('noindex'));
  await page.getByText('ახალი კატეგორია',{exact:true}).click();const form=page.locator('form').filter({has:page.locator('input[name="slug"]')}).first();await form.locator('[name="name"]').fill(stamp);await form.locator('[name="slug"]').fill(stamp);await form.getByRole('button',{name:'შენახვა',exact:true}).click();await form.getByRole('status').waitFor({timeout:45000});assert(await db.articleCategory.findUnique({where:{slug:stamp}}));console.log('PASS authenticated category form creates an inactive-for-discovery editorial category');
  await page.goto('http://localhost:31997/admin/posts/new',{waitUntil:'networkidle',timeout:180000});const search=page.getByLabel('შიდა ტეგების ძებნა',{exact:true});await search.fill(stamp);await page.getByRole('button',{name:'ახალი ტეგის დამატება',exact:true}).click();await page.getByRole('checkbox',{name:stamp,exact:true}).waitFor({timeout:45000});assert(await db.editorialTag.findUnique({where:{normalized:stamp}}));console.log('PASS authenticated inline tag creation works without publishing an article');
  const options=await context.request.get('http://localhost:31997/api/admin/editorial');assert.equal(options.status(),200);assert((await options.json()).categories.some((c:{name:string})=>c.name===stamp));assert(options.headers()['cache-control']?.includes('no-store'));
  const anonymous=await browser.newContext();const denied=await anonymous.request.get('http://localhost:31997/api/admin/editorial',{maxRedirects:0});assert([302,303,307,401,403,404].includes(denied.status()));await anonymous.close();console.log('PASS editorial identities require authentication and use no-store responses');
 }finally{await browser.close();await db.articleCategory.deleteMany({where:{slug:stamp}});await db.editorialTag.deleteMany({where:{normalized:stamp}});await db.$disconnect();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
