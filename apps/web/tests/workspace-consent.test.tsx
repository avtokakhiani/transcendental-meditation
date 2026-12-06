import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WorkspaceConsent } from '../src/components/workspace-consent';
import { registrationSubmissionSchema } from '../src/lib/meetings';
import { corporateSubmissionSchema } from '../src/lib/corporate-inquiry';
import { WORKSPACE_CONSENT_VERSION, hasWorkspaceConsent } from '../src/lib/workspace-consent';
import { mergePrivacyEntry } from '../src/server/privacy-journal';

export const acceptedConsent = { workspaceTransferConsent: 'yes' as const, workspaceConsentVersion: WORKSPACE_CONSENT_VERSION };

test('both submission contracts require the specific current electronic choice', () => {
  const registration = { meetingId: '11111111-1111-4111-8111-111111111111', firstName: 'Synthetic', lastName: 'Consent', email: 'test@example.invalid', phone: '+995511111111' };
  const corporate = { name: 'Synthetic', organization: 'Example', email: 'test@example.invalid', phone: '', contactMethod: 'ელფოსტით', message: '', website: '', startedAt: Date.now() };
  for (const [schema, input] of [[registrationSubmissionSchema, registration], [corporateSubmissionSchema, corporate]] as const) {
    assert(schema.safeParse({ ...input, ...acceptedConsent }).success);
    for (const choice of [undefined, false, true, 'no', '', 'on']) assert(!schema.safeParse({ ...input, ...acceptedConsent, workspaceTransferConsent: choice }).success);
    assert(!schema.safeParse({ ...input, ...acceptedConsent, workspaceConsentVersion: 'obsolete' }).success);
  }
  assert(!hasWorkspaceConsent({}));
  assert(hasWorkspaceConsent({ workspaceConsentAt: new Date(), workspaceConsentVersion: WORKSPACE_CONSENT_VERSION }));
  assert(!hasWorkspaceConsent({ workspaceConsentAt: new Date(), workspaceConsentVersion: WORKSPACE_CONSENT_VERSION, workspaceConsentWithdrawnAt: new Date() }));
});

test('consent markup is separate, unchecked, required and has a telephone alternative', () => {
  // tsx uses classic JSX for this project's preserve setting; Next supplies its own transform.
  Object.assign(globalThis, { React });
  const html = renderToStaticMarkup(createElement(WorkspaceConsent, { id: 'synthetic-consent' }));
  assert.match(html, /type="checkbox"/); assert.match(html, /required=""/); assert.doesNotMatch(html, /checked=/);
  assert.match(html, /tel:\+995511308939/); assert.match(html, /workspaceConsentVersion/);
  assert.match(html, /aria-describedby="synthetic-consent-notice"/);
});

test('actual erasure supersedes withdrawal, protects its own restore period and cannot be downgraded', () => {
  const withdrawal = { scope: 'corporate' as const, targetId: '11111111-1111-4111-8111-111111111111', deletedAt: '2026-01-01T00:00:00.000Z', kind: 'withdrawal' as const, externalEmailIds: ['gmail_message_example'] };
  assert.equal(mergePrivacyEntry(withdrawal, withdrawal), withdrawal);
  const erasure = mergePrivacyEntry(withdrawal, { ...withdrawal, kind: undefined, deletedAt: '2026-02-01T00:00:00.000Z', externalEmailIds: ['gmail_receipt'] });
  assert.equal(erasure.kind, undefined); assert.equal(erasure.deletedAt, '2026-02-01T00:00:00.000Z');
  assert.deepEqual(erasure.externalEmailIds, ['gmail_message_example', 'gmail_receipt']);
  assert.equal(mergePrivacyEntry(erasure, withdrawal), erasure);
});
