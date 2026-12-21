import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {get} from 'node:http';
const rawRequest=(path:string,host:string)=>new Promise<{status:number;location:string|undefined}>((resolve,reject)=>{const request=get({host:'localhost',port:31997,path,headers:{Host:host}},response=>{response.resume();resolve({status:response.statusCode!,location:response.headers.location});});request.on('error',reject);});
async function main(){
 assert(!process.env.WEBSITE_INSTANCE_ID);const base='http://localhost:31997';
 const redirect=await rawRequest('/blog?page=2&utm_source=local-check','learntm.ge');assert.equal(redirect.status,308);assert.equal(redirect.location,'https://www.learntm.ge/blog?page=2&utm_source=local-check');
 assert.equal((await rawRequest('/api/ready','learntm.ge')).status,200);console.log('PASS actual public canonical redirect and independent readiness exemption');
 const key='fe7950faacb748029a366906f43b221b';assert.equal(await(await fetch(base+'/'+key+'.txt')).text(),key);assert((await(await fetch(base+'/robots.txt')).text()).includes('Disallow: /'));const sitemap=await(await fetch(base+'/sitemap.xml')).text();assert(!sitemap.includes('<loc>'));console.log('PASS exact local IndexNow key and crawl-disabled local robots/sitemap');
 const browser=await chromium.launch({channel:'chrome'});try{const context=await browser.newContext();await context.route(/google-analytics|googletagmanager|doubleclick/,r=>r.abort());const page=await context.newPage();const response=await page.goto(base+'/blog',{waitUntil:'networkidle',timeout:180000});assert.equal(response?.status(),200);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://www.learntm.ge/blog');assert((await page.locator('meta[property="og:description"]').getAttribute('content'))?.includes('სტატიები'));
  await page.locator('a[href="/books"]:visible').first().click({timeout:180000});await page.waitForURL('**/books',{timeout:180000});await page.waitForFunction(()=>Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some(s=>s.textContent?.includes('https://www.learntm.ge/books#webpage')));
  await page.waitForFunction(()=>!Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some(e=>(JSON.parse(e.textContent??'{}')['@graph']??[]).some((n:{url?:string;'@type'?:string})=>n['@type']==='CollectionPage'&&n.url==='https://www.learntm.ge/blog')),{},{timeout:60000});
  const nodes=await page.locator('script[type="application/ld+json"]').evaluateAll(elements=>elements.flatMap(e=>JSON.parse(e.textContent??'{}')['@graph']??[]));assert(nodes.some(n=>n['@type']==='CollectionPage'&&n.url==='https://www.learntm.ge/books'));assert(!nodes.some(n=>n['@type']==='CollectionPage'&&n.url==='https://www.learntm.ge/blog'));console.log('PASS shared metadata and route-owned JSON-LD update on actual client navigation');
  assert.equal(await page.getByRole('button',{name:'კონფიდენციალურობის პარამეტრები',exact:true}).count(),0);
  assert.equal(await page.getByRole('button',{name:'ვეთანხმები',exact:true}).count(),0);
  console.log('PASS no separate settings button or inactive analytics banner');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
