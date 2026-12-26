import assert from 'node:assert/strict';
import {chromium} from 'playwright';
async function main(){
 assert(!process.env.WEBSITE_INSTANCE_ID);const browser=await chromium.launch({channel:'chrome'});try{
 const context=await browser.newContext();let requests=0;context.on('request',r=>{if(/googletagmanager|google-analytics|doubleclick|cloudflareinsights|\/cdn-cgi\/rum/.test(r.url()))requests++;});await context.route(/googletagmanager|google-analytics|doubleclick|cloudflareinsights|\/cdn-cgi\/rum/,r=>r.abort());
 const a=await context.newPage(),b=await context.newPage();await a.goto('http://localhost:31997/discovery-review',{waitUntil:'networkidle',timeout:180000});await b.goto('http://localhost:31997/privacy-policy',{waitUntil:'networkidle'});
 for(const page of [a,b]){
  assert.equal(await page.locator('[role="switch"],script[data-cf-beacon]').count(),0);
  assert.equal(await page.evaluate(()=>localStorage.getItem('learntm-analytics-consent')),null);
  for(const name of ['ვეთანხმები','არ ვეთანხმები'])assert.equal(await page.getByRole('button',{name,exact:true}).count(),0);
 }
 assert.equal(requests,0);
 console.log('PASS local preview has no Cloudflare prompt, stored choice or analytics requests');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
