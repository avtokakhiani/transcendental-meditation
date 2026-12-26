import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyticsActivationEnabled, analyticsPolicyPresentation, cloudflareAnalyticsActivationEnabled } from '../src/lib/analytics/activation';
import { cloudflarePublicPage } from '../src/lib/analytics/cloudflare';
import { CLOUDFLARE_CONSENT_VERSION, CONSENT_VERSION, makeConsent, parseConsent } from '../src/lib/analytics/consent';
import { cloudflarePrivacyPolicyMarkdown, inactivePrivacyPolicyMarkdown, privacyPolicyMarkdown } from '../src/content/privacy-policy';

test('Cloudflare has independent activation, publication and activation approval', () => {
  const env = { NODE_ENV: 'production', CLOUDFLARE_ANALYTICS_ENABLED: 'true', CLOUDFLARE_ANALYTICS_ACTIVATION_APPROVED: 'true',
    CLOUDFLARE_ANALYTICS_POLICY_PUBLICATION_DATE: '2026-12-01', ANALYTICS_ENABLED: 'true', ANALYTICS_ACTIVATION_APPROVED: 'true', ANALYTICS_POLICY_PUBLICATION_DATE: '2026-12-01' };
  assert.equal(cloudflareAnalyticsActivationEnabled(env), true);
  assert.equal(analyticsActivationEnabled(env), false);
  assert.deepEqual(analyticsPolicyPresentation(env), { analyticsPolicyPublished: true, analyticsPolicyDate: '1 დეკემბერი, 2026', analyticsProvider: 'cloudflare' });
  for (const date of [undefined, '2026-02-30', '2999-01-01']) {
    assert.equal(cloudflareAnalyticsActivationEnabled({ ...env, CLOUDFLARE_ANALYTICS_POLICY_PUBLICATION_DATE: date }), false);
    assert.equal(analyticsActivationEnabled({ ...env, CLOUDFLARE_ANALYTICS_POLICY_PUBLICATION_DATE: date }), false);
  }
  assert.equal(cloudflareAnalyticsActivationEnabled({ ...env, NODE_ENV: 'development' }), false);
  assert.equal(cloudflareAnalyticsActivationEnabled({ ...env, CLOUDFLARE_ANALYTICS_ACTIVATION_APPROVED: 'false' }), false);
});

test('legacy Cloudflare choices remain isolated from GA4 consent', () => {
  const now = new Date('2026-12-01T12:00:00Z');
  const ga = makeConsent('accepted', now);
  const cloudflare=makeConsent('accepted', now, CLOUDFLARE_CONSENT_VERSION);
  assert.equal(parseConsent(JSON.stringify(ga), now.getTime(), CLOUDFLARE_CONSENT_VERSION), null);
  assert.equal(parseConsent(JSON.stringify(cloudflare), now.getTime(), CONSENT_VERSION), null);
  assert.deepEqual(parseConsent(JSON.stringify(cloudflare), now.getTime(), CLOUDFLARE_CONSENT_VERSION), cloudflare);
  assert.equal(parseConsent(JSON.stringify(cloudflare), cloudflare.expiresAt, CLOUDFLARE_CONSENT_VERSION), null);
});

test('only canonical public page routes and safe pagination are eligible', () => {
  const url = (path: string) => new URL(`https://www.learntm.ge${path}`);
  for (const path of ['/', '/about', '/privacy-policy', '/terms-of-use', '/blog?page=2', '/blog/category/stress', '/blog/article', '/books', '/books/example', '/books/example/15', '/organizaciebitvis#corporate-contact']) {
    assert.equal(cloudflarePublicPage(url(path)), true, path);
  }
  for (const path of ['/admin', '/admin/posts', '/admin/book-preview/a/3', '/.auth/login/aad', '/api/books/example/chapters/1', '/discovery-review', '/_next/static/a.js', '/unknown', '/books/example/0', '/books/example/1?preview=true', '/blog/article?token=private', '/blog?page=0', '/blog?page=1&token=private', '/blog#access_token=private']) {
    assert.equal(cloudflarePublicPage(url(path)), false, path);
  }
  assert.equal(cloudflarePublicPage(new URL('https://learntm.ge/books')), false);
  assert.equal(cloudflarePublicPage(new URL('http://localhost:31997/books')), false);
});

test('Cloudflare disclosures retain the inactive and GA4 policy texts independently', () => {
  const updated = cloudflarePrivacyPolicyMarkdown('1 დეკემბერი, 2026');
  assert.ok(updated.includes('Cloudflare Web Analytics'));
  assert.ok(updated.includes('Google Analytics ამჟამად გამორთულია'));
  assert.ok(updated.includes('**ბოლო განახლება:** 1 დეკემბერი, 2026'));
  assert.ok(updated.includes('### ვებგვერდის ანალიტიკა'));
  assert.ok(updated.includes('თვალთვალისთვის განკუთვნილ cookies-ს'));
  assert.ok(!updated.includes('ვებსაიტის ანალიტიკაზე თანხმობის შეცვლა'));
  assert.ok(!updated.includes('თქვენი თანხმობის შემთხვევაში Cloudflare'));
  assert.ok(!updated.includes('თანხმობის არჩევანი ბრაუზერის ლოკალურ საცავში'));
  assert.ok(!updated.includes('არ იყენებს სარეკლამო თვალთვალის პიქსელებს ან დამოუკიდებელ ანალიტიკურ სისტემებს'));
  assert.ok(!inactivePrivacyPolicyMarkdown.includes('Cloudflare Web Analytics'));
  assert.ok(!privacyPolicyMarkdown.includes('Cloudflare Web Analytics'));
});
