import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FormPrivacyNotice } from '../src/components/form-privacy-notice';
import { registrationSubmissionSchema } from '../src/lib/meetings';
import { corporateSubmissionSchema } from '../src/lib/corporate-inquiry';
import { WORKSPACE_CONSENT_VERSION, hasWorkspaceConsent } from '../src/lib/workspace-consent';
import { mergePrivacyEntry } from '../src/server/privacy-journal';
import { hasWorkspaceRequest } from '../src/server/workspace-processing';
import { PRIVACY_POLICY_VERSION } from '../src/lib/privacy-policy-version';

export const acceptedConsent = { workspaceTransferConsent: 'yes' as const, workspaceConsentVersion: WORKSPACE_CONSENT_VERSION };

test('both submission contracts accept service requests without manufacturing explicit consent', () => {
  const registration = { meetingId: '11111111-1111-4111-8111-111111111111', firstName: 'Synthetic', lastName: 'Consent', email: 'test@example.invalid', phone: '+995511111111' };
  const corporate = { name: 'Synthetic', organization: 'Example', email: 'test@example.invalid', phone: '', contactMethod: 'ელფოსტით', message: '', website: '', startedAt: Date.now() };
  for (const [schema, input] of [[registrationSubmissionSchema, registration], [corporateSubmissionSchema, corporate]] as const) {
    assert(schema.safeParse(input).success);
    const submitted = schema.parse({ ...input, ...acceptedConsent, privacyPolicyVersion: 'forged' });
    assert(!('workspaceTransferConsent' in submitted));
    assert(!('workspaceConsentVersion' in submitted));
    assert(!('privacyPolicyVersion' in submitted));
  }
  assert(!hasWorkspaceConsent({}));
  assert(hasWorkspaceConsent({ workspaceConsentAt: new Date(), workspaceConsentVersion: WORKSPACE_CONSENT_VERSION }));
  assert(!hasWorkspaceConsent({ workspaceConsentAt: new Date(), workspaceConsentVersion: WORKSPACE_CONSENT_VERSION, workspaceConsentWithdrawnAt: new Date() }));
});

test('informational notice links only the approved policy wording without a checkbox or telephone alternative', () => {
  // tsx uses classic JSX for this project's preserve setting; Next supplies its own transform.
  Object.assign(globalThis, { React });
  const html = renderToStaticMarkup(createElement(FormPrivacyNotice));
  assert.doesNotMatch(html, /checkbox|<input|tel:|workspaceConsentVersion/);
  assert.equal((html.match(/<a /g) ?? []).length, 1);
  assert.match(html, /href="\/privacy-policy"[^>]*>კონფიდენციალურობის პოლიტიკის<\/a>/);
  assert.equal(html.replace(/<[^>]+>/g, ''), 'თქვენი მონაცემები დამუშავდება კონფიდენციალურობის პოლიტიკის შესაბამისად.');
});

test('delivery eligibility preserves historical consent and withdrawal while accepting actual policy-versioned submissions', () => {
  const submission = { createdAt: new Date(), privacyPolicyVersion: PRIVACY_POLICY_VERSION };
  assert(hasWorkspaceRequest(submission));
  assert(!hasWorkspaceConsent({ ...submission, workspaceConsentAt: null }));
  assert(!hasWorkspaceRequest({ ...submission, createdAt: new Date('invalid') }));
  assert(!hasWorkspaceRequest({ ...submission, privacyPolicyVersion: null }));
  assert(!hasWorkspaceRequest({ ...submission, workspaceConsentWithdrawnAt: new Date() }));
  assert(hasWorkspaceRequest({ workspaceConsentAt: new Date(), workspaceConsentVersion: WORKSPACE_CONSENT_VERSION }));
  assert(!hasWorkspaceRequest({ ...submission, workspaceConsentAt: new Date(), workspaceConsentVersion: 'obsolete' }));
});

test('actual erasure supersedes withdrawal, protects its own restore period and cannot be downgraded', () => {
  const withdrawal = { scope: 'corporate' as const, targetId: '11111111-1111-4111-8111-111111111111', deletedAt: '2026-01-01T00:00:00.000Z', kind: 'withdrawal' as const, externalEmailIds: ['gmail_message_example'] };
  assert.equal(mergePrivacyEntry(withdrawal, withdrawal), withdrawal);
  const erasure = mergePrivacyEntry(withdrawal, { ...withdrawal, kind: undefined, deletedAt: '2026-02-01T00:00:00.000Z', externalEmailIds: ['gmail_receipt'] });
  assert.equal(erasure.kind, undefined); assert.equal(erasure.deletedAt, '2026-02-01T00:00:00.000Z');
  assert.deepEqual(erasure.externalEmailIds, ['gmail_message_example', 'gmail_receipt']);
  assert.equal(mergePrivacyEntry(erasure, withdrawal), erasure);
});
