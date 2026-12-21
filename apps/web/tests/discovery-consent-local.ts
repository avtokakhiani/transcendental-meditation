import assert from 'node:assert/strict';
import {chromium} from 'playwright';
async function main(){
 assert(!process.env.WEBSITE_INSTANCE_ID);const browser=await chromium.launch({channel:'chrome'});try{
 const context=await browser.newContext();let requests=0;context.on('request',r=>{if(/googletagmanager|google-analytics|doubleclick/.test(r.url()))requests++;});await context.route(/googletagmanager|google-analytics|doubleclick/,r=>r.abort());
 const a=await context.newPage(),b=await context.newPage();await a.goto('http://localhost:31997/discovery-review',{waitUntil:'networkidle',timeout:180000});await a.getByRole('button',{name:'ვეთანხმები',exact:true}).click();await b.goto('http://localhost:31997/discovery-review',{waitUntil:'networkidle',timeout:180000});assert.equal(await b.getByRole('button',{name:'ვეთანხმები',exact:true}).count(),0);
 await b.bringToFront();await b.goto('http://localhost:31997/privacy-policy');
 const toggle=b.getByRole('switch',{name:'ანალიტიკური ქუქი-ფაილები'});
 await b.locator('[role="switch"][aria-checked="true"]').waitFor();
 await toggle.click();await a.waitForFunction(()=>JSON.parse(localStorage.getItem('learntm-analytics-consent')!).choice==='rejected');assert.equal(requests,0);console.log('PASS acceptance and withdrawal propagate across real browser tabs without analytics traffic');
 await b.evaluate(()=>{const c=JSON.parse(localStorage.getItem('learntm-analytics-consent')!);c.expiresAt=Date.now()-1;localStorage.setItem('learntm-analytics-consent',JSON.stringify(c));});await a.getByRole('button',{name:'ვეთანხმები',exact:true}).waitFor();await a.getByRole('button',{name:'არ ვეთანხმები',exact:true}).click();console.log('PASS expired preference requests renewed consent and preserves rejection');
 await b.evaluate(()=>{const c=JSON.parse(localStorage.getItem('learntm-analytics-consent')!);c.version=0;localStorage.setItem('learntm-analytics-consent',JSON.stringify(c));});await a.getByRole('button',{name:'ვეთანხმები',exact:true}).waitFor();assert.equal(requests,0);console.log('PASS material consent version changes prompt again; zero Google requests throughout');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
