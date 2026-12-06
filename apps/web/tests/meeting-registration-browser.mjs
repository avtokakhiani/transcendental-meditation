/* global document */
import assert from 'node:assert/strict';
import process from 'node:process';
import console from 'node:console';
import { URL } from 'node:url';
import { chromium } from 'playwright';
const base = process.env.MEETING_TEST_URL || 'http://localhost:31997';
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname), 'Local preview only');
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
try {
  const context = await browser.newContext();
  let preventedSubmissions = 0;
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== new URL(base).origin) return route.abort();
    if (!['GET', 'HEAD'].includes(request.method())) { preventedSubmissions++; return route.abort(); }
    if (url.pathname === '/api/meetings') return route.fulfill({ json: { meetings: [{ id: '11111111-1111-4111-8111-111111111111', startsAt: new Date(Date.now() + 86400000).toISOString(), format: 'in_person', location: 'SYNTHETIC PREVIEW ONLY', remaining: 2, availability: 'open' }] } });
    return route.continue();
  });
  const page = await context.newPage();
  assert.equal((await page.goto(base + '/introductory-meeting', { waitUntil: 'domcontentloaded', timeout: 180000 })).status(), 200);
  await page.locator('button[aria-expanded="false"]').filter({ hasText: 'SYNTHETIC PREVIEW ONLY' }).click();
  const meeting = page.locator('form[action="/api/meetings/register"]'); await meeting.waitFor();
  const meetingConsent = meeting.locator('input[name="workspaceTransferConsent"]'); assert.equal(await meetingConsent.isChecked(), false); assert.equal(await meetingConsent.getAttribute('required'), '');
  assert(await page.locator('a[href="tel:+995511308939"]').count());
  assert.equal((await page.goto(base + '/organizaciebitvis', { waitUntil: 'domcontentloaded', timeout: 180000 })).status(), 200);
  const checkbox = page.locator('input[name="workspaceTransferConsent"]'); await checkbox.waitFor();
  assert.equal(await checkbox.isChecked(), false); assert.equal(await checkbox.getAttribute('required'), '');
  assert(await page.locator('a[href="tel:+995511308939"]').count());
  assert.equal(await page.evaluate(() => document.querySelector('input[name="workspaceConsentVersion"]')?.value), 'workspace-transfer-2026-12-06-v1');
  assert.equal(preventedSubmissions, 0);
  console.log(JSON.stringify({ runningLocalPagesUpdated: true, bothFormsAvailable: true, separateConsentRequiredAndUnchecked: true, telephoneAlternativePresent: true, meetingListMockedOnlyInBrowser: true, submittedPersonalData: false }));
} finally { await browser.close(); }
