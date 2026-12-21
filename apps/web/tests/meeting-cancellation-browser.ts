import assert from 'node:assert/strict';
import { mkdir, writeFile, rm, rmdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { renderMeetingEmail } from '../src/server/meeting-delivery';

async function main() {
  assert(!process.env.WEBSITE_INSTANCE_ID, 'Local browser verification only');
  const directory = 'src/app/meeting-cancellation-review';
  const email = renderMeetingEmail({ id: 'synthetic', startsAt: new Date('2026-12-12T15:30:00+04:00'), endsAt: null, format: 'online', location: null, meetUrl: null }, 'ნინო', 'cancellation');
  await mkdir('private/meeting-cancellation', { recursive: true });
  await writeFile('private/meeting-cancellation/email-preview.html', email.html!);
  const browser = await chromium.launch({ channel: 'chrome' });
  let ownsFixture = false;
  try {
    await mkdir(directory); ownsFixture = true;
    await writeFile(`${directory}/page.tsx`, `import {notFound} from 'next/navigation';
import {MeetingEditor} from '@/app/admin/(panel)/meetings/meeting-editor';
export default function Review(){if(process.env.NODE_ENV!=='development')notFound();return <main className="mx-auto max-w-3xl p-6">
<MeetingEditor teachers={[]} meeting={{id:'11111111-1111-4111-8111-111111111111',startsAt:'2026-12-12T15:30',endsAt:'2026-12-12T16:30',registrationClosesAt:'',format:'online',location:null,joiningInstructions:null,status:'cancelled',capacity:null,teacherIds:[]}}/>
<iframe title="Cancellation email preview" className="mt-8 w-full" style={{height:1000,border:0}} srcDoc={${JSON.stringify(email.html)}}/></main>}`, { flag: 'wx' });
    const context = await browser.newContext();
    await context.routeWebSocket('**/*', () => {});
    // This preview must never submit a form or invoke a delivery action.
    await context.route('**/*', route => ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
    const page = await context.newPage();
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      let response = await page.goto('http://localhost:31997/meeting-cancellation-review', { waitUntil: 'networkidle', timeout: 120000 });
      // Next dev discovers the newly created fixture asynchronously.
      for (let attempt = 0; response?.status() === 404 && attempt < 10; attempt++) {
        await page.waitForTimeout(500);
        response = await page.goto('http://localhost:31997/meeting-cancellation-review', { waitUntil: 'networkidle', timeout: 120000 });
      }
      assert.equal(response?.status(), 200);
      await page.locator('details summary').click();
      const instruction = await page.locator('details p').textContent();
      assert(instruction?.includes('ავტომატურად ამატებს გაგზავნის რიგში')); assert(instruction?.includes('გაგზავნა შეიძლება შეფერხდეს')); assert(!instruction?.includes('ცალკე შეატყობინეთ'));
      const frame = page.frameLocator('iframe');
      assert.equal(await frame.locator('a[href="tel:+995511308939"]').count(), 1);
      assert(await frame.locator('a[href="https://www.learntm.ge"]').count());
      assert((await frame.locator('body').textContent())?.includes('12 დეკემბერი, 15:30 საათზე'));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await page.screenshot({ path: `private/meeting-cancellation/preview-${width}.png`, fullPage: true });
    }
    console.log('PASS running local admin cancellation instruction and branded email preview at mobile/desktop widths; all POST requests blocked');
  } finally {
    await browser.close();
    if (ownsFixture) { await rm(`${directory}/page.tsx`, { force: true }); await rmdir(directory); }
  }
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
