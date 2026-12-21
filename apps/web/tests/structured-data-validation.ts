import {listPublishedBooks,getPublishedChapter,type BookDetail} from '../src/server/services/books';
import {bookDescriptor} from '../src/server/book-metadata';
import {staticDescriptor} from '../src/lib/seo/static-content';
// Manual, public-data-only validator check. No analytics or IndexNow activation.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {createPrismaClient} from '../src/server/sql-client.mjs';
import {listPublishedArticles} from '../src/server/services/published-articles';
import {articleDescriptor} from '../src/server/article-metadata';
import {contentGraph,jsonLdString,siteGraph} from '../src/lib/seo/structured-data';
async function main(){
 process.loadEnvFile('.env');assert.match(process.env.DATABASE_URL!,/^sqlserver:\/\/(localhost|127\.0\.0\.1):1434;/);assert(!process.env.WEBSITE_INSTANCE_ID);
 const db=createPrismaClient();const article=(await listPublishedArticles(db)).find(a=>!a.slug.startsWith('discovery-qa-'));assert(article);
 const descriptors=[articleDescriptor(article)];const booksOnly=process.env.SCHEMA_CONTENT_TYPES==='books';if(booksOnly){const existing=(await listPublishedBooks(db)).find(b=>!b.slug.startsWith('discovery-qa-')) as BookDetail|undefined;const book:BookDetail=existing??{id:'schema-only',slug:'schema-verification-only',title:'Local schema verification fixture (not published)',author:null,description:'Synthetic structural test only; not a published book or edition.',coverImageUrl:null,pageCount:1,pageNumbers:[1],toc:[]};const selected=existing?(await getPublishedChapter(db,book.slug,book.pageNumbers[0]!))?.selected:{number:1,title:'Local chapter schema fixture',content:'<p>Structural test only.</p>',contentFormat:'html' as const,seoTitle:null,seoDescription:null,socialImageUrl:null};assert(selected);descriptors.splice(0,1,bookDescriptor(book),bookDescriptor(book,selected),staticDescriptor('/about')!,staticDescriptor('/blog')!);}
 await db.$disconnect();
 const graph={'@context':'https://schema.org','@graph':[...siteGraph(),...descriptors.flatMap(d=>contentGraph(d)['@graph'])]};const snippet='<!doctype html><html lang="ka"><head><script type="application/ld+json">'+jsonLdString(graph)+'</script></head><body><h1>'+descriptors[0]!.title.replace(/[<>&]/g,'')+'</h1></body></html>';
 await mkdir('private/discovery-review',{recursive:true});await writeFile('private/discovery-review/public-article-validation.html',snippet);
 const browser=await chromium.launch({channel:'chrome'});try{
 const context=await browser.newContext({locale:'en-US'});const schema=await context.newPage();await schema.goto('https://validator.schema.org/',{waitUntil:'domcontentloaded',timeout:45000});
 await schema.getByText('Run new test',{exact:true}).click();await schema.getByText('Code snippet',{exact:true}).click();
 await schema.evaluate(value=>{const field=document.querySelector<HTMLTextAreaElement>('#new-test-textarea')!;field.value=value;const editor=field.nextElementSibling as HTMLElement&{CodeMirror?:{setValue:(v:string)=>void}};editor?.CodeMirror?.setValue(value);field.dispatchEvent(new Event('input',{bubbles:true}));},snippet);
 await schema.evaluate(value=>{for(const element of document.querySelectorAll('.CodeMirror'))(element as HTMLElement&{CodeMirror?:{setValue:(value:string)=>void}}).CodeMirror?.setValue(value);},snippet);
 await schema.locator('#new-test-submit-button').click();await schema.waitForFunction(()=>/\d+\s+errors?/i.test(document.body.innerText),{},{timeout:60000}).catch(()=>{});const schemaText=await schema.locator('body').innerText();await writeFile('private/discovery-review/'+(booksOnly?'schema-validator-books.txt':'schema-validator.txt'),schemaText);assert.match(schemaText,/\b0 ERRORS\s*0 WARNINGS/);console.log('PASS Schema.org validation: zero errors and warnings');if(booksOnly)return;
 const google=await context.newPage();await google.goto('https://search.google.com/test/rich-results?hl=en',{waitUntil:'domcontentloaded',timeout:45000});console.log('GOOGLE INITIAL '+(await google.locator('body').innerText()).slice(0,1000));
 await google.locator('[role=tab]').filter({hasText:/CODE/i}).first().click({timeout:15000});await google.locator('textarea').first().waitFor({state:'attached'});await google.evaluate(value=>{for(const element of document.querySelectorAll('.CodeMirror'))(element as HTMLElement&{CodeMirror?:{setValue:(value:string)=>void}}).CodeMirror?.setValue(value);},snippet);
 const editor=google.locator('.CodeMirror:visible').first();if(await editor.count()){await editor.click();await google.keyboard.press('ControlOrMeta+A');await google.keyboard.insertText(snippet);}else{await google.locator('textarea').first().focus();await google.keyboard.insertText(snippet);}
 await google.keyboard.press('Tab');await google.locator('[role=button]:visible').filter({hasText:/test code/i}).first().click({timeout:15000});
 await google.waitForFunction(()=>/valid item|No items detected|Testing failed|reCAPTCHA/i.test(document.body.innerText),{},{timeout:60000}).catch(()=>{});const googleText=await google.locator('body').innerText();await writeFile('private/discovery-review/google-rich-results.txt',googleText);console.log('Google result saved privately');assert.match(googleText,/\b[1-9][0-9]* valid items? detected/i,'Google Rich Results validation incomplete; inspect the recorded service response');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
