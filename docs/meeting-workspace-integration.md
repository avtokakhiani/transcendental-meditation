# Meeting Workspace integration — local implementation

Status: implemented locally, not deployed or enabled. Public registration remains
disabled in `meeting-registration-policy.ts`; environment changes cannot open it.
Corporate inquiries now use the same durable queue and Gmail transport with an
independent disabled public gate (`corporate-registration-policy.ts`) and
`CORPORATE_DELIVERY_ENABLED=false`. The general contact remains info@learntm.ge.

## Delivery and Calendar behavior

- Sender and organizer: **avtokakhiani@tmgeorgia.ge**. Scheduling and displayed
  dates use **Asia/Tbilisi**; SQL instants remain UTC. Meetings now require an
  explicit end time. Editing defaults to start plus 60 minutes and permits a
  manual adjustment. Calendar links use the saved start/end, never an invented end.
- Each scheduled meeting has one deterministic organizer event. Online meetings
  request one shared Meet conference, with a stable conference request ID. A lost
  response is reconciled by reading that same event ID. No participant attendee
  list, automatic invitations, or provider reminders are created. The separate
  confirmation email provides an opt-in personal Google Calendar add link.
- In-person events and messages contain the physical address and Maps link;
  they do not request a Meet conference. Existing public layout is preserved.
- Registration and its unique confirmation/reminder jobs commit together.
  The worker normally checks every minute. A reminder is due at start minus
  24 hours; registrations at/after that cutoff receive confirmation only.
  Reminders more than five minutes late, cancelled/past meetings, restricted or
  expired registrations are suppressed. A reminder requires a sent confirmation
  and must still refer to tomorrow in the Tbilisi calendar (including midnight).
- SQL claims serialize competing workers. Certain authorization/rate rejections
  have bounded retries. An ambiguous send, interrupted send intent, or commit
  failure is quarantined as `uncertain`, never automatically resent. Gmail's send
  API has no documented idempotency key; Message-ID alone does not establish
  exactly-once delivery. The administrator must check Sent using the queue's
  `rfc822msgid` reference before recording the outcome or explicitly retrying.
- Registered meeting details cannot be silently rescheduled/reformatted. Cancel
  and create a new meeting when participant reconciliation is necessary.
- Jobs contain IDs/statuses, not copied contact details or rendered messages.
  Erasure removes dependent jobs and preserves Gmail receipts/uncertain-send
  references in the existing independent deletion ledger. Gmail mailbox deletion
  remains an operator action; no mailbox read/delete API permission is requested.

## Editable wording and activation gates

`apps/web/src/lib/meeting-messages.ts` separately holds the four meeting emails,
corporate confirmation/owner notification, and approved website success messages.
The owner supplied their final Georgian wording on 5 December. Wording is now
approved; the owner subsequently approved the refined visual presentation and
controlled live testing (results below).
Worker and both delivery flags remain false, and both public gates remain false.
Delivery logic is independent. Earlier qualification used mocked providers;
the separately authorized live test used synthetic records and the owner as sole recipient.

Email variables include `{{firstName}}`, `{{date}}`, `{{time}}`, `{{dateTime}}`,
`{{duration}}`, `{{meetUrl}}`, `{{address}}`, `{{mapsUrl}}`, `{{calendarUrl}}`; corporate templates
also use the existing submitted fields and protected `{{adminUrl}}`.
Required meeting details are checked at render
time; invalid templates block delivery. Complete wording/approval, applicable
privacy attestations, worker/delivery configuration and a separately reviewed
public-registration change are all required before collecting registrations.

## Google authorization and custody

Only these permissions are requested:

| Permission | Purpose |
| --- | --- |
| `openid`, `email` | Verify the exact managed Workspace account |
| `https://www.googleapis.com/auth/calendar.events.owned` | Read/reconcile/create events on its own primary calendar |
| `https://www.googleapis.com/auth/gmail.send` | Send meeting emails and the two corporate email types |

No Gmail reading/deletion, full Calendar, directory, domain-wide delegation or
Meet API permission is needed. Existing owned-events read-only consent can
coexist, but broader scopes are rejected. Workspace may require approval for this
client/account. The owner confirmed Gmail API and send scope enabled in the
existing `learntm-calendar-test-515611` project on 5 December; actual consent is a
separate check. The owner subsequently completed that consent successfully, with
no Google policy error. On **5 December 2026 at 17:21 Asia/Tbilisi**, a fresh local
client loaded the encrypted grant, refreshed access, verified the exact account
and scopes, and completed a read-only primary-calendar request restricted to the
resource kind. No email or event was created. Safe evidence:
`google-offline-live.json` in the protected evidence directory. Actual Gmail
sending was subsequently verified by the separately approved controlled test below.

Local consent starts at `/admin/workspace`, uses the existing localhost callback,
offline access, one-use admin-session/cookie-bound state, S256 PKCE and nonce.
The signed identity, exact account and granted scopes are checked before custody.
The encrypted token file is explicitly configured outside the repository in the
owner-private evidence directory, authenticated-encrypted with a purpose-derived
key from the existing local AUTH_SECRET. Existing callback log suppression is
reused. No raw token, code or credential is displayed or logged.

Runtime refresh verifies the account/scopes, reuses an unexpired access token and
automatically renews it. Revoked or unavailable authorization fails closed.
Production reads an operator-provisioned Key Vault refresh-token reference; it
has no public consent endpoint and needs no Key Vault write privileges. A rotated
production refresh grant requires operator provisioning; it is not silently lost.

Before production, confirm that the Google consent app's audience/publishing
status supports durable unattended use. An **External/Testing** grant for these
scopes generally expires after seven days. Local test consent does not qualify
production publishing/verification or Workspace policy. Use an eligible approved
client/grant; do not create another project or client without demonstrated need
and approval. The earlier connectivity document describes its historical test
design; this implementation uses local operator consent plus secret provisioning,
not an application-hosted production OAuth callback.

## Existing Linux App Service and proposed configuration

Read-only resource evidence: managed `NODE|24-lts`, Always On true. Microsoft
documents Linux code/Node scheduled WebJobs, including the platform container.
Its required `WEBSITE_SKIP_RUNNING_KUDUAGENT=false` setting is currently absent.
SCM job enumeration returned 403 from the current source; ingress was not changed.
**Live job execution has not been verified and must not be relied on yet.**

The allowlisted release files are `App_Data/jobs/triggered/meeting-delivery/`
`run.sh`, `run.mjs`, `settings.job`. Schedule: every minute, singleton. The launcher
calls only a loopback endpoint using a short-lived purpose-bound HMAC. Disabled
worker exits without a request. Linux launcher executable mode is preserved in
the assembled directory and Azure ZIP. No additional hosting resource is required.

Later approved deployment configuration, not applied here:

| Setting | Proposed value/source |
| --- | --- |
| `GOOGLE_WORKSPACE_CLIENT_ID` | The approved client ID |
| `GOOGLE_WORKSPACE_CLIENT_SECRET` | Existing production vault Key Vault reference |
| `GOOGLE_WORKSPACE_REFRESH_TOKEN` | Separate secret reference in `kv-learntm-prod` |
| `WEBSITE_SKIP_RUNNING_KUDUAGENT` | `false`; preserve Always On |
| `MEETING_WORKER_ENABLED` | `true` only during approved execution qualification |
| `MEETING_DELIVERY_ENABLED` | Keep `false` until visual/live/privacy approval |
| `CORPORATE_DELIVERY_ENABLED` | Independent flag; keep `false` until equivalent approval |
| `GOOGLE_WORKSPACE_ENABLED` | Local operator consent only; not needed in production |

Migration credentials remain exclusively in `kv-learntm-ops`; Google runtime
secrets belong in `kv-learntm-prod`. No application secret-write grant is needed.
Do not expose raw OAuth responses in deployment commands/logs. Reuse the existing
operator in-memory Key Vault provisioning procedure after explicit authorization.

Apply the new additive migration through the existing operator migration workflow,
then grant only the new object's runtime DML permissions:

```sql
GRANT SELECT, INSERT, UPDATE, DELETE
ON OBJECT::[dbo].[meeting_deliveries] TO [learntm_runtime_role];
```

Existing meeting/registration object grants cover their added columns. Preserve
the runtime principal's migration-history denial and all existing role boundaries.
Do not grant schema-wide DML, DDL, secret writes or administration. No production
migration or grant was executed in this task.

Before enabling registration: owner-approved wording; durable Google consent;
operator-provisioned Key Vault references; production migration/object grant;
actual scheduled-job/loopback proof under existing restrictions; controlled real
confirmation/reminder acceptance after template approval; appropriate processor,
mailbox retention/deletion and queue-failure operational readiness. Reuse existing
monitoring; job failures currently return a nonzero exit and appear in the private
queue. Automatic notification/worker-heartbeat monitoring has not been qualified.

## Local qualification and recovery

Protected evidence: `%LOCALAPPDATA%/learnTM/prelaunch/meeting-workspace-20261205/`.
`sql-copy.json`, `copy-schema.json`, `local-schema.json` and
`final-preservation.json` record recovery integrity, empty schema diffs, unchanged
original rows/seven historical migrations and removal of temporary SQL databases.
The fresh native SQL COPY_ONLY/CHECKSUM backup was restore-verified, encrypted,
read back/decrypted and copied into an isolated SQL database before qualification.
Only that new backup's temporary plaintext was removed.

Encrypted backup SHA-256:
`ce635b2c5e03fac19780f54bbda6ac27687b89027f958417efc8b275a62f6eda`.
Local settings have a separate protected encrypted pre-change copy.

The new local migration is `20261205000000_meeting_workspace`; original seven
migration files and history entries are unchanged. A default-literal discrepancy
in the draft was corrected and verified on a restored disposable copy before
local application. No existing row was changed and no seed was run. Existing
media, privacy state, persistent containers/volumes and old recovery artifacts
were preserved. Generated Prisma files remain ignored.

Passed affected checks: TypeScript, targeted lint; eight focused policy/privacy/
disabled-endpoint tests; offline OAuth/refresh and WebJob-launcher tests;
additional in-person Calendar/cancellation test; SQL registration capacity and
durable-delivery/concurrency/retry/reminder tests; privacy erasure/recovery SQL;
isolated Azurite ledger receipts/integrity; sixteen release-packaging/security
tests; actual local admin pages/consent redirect and disabled public/worker APIs.
Provider calls in automated tests were synthetic; no real Google event or email
was created. Live Google account consent/read-only refresh subsequently passed
and is recorded separately in `google-offline-live.json`; it does not establish
production consent publishing status or successful Gmail delivery. No production
release build or deployment is claimed.

Local rollback: stop only the host development process, restore reviewed source
to baseline `fa2c135` and regenerate its Prisma client; the additive SQL columns
and empty job table may remain while disabled. Do not edit historical migrations
or drop original data. An exact database rollback requires controlled use of the
protected backup and reconciliation of any intervening local writes. Do not
blindly restore over current data. Restore the encrypted local settings snapshot
only if needed, without printing credentials. Restart the host development server
with the existing local-port override; preserve SQL/Azurite volumes. Production
rollback is unnecessary because production was not modified.

Sources: [Microsoft Linux WebJobs prerequisites](https://learn.microsoft.com/en-us/azure/app-service/quickstart-webjobs),
[Calendar insertion/conference creation](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert),
[Gmail scopes](https://developers.google.com/workspace/gmail/api/auth/scopes),
[Gmail send API](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages/send),
[offline OAuth](https://developers.google.com/identity/protocols/oauth2/web-server),
[refresh-token expiration](https://developers.google.com/identity/protocols/oauth2).

## Consolidated completion and owner review — 5 December 2026

The approved request is implemented locally. Corporate inquiries and both unique
delivery jobs now commit atomically in the same SQL queue as meeting mail.
`scope/targetId/kind` uniqueness and target/FK checks separate registrations from
corporate inquiries. Existing content-HMAC deduplication covers a rolling
ten-minute window, including retries across bucket boundaries. Certain SQL
deadlock victims retry the transaction safely;
ambiguous Gmail sends still require operator reconciliation, never a blind retry.
Corporate confirmation and owner notification have independent receipts. Only
necessary submitted fields enter the owner notification; empty optional phone/
message sections are omitted, and its link opens the protected inquiry page.
Confirmation replies go to avtokakhiani@tmgeorgia.ge; notification Reply-To points
to the submitter for manual correspondence. No mailbox-read scope was added.

All five external emails share conservative table/inline-style HTML and plain-text
alternatives, with no logo and a compact greeting-first top spacing. Meeting duration
reflects the configured start/end times (default `1 საათი`). Both online emails use
an email-compatible 20px table spacer before the join button.
No external image requests/tracking or promotional content. Submitted text is
escaped, URLs constrained, headers validated and UTF-8 encoded-word lines folded.
Essential information remains readable when images are blocked. Native Gmail/
Outlook acceptance remains part of the owner-approved controlled live test.

Meeting editing starts before the end field, uses explicit 24-hour clocks
(including digit-only mobile entry), defaults to 60 minutes and preserves manual
adjustment. New administrative screens/statuses/instructions are Georgian.
Corporate inquiries can be read at `/admin/inquiries` and `/admin/inquiries/[id]`,
with the existing privacy management for correction, restrictions, retention and
erasure. Provider readiness no longer depends on obsolete Resend configuration;
the unrelated legacy helper/configuration was retained. A corporate-only worker
does not prepare Calendar events or deliver meeting jobs.

**Temporary owner review:** `http://localhost:31997/admin/integration-review`.
The email selector shows all six messages; a mobile toggle and text alternatives
are available. Anchors `#online-success`, `#in-person-success`, `#empty`,
`#corporate` show the website states/form. The corporate preview consumes submit
locally without a request, SQL write or email. Synthetic fixtures exist only in
this temporary development/admin route, not in the database. It returns 404
outside development, and release preparation rejects its directory. Remove
`src/app/admin/(panel)/integration-review` after owner review **before** any CI
release preparation/deployment; no permanent preview system was introduced.

Protected new evidence: `%LOCALAPPDATA%/learnTM/prelaunch/meeting-corporate-20261205/`.
Fresh encrypted/restore-verified backup SHA-256:
`2aa95e793b58a2daed43c7a267fbfa5161e7b71a5621f105d85090857068828d`.
The second additive migration `20261205010000_corporate_workspace` passed on a
restored isolated copy, then locally with an empty schema diff. The captured 53
pre-existing rows and eight migration-history records remain unchanged; there
are now nine local migrations. All seven original SQL migration files are
unchanged. No production SQL migration or grant was executed.

Passed affected qualification: six email/security/activation/time tests; ten
wording, corporate receipt, privacy and existing queue-policy tests; SQL corporate
atomicity/concurrent dedup/independent delivery/retry/quarantine/restriction/
erasure/replay/constraint/rollback; affected meeting queue SQL and privacy SQL;
temporary-preview release exclusion; desktop/mobile email previews, success
states/mock form, Georgian administration, adjustable end times, actual empty
modal, blocked-image readability and disabled public/worker APIs. Browser harness
selector errors (button wording/hidden desktop link on mobile) were corrected;
completed successful phases were reused. Safe evidence is in `browser-review.json`
and `last-ui.json` plus the focused logs. The current `test:f08` entry point now
runs `test:corporate-workspace`; the old provider-specific harness/evidence is
retained as historical, rather than rerunning obsolete Resend qualification.
TypeScript, targeted lint and diff checking are recorded
with the final review. Original records, media/privacy state, protected OAuth
grant, persistent services/volumes and recovery artifacts are preserved.

No real email/event, repeated authorization, activated worker, production change,
dependency upgrade, deployment, commit or push. Remaining requirements: approve
visual previews and controlled recipients/event test; then qualify real sending,
Meet and scheduled execution. Before production, settle eligible durable Google
consent/audience status, provision existing-vault references, apply the reviewed
migrations/new-object DML grant and complete feature-specific privacy/mailbox/
failure-monitoring readiness. Keep both public activation gates independent and
disabled until explicit activation approval. The already public informational site
is unaffected.

### Controlled live integration — 5 December 2026, 22:20–22:21 Tbilisi

Owner approved the refined previews and real sends/events restricted to the existing
Workspace account. The existing service, Calendar reconciliation, SQL queue and
`deliverMeetingJob` paths were invoked directly for synthetic allowlisted IDs;
public HTTP submissions and unrestricted worker execution remained disabled.
No implementation or approved template changes were needed.

- Six real Gmail send calls accepted; all six durable jobs `sent`, one attempt each:
  online confirmation/reminder, in-person confirmation/reminder, corporate
  confirmation/administrator notification. Sender, organizer and sole recipient:
  `avtokakhiani@tmgeorgia.ge`. No mailbox-read/delete permission was added.
- Two private organizer events created, with no attendee invitations or Google
  reminders: 6 December, online **22:55–23:55**, in-person **23:05–00:05 next day**,
  all Asia/Tbilisi. In-person synthetic address:
  `სატესტო მისამართი — თბილისი, თავისუფლების მოედანი 1`.
  Only the online event has a Meet conference. Provider event identity, organizer,
  timezone, start/end and conference/address were read back successfully.
- Duplicate registration/inquiry calls reused the same records. Reprocessing
  sent jobs caused no new Gmail calls; re-preparing each meeting retained its
  deterministic event ID and shared Meet link, with only two event-create calls total.
- Actual reminders used the existing injected `now` qualification seam at each
  persisted `startsAt - 24h` due time (22:55 and 23:05 on 5 December). Registration
  was captured before that cutoff and confirmation sent first. Only the synthetic
  jobs have simulated attempted/sent timestamps; host clock, production rules,
  cutoff, grace period and Tbilisi tomorrow check were unchanged.
- Calendar add links, matching saved details/duration, sole-recipient MIME headers,
  Georgian approved output and durable Gmail receipts were checked. API acceptance
  does not independently establish inbox placement or native Gmail appearance.
- Existing records in the four affected local tables matched their before-run
  counts and SHA-256 fingerprints after excluding these fixtures. Template hash
  unchanged; original media/privacy state, backups and production untouched.

Protected evidence: `%LOCALAPPDATA%/learnTM/prelaunch/meeting-corporate-20261205/`
`controlled-live-manifest.json`, `controlled-live.log`, and `controlled-live.mts`.
The manifest records every provider intent/result, fixture/event/job ID, receipts,
controlled clocks, original-row fingerprints and template hash. It blocks a blind
rerun; uncertain sends must never be automatically repeated.

**Pending owner acceptance:** check all six Gmail messages (expand grouped
confirmation threads), native Georgian rendering, sender, links and both Calendar
events. Open add-to-Calendar links without saving extra copies. After acceptance,
use existing event cancellation and private-record erasure mechanisms for the
recorded fixture IDs; retain minimal recovery/delivery evidence. No cleanup has
run yet, so the owner can inspect the actual events and corresponding local data.
Both public gates, all three worker/delivery flags and production remain unchanged.
No Azure change, commit, push or deployment.

The administrator email intentionally retains its approved production-domain
management link. Its synthetic inquiry exists only locally, so production cannot
resolve that test record; native link appearance/target can be checked, while the
corresponding inquiry is available in the existing local administrator interface.

### Gmail desktop/mobile refinements — 5 December 2026

Owner review requested presentation-only refinements: shared 20px table spacers
before both in-person Maps links and the administrator's optional additional-info
heading; human-readable meeting dates omit the year; all five recipient signatures
have two groups separated by a 12px table spacer (blank line in plain text).
Dynamic duration, no-logo presentation, typography/link styles and other wording
are retained. Stored instants, scheduling, Calendar timestamps and add links are
unchanged. Local previews remain at `/admin/integration-review`.

Owner confirmed both test Calendar meetings show the correct scheduled times
following a Google Calendar display preference change from UTC to Tbilisi. This
was not an integration defect; no Calendar scheduling changes or retests were made.
Only affected template-output and desktop/mobile rendering checks were run; no
additional sends, events, public activation, deployment, commit or push.

### Accepted live-test cleanup and production authorization preparation — 5 December 2026

Owner approved all final templates (year-free displayed dates), visual refinements
and live integration results. Removed exactly the two recorded organizer events,
two local synthetic meetings, two registrations, one corporate inquiry and six
queue rows from run `91da706e-8e5c-4f5d-a0d0-aba5fbb7f052`. Calendar deletion checked
stable event IDs, private learntmMeeting markers, organizer, saved start times and
ETags; used `sendUpdates=none`. No email was sent or deleted. The normal private
record-erasure service retained the three minimal ledger/audit/receipt records.
Pre-existing affected-table counts/fingerprints and original ledger-file hashes
are unchanged. Approved template hash was checked unchanged during cleanup.

The normal cancellation attempt first failed without mutation: historical
`introductory_meetings_status_check` accepts only `draft`, `open`, `closed`, while
the application cancellation branch writes `cancelled`. Cleanup therefore used
exact marked-event DELETE requests, closed only the fixtures and erased them.
**Before enabling the feature:** qualify a targeted cancellation-status constraint
correction through a new additive migration; do not edit historical migrations or
apply production DDL as part of authorization preparation. No schema change here.

The temporary `src/app/admin/(panel)/integration-review` directory is removed.
Its two source files are archived in the protected evidence folder under
`approved-preview-source`; existing screenshots/output evidence and the release
exclusion guard are retained. No approved messages or administrative pages changed.
Cleanup evidence: `controlled-live-cleanup.json` (initial constraint failure),
`controlled-live-cleanup-complete.json/.log/.mts` (completed cleanup), under
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-corporate-20261205/`.

#### Reuse the existing Google project/client

Existing project: **learntm-calendar-test-515611**. The display name containing
"test" does not determine OAuth publishing status. Existing grant scopes remain:

- `openid`
- `email`
- `https://www.googleapis.com/auth/calendar.events.owned`
- `https://www.googleapis.com/auth/gmail.send`

Only **avtokakhiani@tmgeorgia.ge** authorizes Google; public participants/inquiry
contacts are recipients, not Google OAuth users. Keep the existing owner-account
and Workspace identity checks. No new project, client, service account, delegation,
API, scope, Calendar service or Azure resource is required on current evidence.
The current narrow Google grant cannot inspect Cloud project parent/audience.
No authenticated Cloud-management tool/session was available, so their current
values remain unverified; owner confirmation has been requested.

**Exact next owner check (no changes yet):** select the existing project in Google
Cloud Console; report IAM & Admin → Settings → Organization (same tmgeorgia.ge
Workspace organization or No organization), then Google Auth Platform → Audience
→ User type / Publishing status. Do not provide secrets or tokens.

**Choose the smallest applicable existing-project route after that check:**

1. If already Internal under the same Workspace organization, retain it. If the
   project belongs to that organization but is External, use Google Auth Platform
   → Audience → change user type to Internal, then save. Google OAuth verification
   is not required for this internal use. Do not move projects, alter organization
   IAM or change Workspace-wide trust settings merely to obtain Internal mode.
2. If No organization / Internal is unavailable, keep External and use Audience
   → Publishing status → Publish app → confirm In production. Reuse this project
   and client as the production integration; do not keep it as External/Testing.
   The owner-only OAuth audience falls within Google's limited-audience verification
   exception (fewer than 100 authorizing users). Unverified-app warnings/user caps
   may remain; no user-facing Google authorization is being offered. If Google
   requires a review or Workspace blocks authorization, report the exact blocker
   rather than create clients/projects, broaden scopes or bypass policy.
3. Do not choose Personal mode: Google says existing External/Internal apps cannot
   be converted to Personal; its onboarding would create a new project/client.
   Workspace Trusted status is another documented Testing-limit override, but
   broad trust is unnecessary for the above routes. Do not enable it or trust all
   internal apps as a workaround without a demonstrated need and specific review.
4. Retain the existing client and exact local operator callback
   `http://localhost:31997/api/admin/calendar-test/callback`. Azure performs refresh
   only, so no new production browser callback is required. Keep Gmail/Calendar
   APIs and approved scopes unchanged. If an organization administrator must allow
   this client, use its existing OAuth client ID and restrict any policy to the
   organizer's existing applicable user/OU/group and necessary services; no global
   service unblocking or domain-wide delegation.
5. After the audience/status is confirmed suitable, obtain a **fresh offline grant**
   for the same organizer through the existing protected local authorization flow.
   Do not assume a previously Testing-issued token loses its expiry retroactively.
   Preserve the current encrypted grant before controlled renewal; no token should
   enter chat, repository files, command arguments or unprotected logs. The existing
   Workspace page hides its authorization form while a grant is stored: prepare
   renewal through the existing authenticated start endpoint in a controlled owner
   browser session, rather than telling the owner to click a nonexistent button
   or discard the current grant. Renewal is pending, not performed in this task.
   This is production provisioning authorization, not a repeat of the OAuth tests;
   it creates no event and sends no email.

#### Prepared Azure configuration (not applied)

Use the same existing OAuth client ID for `GOOGLE_WORKSPACE_CLIENT_ID` and existing
`kv-learntm-prod` for separate client-secret and new production refresh-token secrets.
Proposed secret names: `google-workspace-client-secret`,
`google-workspace-refresh-token`. App Service Key Vault reference values:

```
GOOGLE_WORKSPACE_CLIENT_SECRET=@Microsoft.KeyVault(VaultName=kv-learntm-prod;SecretName=google-workspace-client-secret)
GOOGLE_WORKSPACE_REFRESH_TOKEN=@Microsoft.KeyVault(VaultName=kv-learntm-prod;SecretName=google-workspace-refresh-token)
```

Do not populate secrets or change Azure settings yet. Keep migration credentials
in the operator vault, existing runtime vault access boundaries unchanged, and
`GOOGLE_WORKSPACE_ENABLED=false` in production (local consent only). Both public
source gates and `MEETING_WORKER_ENABLED`, `MEETING_DELIVERY_ENABLED`,
`CORPORATE_DELIVERY_ENABLED` remain false. Scheduled-job proof, reviewed migrations/
object grant, the cancellation constraint correction and feature-specific privacy/
monitoring readiness remain prerequisites before later activation, not actions
performed now. Existing Linux WebJob configuration is only proposed, not assumed
verified or enabled. No deployment, commit or push.

Google documentation reviewed 5 December 2026:
- [Audience and publishing rules](https://support.google.com/cloud/answer/15549945?hl=en)
- [OAuth app states and Workspace overrides](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)
- [Verification exceptions](https://support.google.com/cloud/answer/13464323?hl=en)
- [Refresh-token expiry](https://developers.google.com/identity/protocols/oauth2/#expiration)

External/Testing grants with Calendar/Gmail scopes have a seven-day limit. Internal
or eligible External/In production removes that Testing limitation; it does not
make credentials irrevocable. Gmail password changes, revocation and administrator
policies can still require fresh operator consent; preserve existing fail-closed
behavior and operator credential custody.

### Owner-confirmed OAuth publication prerequisite — 5 December 2026

Owner confirms existing project learntm-calendar-test-515611: No organization,
External/Testing, sole test user avtokakhiani@tmgeorgia.ge, 1/100 users. Internal
is unavailable. Publish app is disabled specifically pending Branding completion.
Use this same project and client; no organization migration/new resources needed.

Next owner action: Google Auth Platform → Branding. Complete/save app name
`learnTM.ge`, user support and developer contact `avtokakhiani@tmgeorgia.ge`
(select support address while signed into that existing Workspace account with
existing project permissions); authorized domain `learntm.ge`; homepage
`https://www.learntm.ge/`; privacy `https://www.learntm.ge/privacy-policy`;
terms `https://www.learntm.ge/terms-of-use`. Do not invent policy URLs or add a logo
as a publishing workaround. Domain ownership, if requested, uses the existing
Google Search Console verification for learntm.ge or the exact provider-issued
verification record; Azure ownership TXT is not Google verification. Do not alter
traffic/mail DNS or create an OAuth callback to the public application.

After saved validation succeeds, return to Audience → Publish app → confirm
In production. App publishing and branding/data-access verification are distinct;
Google documents a limited-audience verification exception for fewer than 100
Google authorizing users. Here only the organizer authorizes, not recipients.
Complete any specifically required Branding check shown by Google; do not assume
full sensitive-scope verification is required merely to leave Testing. If the
button remains disabled after required fields are saved, capture/report only
field validation and Branding status before further action; no new client/project
or broad Workspace trust workaround.

Keep the four approved scopes, existing client and localhost callback unchanged.
After status confirmation, arrange fresh offline organizer consent through the
existing owner-only local endpoint and encrypted custody. Do not assume the old
Testing-issued grant is durable or ask the owner to click the currently hidden
reauthorization form. No Cloud settings, tokens, Azure settings or public gates
were changed. Official references: Google Branding help 15549049, Audience help
15549945 and verification-exception help 13464323 (reviewed 5 December 2026).

### Final accepted local checkpoint and production-status grant — 5 December 2026

Owner confirms the existing External app is In production and completed a fresh
four-permission authorization for avtokakhiani@tmgeorgia.ge. Limited audience is
one Google authorizing account; the Google verification banner is not an unresolved
policy block. At 23:25 Tbilisi, the new encrypted on-disk grant was loaded by a
fresh OAuth client and refreshed successfully. Verified account/domain and allowed
scopes match existing checks. No access/refresh token or client secret was printed
or placed in source; encrypted prior grant and current grant are retained outside
Git. This removes the known External/Testing seven-day limitation, not ordinary
revocation/password-change/admin-policy risks. No Gmail or Calendar request was
made during this check.

Final fixture-ID queries confirm zero test meetings/registrations/inquiries/jobs;
original affected records match recorded fingerprints. Prior successful deletion
receipts confirm both test events were cancelled/deleted. The preview source is
privately archived and its route removed. Obsolete unused derived PNG/attachment
code was removed; approved templates are unchanged. Six received test emails and
minimal erasure/audit receipts remain qualification evidence; no Gmail deletion
permission was requested.

Fresh authorization and cleanup evidence: `final-checkpoint-verification.json/.log`,
`production-consent-state.json`, `controlled-live-cleanup-complete.json` in the
existing protected meeting-corporate evidence directory. Reviewed source contains
no private authorization files, recovery artifacts or live fixture exports.
No completed qualification tests were rerun. CI remains verification-only and
Vercel deployment suppression is unchanged. Worker/delivery/public gates remain
closed and Azure unchanged.

The final action-plan section is the canonical remaining production sequence:
new additive cancellation-constraint correction and targeted qualification;
existing-vault Google secret provisioning/App Service references; operator-run
reviewed migrations and narrow DML grant; feature-specific privacy/retention and
failure/heartbeat monitoring readiness; separately approved release plus actual
Linux WebJob execution qualification; controlled production acceptance and explicit
independent activation approval. OAuth consent and local email/Calendar acceptance
are complete and must not be repeated as preliminary audits. No deployment today.

### Remaining production preparation — 6 December 2026

Resumed clean checkpoint `87f0b7d` on `reconcile/azure-sql-blob`. The accepted
production-status encrypted OAuth grant, approved Georgian wording/designs,
completed local qualification, live email/Calendar acceptance and cleanup are
reused. No repeat authorization, refresh qualification, email or Calendar call.

**Cancellation correction prepared and qualified:** new forward migration
`20261206000000_meeting_cancellation` transactionally replaces only
`introductory_meetings_status_check`, preserving `draft/open/closed` and adding
the application's existing `cancelled` status. `WITH CHECK` validates existing
rows and keeps the constraint trusted. Failure rolls back the replacement.
Historical migration SQL, defaults and records are unchanged. A fresh disposable
local SQL database reproduced the old rejection, deployed the correction through
Prisma and verified row/history preservation, unchanged other constraints,
availability exclusion, registration rejection, both queued-mail suppressions,
mocked ETag-bound/idempotent cancellation and failed-DDL rollback. No working
database migration or production migration was applied.

**Essential monitoring prepared:** a separate additive migration
`20261206010000_meeting_worker_health` adds one bounded operational row, with no
contact data or message bodies. Successful enabled worker passes record database
time and health, including when there is no mail. The existing generic
`/api/health` probe checks it only while `MEETING_WORKER_ENABLED=true`: absent,
unhealthy or older-than-five-minute completion, uncertain/blocked sends,
interrupted sends older than five minutes, or enabled-scope work overdue ten
minutes fail health. A crashed worker cannot refresh the row. Disabling the
worker skips this probe entirely. The existing SQL dependency probe remains.
Focused disposable-SQL checks passed for these new cases and the singleton bound.
This separate row is needed because an empty queue cannot prove scheduler liveness;
no new compute, monitoring service, package, mailbox scope or application
administrative permission is introduced.

Read-only Azure inspection confirms existing Always On, independent SCM
default-Deny, `/api/health`, and enabled `learntm-dependency-health` routed to
the already verified `learntm-ops-owner` action group. Existing worker, delivery
and privacy gates are closed. Reuse that alert and its verified receiver; no
replacement alert/action group or repeated notification test is needed. Actual
Linux scheduler execution, heartbeat visibility and fault-to-alert behavior must
still be proved after an approved deployment, with public gates closed. Native
health metrics have evaluation/detection delay; this is operational failure
notification, not a guarantee that a reminder can be recovered within its grace.

#### Prepared production change set — do not execute without explicit approval

From `apps/web` under the existing Node 24 runtime:

```powershell
# Read-only preparation, already completed. No Google network calls.
pnpm.cmd exec tsx scripts/workspace-production.ts --inspect-azure

# Only after explicit production provisioning approval:
pnpm.cmd exec tsx scripts/workspace-production.ts --apply-secrets-and-settings
```

The operator tool verifies the encrypted grant's SHA-256 against the accepted
checkpoint and decrypts it only in memory with existing local custody. It uses
the same OAuth client/sole organizer and existing MFA-backed Azure CLI session,
checks tenant/subscription, preserves existing settings, and provisions only
`google-workspace-client-secret` and `google-workspace-refresh-token` in
`kv-learntm-prod`. Values never enter CLI arguments, source, output or plaintext
files. An existing different secret fails closed rather than rotating silently.
Only the two versionless Key Vault references, matching client ID, disabled
integration/worker/delivery/privacy flags and required
`WEBSITE_SKIP_RUNNING_KUDUAGENT=false` are merged into App Service settings.
That setting change can restart the app; it is a production change. No RBAC,
firewall, ingress, identity, SQL or deployment change is part of this command.
It does not enable public forms or perform production consent. Inspect/reconcile
any partial approved secret writes on failure; never broaden access to make a
blocked call succeed. Versionless references still need resolved-status proof
after approved configuration; do not assume storage means runtime resolution.

Protected, secret-free proposal/evidence:
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-production-20261206/`
`proposed-appsettings.json`, `workspace-preparation.json`.
The original grant, old encrypted recovery grant and accepted evidence remain
in their existing private custody; no duplicate secret export was created.

Reviewed migration order (production currently retains its seven original migrations):

1. `20261205000000_meeting_workspace`
2. `20261205010000_corporate_workspace`
3. `20261206000000_meeting_cancellation`
4. `20261206010000_meeting_worker_health`

Before execution record the current recoverable production point, independent
ledger checkpoint and reviewed migration-file hashes. Use the existing owner-only
`kv-learntm-ops/learntm-migrator-password` custody procedure: retrieve via
authenticated HTTPS into process memory, build a validated encrypted SQL URL for
`learntm_migrator` and `learntm`, and pass `DATABASE_URL` only to the short-lived
Prisma deploy process. Run `pnpm.cmd --filter @tm/web prisma:deploy` from the root
with that child environment. Do not run `migrate dev`, reset, db push or seed.
Require successful history entries and an empty unexpected schema diff; preserve
all existing production records/media and prior migration checksums.

Then execute [the narrow runtime grants](../scripts/release/workspace-runtime-grants.sql)
as the existing Entra database-owner operator, against `learntm`. The SQL migration
user cannot delegate permissions. The script grants DML only on
`meeting_deliveries`, and SELECT/INSERT/UPDATE only on `meeting_worker_health`,
then checks effective runtime permissions and migration-history/DDL denials in
the same transaction. No new principal, schema-wide grant, runtime password,
secret-write permission or access to `kv-learntm-ops`. Existing object grants
already cover the added meeting columns. Production execution has not occurred.

Deploy only the qualified allowlisted release, preserving the documented
OneDeploy checksum/manifest invariant. Keep both public source gates false and
all worker/delivery/privacy flags false in the initial release. Approved later
execution qualification must establish Kudu agent/Always On, executable launcher,
singleton minute schedule, authenticated loopback, runtime Key Vault resolution,
SQL grants and heartbeat/alert visibility. Use controlled production acceptance
only with separately approved synthetic records/recipients and cleanup. Local
live email/Calendar tests are complete and are not repeated as prerequisites.

#### Feature-specific owner/controller decisions still required

The published Georgian policy and emails are unchanged. Policy sections 6–8
already describe retention, electronic-communication providers and international
processing in general terms; this preparation does not certify their legal
sufficiency for the new Google processing.

| Owner/account evidence | Exact scope and reason |
| --- | --- |
| Google processing terms and scoped use evidenced | Owner confirms direct Google Business Starter, active since 10 April 2026, Flexible plan, customer TM Georgia. The applicable standard direct-purchase terms incorporate the CDPA; separate Admin opt-in is unnecessary merely to change Not accepted. The owner also confirms existing account-use permission expressly covers professional TM teaching/outreach, prospective-student communication, learnTM.ge transactional emails and meeting scheduling. No new contract or signature is required merely to establish that scoped permission. No agreement was accepted or changed, and no blanket privacy approval is implied. Formal external reviewer sign-off is not established as a blanket legal/provider requirement. Approved Georgian text remains unchanged. |
| Confirm mailbox retention and holds | For `avtokakhiani@tmgeorgia.ge`, record actual Sent/received-message retention, applicable Workspace/Vault holds and export/forwarded copies. Decide how owner-controlled copies follow the existing meeting-record period (12 months from meeting) and corporate period (12 months from last business contact), or document justified different treatment. No new mailbox period or exceptions have been approved. Calendar organizer events contain no participant attendee list; document their separate schedule/event retention. A blanket organization-wide auto-delete rule could destroy unrelated mail and is not proposed. No Vault purchase or mailbox API scope is needed for preparation. |
| Assign external erasure/reconciliation | Existing privacy administration removes SQL/jobs and retains minimal Gmail receipts or uncertain-send references for external deletion. The authorized mailbox operator searches Sent with the displayed `rfc822msgid:learntm-<job-id>@tmgeorgia.ge`, resolves uncertainty before explicit retry, and handles matching owner-controlled messages/copies and any retention hold using the supported mailbox/provider UI. Record completion in the existing protected deletion workflow only after actual action. SQL deletion never establishes Gmail deletion. Handle bounces/recipient failure notices in the same monitored mailbox. |
| Incident/rights staffing confirmed by owner | Avtandil is the sole operator; no deputy is planned. He aims to respond to automated alerts as soon as reasonably possible, ordinarily within 24 hours, without guaranteeing that interval. Routine transient failures use the existing safe automatic retries; manual intervention is for uncertainty, persistent failures and stalled processing. Privacy requests follow applicable statutory deadlines. No daily manual infrastructure-check commitment or fixed delivery-response SLA is assumed. Recipient correction/manual retry follows existing protected administration; uncertain jobs are never automatically resent. |

Do not set any of the six privacy attestations until their actual evidence is
approved. Existing retention/security/recovery audits remain accepted; review
only changes caused by this integration. No generic flags can replace the
controller's evidence-based decision or actual mailbox/hold status. Historical
checklist demands for a deputy, formal external reviewer or guaranteed 24-hour
delivery response are project safeguards, not established universal legal/provider
requirements; the owner's latest instructions above govern this integration.

Official references checked 6 December 2026:
[Linux WebJobs prerequisites](https://learn.microsoft.com/en-us/azure/app-service/quickstart-webjobs),
[native health check and alerts](https://learn.microsoft.com/en-us/azure/app-service/monitor-instances-health-check),
[Workspace processor records](https://knowledge.workspace.google.com/admin/compliance/privacy-compliance-and-records-for-google-workspace-and-cloud-identity),
[Gmail deletion](https://support.google.com/mail/answer/7401?hl=en),
[Vault retention and holds](https://knowledge.workspace.google.com/vault/retention/how-retention-works).
Gmail Trash and applicable Vault preservation/holds can extend effective deletion;
do not claim that moving mail to Trash permanently erases every provider copy.

**Current boundary:** source/preparation only; Azure resources/settings/secrets,
production SQL/data and the public informational site remain unchanged. Both
public source gates and worker/delivery flags remain false. Production readiness
and explicit deployment/activation approvals are still required.

#### CDPA incorporation and scoped account-use permission established

Owner reports **Not accepted** at the optional Admin CDPA dialog and has not
accepted or changed anything. The representation required there is authority
to bind **TM Georgia**, not merely the organizer's status as a certified teacher.
Do not click acceptance to remove uncertainty or treat administrator/OAuth access
as evidence of that legal authority.

Owner subsequently confirms **Google direct Business Starter**, active since
**10 April 2026**, Flexible plan, seven assigned licenses, named organization
**TM Georgia (tmgeorgia.org)**. Next billing date: **1 January 2027**; no specific
acceptance date/contract link is displayed. These facts identify the normal direct
online-purchase arrangement, rather than a reseller or legacy/free plan. No
separately negotiated offline agreement has been reported.

The standard [24 March 2026 terms](https://workspace.google.com/terms/premier_terms-20260324/)
effective for new customers then contain the required incorporation: section 14.15
incorporates URL Terms, their definition includes the CDPA, and section 5.2 expressly
governs Google's processing under it. The later standard terms preserve this
structure. Google's [own instructions](https://knowledge.workspace.google.com/admin/compliance/privacy-compliance-and-records-for-google-workspace-and-cloud-identity)
say separate opt-in is needed only when the governing agreement does not already
incorporate the CDPA/DPA. **Conclusion on the confirmed standard direct-purchase
facts: the CDPA is already incorporated; do not require a redundant manual
acceptance or a green dashboard status as an activation gate.** This is a
contract-incorporation finding, not a new signature or blanket privacy approval.
If evidence of an overriding offline agreement later appears, assess that actual
document; do not demand such an investigation without an indication it exists.
The next billing date alone is not proof of a particular contract's acceptance
date; the conclusion does not depend on treating it as such.

The existing narrow OAuth grant has no contract, billing or Admin SDK access;
it is not a reason to request broader scopes or repeat authorization. No Google
support inquiry, extra agreement acceptance, billing change, new subscription,
new account/project/client, or declaration of European-law applicability is needed
merely to resolve this incorporation question. No message was sent by the agent.

**Coverage is a separate fact.** Under the standard terms, Customer Data includes
data submitted/stored/sent/received through the customer's Workspace services by
its permitted users. A different public website domain does not by itself exclude
data from that definition. The [CDPA](https://cloud.google.com/terms/data-processing-addendum/)
allows the customer to be a controller or processor; section 5.1 addresses a
customer processing for a separate controller. It does not automatically create
the necessary relationship/authority between that controller and TM Georgia.
The published learnTM.ge policy identifies Avtandil as controller. The owner has
now explicitly confirmed that the assigned corporate account is provided for
professional activities as a certified TM teacher and that existing permission
includes TM teaching/outreach, prospective-student communication, learnTM.ge
transactional emails and meeting scheduling. This is factual evidence of existing
scoped permission, not a new signature for TM Georgia. Do not silently substitute
TM Georgia as website controller. Google-side Workspace protection also does not
cover the site's separate Azure/application processing by itself.

Authority to use the assigned account does not require authority to sign a new
organization-wide contract. For this scoped professional use, the confirmed
standard processing terms and owner's account-use evidence resolve the proposed
extra acceptance/use-permission actions. No additional contract search, support
confirmation, signature or configuration change is required merely to turn the
Admin opt-in status green. This does not certify every legal role or the remaining
processing/transfer/retention obligations, nor remove any applicable requirement
for written controller/processor terms if the actual arrangement requires them.

No blanket processor attestation, new legal acceptance, production change or activation
follows from these findings. The previously identified narrow disclosure,
mailbox-retention/deletion and international-transfer questions remain separate.
Public policy/retention wording and all six privacy flags remain unchanged.
Checked 6 December 2026; no general privacy audit was repeated.

#### Three remaining privacy items — proportionate approach, 6 December 2026

This replaces the longer proposal. The owner subsequently authorized its local
implementation, including the concise wording, explicit consent and manual
deletion workflow. This section records that implemented scope.
Scope: a single teacher's small educational site, basic contact data and requested
meeting/corporate communications. No new framework, staff, service, paid product,
general assessment or mandatory outside sign-off. Agreement coverage and account
use remain settled. The local policy source now has only the three additions
below; the previous qualified ZIP is retained and the separate changed release
has passed packaging/readback verification. OAuth, mailbox retention settings, production and all
activation/attestation flags remain unchanged.

**Transfer basis — distinguish the two lawful routes.**
[Current Georgian law](https://matsne.gov.ge/ka/document/view/5827307),
articles 3(m)–(n), 32 and 37(2)(d), expressly allows informed written consent,
including electronic expression. The permit requirement in 37(3) applies to
37(2)(b)'s contractual-safeguards route, not automatically to 37(2)(d).
The earlier recommendation made pursuing a permit sound like the necessary next
step; that was too broad. Neither small scale nor a CDPA removes transfer duties,
but a qualifying consent route does not require buying services or seeking a
contractual-route permit as well.

Important qualification: the [regulator's official FAQ](https://pdp.sao.ge/ka/content/976/FREQUENTLY-ASKED-QUESTIONS)
calls international-transfer consent an exception and prioritizes contractual
safeguards. It does not establish a blanket ban on specific electronic consent
for requested services. The statute does not state a GDPR-style occasional-only
test for this paragraph; do not import one as Georgian law. Our recommendation
is a narrow, per-person/per-request consent route for these basic-data activities,
with genuine choice and proof, not generalized consent to all Google processing.
This is an assessment of the published rules, not a regulator approval.
If those conditions cannot be met for a flow, consent is not a shortcut for it;
use a covering alternative basis, including 37(2)(b) plus permit where selected.

Existing [adequacy-list research](https://matsne.gov.ge/ka/document/view/6838610)
stands: France/Ireland are listed; the US, India, Singapore and Taiwan are not.
[Google's CDPA](https://cloud.google.com/terms/data-processing-addendum/),
[processing arrangements](https://workspace.google.com/intl/en/terms/subprocessors/)
and [facilities](https://datacenters.google/locations/) permit relevant non-listed
processing; Business Starter cannot establish EU-only handling. Conditional
support access is not proof every record reaches every support country. Existing
Azure/control evidence is reusable; it does not establish a Google transfer
permit. CDPA/SCCs are safeguards, not a substitute for the chosen Georgian basis.

**Minimum consent conditions (legal substance, simple implementation).**
Show the specific notice before submission, use a separate unchecked checkbox,
and validate acceptance on the server before queuing Google-bound personal data.
Keep only consent time, exact notice version and (if withdrawn) withdrawal time
on the existing record for its existing retention period; no IP/device tracking
or consent platform. Both public submission schemas and storage services now
validate the explicit current choice. The worker also refuses legacy/unconsented,
withdrawn and restricted records. No consent is backfilled. A generic acknowledgement, organizer OAuth or
the teacher's own consent does not consent for a participant or another person.
Retain existing minor/representative safeguards; do not expand their assessment.

Offer the existing telephone contact for a real manual/in-person alternative
without Gmail/Meet processing. Without consent, decline this automated route,
not all access to the teacher's service. Do not send non-consent submissions or
third-party personal details to Gmail for manual handling. Ask corporate enquirers
for their own contact information, not staff lists or sensitive personal details.
The alternative is necessary to support voluntary choice in this design; a
separate new online application is not required.

Explain withdrawal before consent. Use the existing electronic contact/rights
workflow and phone channel; make electronic withdrawal simple and no harder than
giving it. On withdrawal, promptly restrict queued Google delivery and handle
relevant copies under existing rights deadlines; do not promise reversal of
messages already delivered or continue transfers solely because SQL retention
has time left. An online-only Meet service can become unavailable without that
processing; explain that and offer the manual alternative. General service
processing and transfer consent are separate bases.

**Implemented concise Georgian policy additions — all other text preserved.**

Section 6:
> შესაბამისი წერილები და პასუხები Gmail-ში ინახება იმავე ვადებით: შეხვედრის თარიღიდან 12 თვე ან ბოლო საქმიანი კომუნიკაციიდან 12 თვე. ჩვენი კონტროლის ქვეშ არსებული ასლები იშლება ვადის გასვლისას ან დასაბუთებული მოთხოვნის საფუძველზე, თუ სხვა კანონიერი საფუძველი არ არსებობს. Google-ის სისტემებიდან საბოლოო ტექნიკური წაშლა შეიძლება 180 დღემდე გაგრძელდეს; მასზე ვებსაიტის სარეზერვო ასლების ჩვეულებრივი 30-დღიანი ვადა არ ვრცელდება.

Section 7:
> მოთხოვნილი დადასტურებების, შეხსენებებისა და საქმიანი მიმოწერისთვის ვიყენებთ Google Workspace-ის Gmail-ს, ხოლო შეხვედრის დაგეგმვისა და ონლაინბმულისთვის — Calendar-სა და Meet-ს. Google ამუშავებს საჭირო საკონტაქტო მონაცემებს, წერილის შინაარსსა და შეხვედრის დეტალებს; Meet-ში ჩართვისას — ასევე ტექნიკურ მონაცემებსა და თქვენ მიერ გაზიარებულ სახელს, ხმასა და ვიდეოს. Calendar-ში მონაწილეთა სია არ იტვირთება. OAuth-ავტორიზაციას გადის მხოლოდ ორგანიზატორი, თავისი კალენდრის მოვლენების სამართავად და წერილების გასაგზავნად; მომხმარებლის Google ანგარიშზე წვდომას არ ვითხოვთ. ამ ინტეგრაციას საფოსტო ყუთის წაკითხვისა და წაშლის ნებართვა არ აქვს.

Section 8 (for the proposed consent route):
> Google-ის მიერ მონაცემები შეიძლება დამუშავდეს აშშ-სა და სხვა ქვეყნებში, მათ შორის ქვეყნებში, რომლებიც საქართველოს მიერ სათანადო გარანტიების მქონედ არ არის აღიარებული. ამ გადაცემისთვის ვითხოვთ თქვენს ცალკე ინფორმირებულ ელექტრონულ თანხმობას, შესაძლო რისკების განმარტებით. თანხმობის გამოხმობა შეგიძლიათ პოლიტიკაში მითითებული საკონტაქტო საშუალებებით. Google-ის გამოყენების გარეშე მოთხოვნის შეთანხმება შესაძლებელია ტელეფონით. მიმწოდებლებისა და ქვეყნების ინფორმაცია: [Google Workspace](https://workspace.google.com/intl/en/terms/subprocessors/).

**Implemented separate form notice and unchecked consent label.**

Notice:
> ავტომატური წერილებისა და შეხვედრის ორგანიზებისთვის Google-ს გადაეცემა თქვენი საჭირო საკონტაქტო მონაცემები და მოთხოვნის ან შეხვედრის დეტალები. დამუშავება შესაძლებელია აშშ-სა და სხვა ქვეყნებში, სადაც საქართველოს კანონით გათვალისწინებული სათანადო გარანტიები შეიძლება არ იყოს უზრუნველყოფილი. შესაძლო რისკებია სახელმწიფო ორგანოების წვდომა და უფლებების დაცვის ან სამართლებრივი დაცვის საშუალებების შეზღუდვა. თანხმობის გარეშე შეგიძლიათ დაგვიკავშირდეთ ტელეფონით. თანხმობის გამოხმობა ნებისმიერ დროს შეგიძლიათ პოლიტიკაში მითითებულ ელექტრონულ მისამართზე; ამ შემთხვევაში Google-ის მეშვეობით შემდგომი კომუნიკაცია შეწყდება.

Unchecked checkbox label:
> გავეცანი ზემოაღნიშნულ ინფორმაციას და შესაძლო რისკებს; ვეთანხმები ჩემი მონაცემების Google-ის მეშვეობით აღწერილ საერთაშორისო გადაცემას ჩემი მოთხოვნისა და შესაბამისი შეხვედრის ორგანიზებისთვის.

Link the existing policy/contact details beside this notice. Link Google's current
subprocessor/country information from the policy. The notice must cover the
actual relevant destinations/onward processing, not claim a specific country's
absence of protection means Google has no contractual/security safeguards.
The notice is not permission for marketing, unrelated processing or other
people's details. No historical record is deemed consented by this change.

**Manual mailbox procedure — existing periods and notifications.**
The teacher handles his own learnTM mail; no deputy, Vault, extra Gmail scope,
global mailbox rule or daily manual check. Keep meeting correspondence no later
than meeting date +12 calendar months; corporate correspondence no later than
last genuine business contact +12 months. Existing lawful holds remain exceptions,
with their existing reasons/review dates. Renew corporate contact dates through
the existing protected action when actual further correspondence occurs.

Reuse existing privacy maintenance, independent ledger, external-deletion tasks,
rights requests and owner notification channel. Connect manual deletion work to
that existing channel so the owner is prompted instead of checking daily. A
grouped advance prompt can allow early disposal of correspondence no longer
needed; it does not grant an extra retention period. Exact advance-warning
intervals, maintenance dashboards and a guaranteed 24-hour response are not legal
requirements or independent activation gates.

On the prompt/request, search the relevant Gmail conversation and any controlled
copies, check a documented hold, delete relevant Sent/received/archived messages,
then use Delete forever for those messages in Trash. Leave unrelated mail intact.
Acknowledge the existing task only after actual deletion action; Google backend
expiry is separate, and recipient-controlled copies cannot be remotely erased.
After a necessary recovery, reapply deletion instructions before ordinary use.
[Google Trash behavior](https://support.google.com/mail/answer/7401?hl=en) and
[backend deletion](https://workspace.google.com/learn-more/security/security-whitepaper/data-recovery/)
justify the concise retention clarification above. No mailbox setting is changed.

The two existing-workflow adjustments are implemented: pending external-deletion
tasks feed the existing generic health check and owner action group while the
worker is enabled; sent messages retain opaque job/RFC Message-ID references
alongside existing receipts in the protected erasure task/ledger. Provider IDs
alone are not RFC Message-IDs. The protected privacy screen displays the existing
search `rfc822msgid:learntm-<job-id>@tmgeorgia.ge`; add no addresses/content to alerts
or ledger. No broad mailbox automation or special monitoring project is needed.
Automatic historical Calendar cleanup is not an additional activation gate;
organizer-only schedule records have no participant list.

Withdrawal is an explicit action in the existing protected privacy workflow after
identity/authority verification. It preserves the original consent proof, records
withdrawal, restricts the record and removes queued jobs even if a lawful hold
prevents erasure. A minimal optional withdrawal marker in the existing independent
ledger replays that suppression after restore. Actual erasure supersedes that
marker and starts its own existing 90-day restore-protection period. Neither
withdrawal nor restriction is silently reversed by duplicate submission, manual
retry or removing a general processing restriction. Finish actual record/copy
erasure through existing controls when no lawful hold applies.

New additive migration: `20261206020000_workspace_consent`, after the four already
reviewed pending migrations. Three nullable consent columns on each existing
record table; external-reference capacity widens to NVARCHAR(1000). Existing rows
remain unconsented and retention/defaults are unchanged. Existing table grants
cover these columns; no new identity, service or mailbox permission is needed.

Compatibility boundary: once a production withdrawal marker exists, do not roll
privacy processing back to a pre-consent reader. The old Azure reader rejects the
new marker rather than understanding held-record suppression. Preserve the ledger,
keep collection/delivery closed and use compatible code/forward repair; never
remove a withdrawal marker merely to make an older artifact run.

Remaining production work follows the prepared sequence, still awaiting explicit
production approval: secure provisioning, ordered migrations/grants, new release deployment,
then actual runtime secret/scheduler/health verification with gates closed.
Opening the public source gates remains a separate reviewed activation change.
No new formal privacy sign-off is imposed. Completed OAuth, live mail, Calendar,
security and recovery qualification is reused; no production approval is implied.

Focused verification passed: three new unit tests; disposable SQL migration/data
preservation, service and worker consent guards, held withdrawal/replay/erasure,
receipt retention and health attention; filesystem/Azurite journal merging;
native checkbox and actual running local policy/phone alternatives; TypeScript
and changed-file lint. Local-only migration preserved existing contact/meeting
counts without seeds. No live Google calls or previous qualification suites.

Qualified changed candidate: `meeting-consent-20261206/web-release.zip` in the
existing owner-private prelaunch custody, **13,796 files**, **365,201,595 bytes**
uncompressed; ZIP **190,007,343 bytes**, SHA-256
`92ab9f80930c7a5b0dcade6c3b1a283fc8e81328cb4bec7ff3747b711f715ced`.
Linux compilation, TypeScript/static pages, trace/private-file checks, dependency
closure, network-disabled native runtime, ZIP integrity, host readback, known
credential scan and reviewed source/context matching passed. Reports:
`affected-qualification.json`, `reviewed-migrations.json`,
`release-candidate.json`, `release.manifest.json`,
`azure-package-verification.json`. Five production migrations remain unapplied;
original eleven migration bytes and prior artifacts are retained. The export
container was inert and removed; no Docker web server was started.

#### Previous closed-gate release candidate retained — 6 December 2026

The existing allowlisted Linux build/package process passed with the qualified
Node 24 OS base, frozen dependencies, existing public origin/indexing and unchanged
public source gates. Compilation, TypeScript, page generation, directory/security
boundary checks, runtime dependency closure, network-disabled Sharp/Prisma/SQL
runtime checks and ZIP integrity checks passed. The copied archive was read back
on the host, checked against its manifest and known local credential values in
memory, and matched to the reviewed source inputs. No credentials were logged,
written into the build context or included in the candidate.

Candidate: **13,796 files**, uncompressed **365,139,481 bytes**; ZIP SHA-256
`c649f1e5b8d00b26d97d4f9eebac5d9c9fa7c7c32002288327d15046473ec167`.
Private custody: `meeting-production-20261206/web-release.zip`, external
`release.manifest.json`, `release-candidate.json`, build/package reports and logs.
The candidate includes the reviewed working-tree changes on checkpoint `87f0b7d`;
source/context hashes are in the report. No completed application qualification,
OAuth authorization, real email or Calendar test was repeated. No production
runtime/scheduler proof is implied. The inert artifact-export container was
removed; no Docker web server was started. Existing host development stays intact.

The action plan records the prior deployed admin-session artifact's rollback
hash and the required production recovery/settings checkpoint. No commit, push,
deployment, migration, secret provisioning, new contractual acceptance, public
policy/retention edit, privacy attestation or activation was performed.

### Approved production execution — 6 December 2026

The owner subsequently approved the prepared provisioning, five migrations,
narrow runtime grants and deployment. These operations are now complete; the
preceding preparation-only statements remain historical evidence.

The consent-qualified ZIP (`92ab9f80930c7a5b0dcade6c3b1a283fc8e81328cb4bec7ff3747b711f715ced`)
is deployed through OneDeploy `fa83733b-8a50-4f01-94f4-8eaf24c285b5`.
All 13,796 payload files were verified against the qualified manifest after the
existing checksum sync corrected 143 retained Next files. The new process started
at 14:14:31 UTC. Production health/SQL access, published Workspace disclosure,
telephone alternative and both public-route disabled responses passed.

Both Workspace Key Vault references are Resolved. All twelve migration entries
are successful, original checksums/existing row counts are preserved, production
schema diff is empty, and the reviewed runtime grant/denial checks passed.
Existing web/auth/identity configuration and the authoritative ledger checkpoint
are unchanged. No infrastructure, mailbox permission, retention setting, OAuth
authorization, email/Calendar test, seed or data restore was introduced.

The existing minute/singleton WebJob has a successful actual scheduled run;
Always On/Kudu agent and the existing healthy dependency metric/owner alert route
are verified. Worker-disabled runs exit before loopback, so they do not prove
authenticated application execution or a SQL heartbeat. All six readiness flags,
the worker, both delivery flags and local authorization remain false. Both public
source gates remain false. Scheduler-only configuration approval was requested
to finish heartbeat/loopback verification without opening forms or delivery;
no additional legal review is being imposed and no unresolved attestation was set.

Protected deployment evidence and encrypted rollback baseline:
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-deployment-20261206/`.
See the current action-plan checkpoint for the completed sequence and remaining
specific verification. Public activation remains separately unauthorized.

#### Scheduler-only approval and completed production proof

The owner subsequently approved enabling the scheduler and six existing privacy
readiness flags, while preserving both disabled public source gates and false
`GOOGLE_WORKSPACE_ENABLED`, `MEETING_DELIVERY_ENABLED` and
`CORPORATE_DELIVERY_ENABLED`. Only those seven approved settings changed, at
14:40:07 UTC; the pre-change encrypted settings remain in private custody.
Web/auth/identity configuration and the authoritative ledger checkpoint remain
unchanged. No additional legal review or public activation is implied.

Actual scheduled executions `202612061445006948` and `202612061446001416` both
succeeded, with healthy SQL heartbeats at 14:45:04.488 and 14:46:02.579 UTC inside
their respective execution intervals. These consecutive runs establish real
singleton minute scheduling, authenticated loopback and runtime SQL writes.
The earlier worker-disabled proof limitation is resolved. The scheduler remains
enabled with delivery disabled; no provider test or synthetic data was needed.

Post-change production health, resolved secret references, both public disabled
403 responses and internal unauthenticated 404 passed. Evidence is in the same
protected deployment directory, including `scheduler-heartbeat-verification.json`
and `scheduler-boundary-verification.json`. Deployment verification is complete;
only separately approved public-form/delivery activation remains.

#### Final activation and acceptance completed - 6 December 2026

The owner's explicit final activation approval has been executed. This replaces
all earlier pending activation statements. Both public source gates are enabled;
`GOOGLE_WORKSPACE_ENABLED`, `MEETING_DELIVERY_ENABLED` and
`CORPORATE_DELIVERY_ENABLED` are true, alongside the verified worker and six
existing readiness flags. A fresh settings read at 18:57:46 UTC confirmed these
values, all four Resolved Key Vault references and production health HTTP 200.

The corrected qualified ZIP
`a09c532fdfe9962c0f78d6f8331d0fabdd6bb55b1d00342499c8a9ac3eacb040`
was deployed through OneDeploy `94ac9da0-a04b-4f15-95b4-316fb6a17fe3`.
All 13,796 files match the qualified manifest. Its two public origin guards use
configured canonical `SITE_URL` behind Azure's internal proxy, preserving strict
foreign-origin rejection. The resumed acceptance required no rebuild,
redeployment, restart, configuration change or repeated integration tests.

Both public submission APIs reach validation with canonical-origin empty input
(400); foreign origins remain 403. Browser acceptance on the actual corporate
page confirmed required unchecked separate consent and the telephone option.
Meeting registration is activated and its page/list API work, but there are no
published upcoming meetings, so visitors see the approved empty state. Publish
an eligible meeting through the existing administrator workflow to offer a
selectable registration form. No synthetic meeting or registration was created.
The production organizer OAuth POST and unauthenticated worker POST remain 404;
GET on the POST-only organizer route correctly returns 405.

Actual singleton minute WebJob runs `202612061859001279` and
`202612061900000368` succeeded with matching healthy SQL heartbeats at
18:59:02.535 and 19:00:00.695 UTC. Automatic confirmations, reminders and owner
notifications are enabled for eligible consented records. Existing retries,
monitoring, alerts, security boundaries, templates, privacy withdrawal/deletion
workflow and twelve-month retention remain in force. No new provider test or
notification test was repeated; completed qualification evidence is retained.
There is no remaining activation blocker. Production does not depend on the
operator computer remaining powered on.

The action plan contains the final deployment/acceptance evidence locations and
compatible rollback constraints. Preserve production data and the independent
privacy ledger during any rollback; do not reapply migrations or broaden grants.


### Local checkbox-free registration - 7 December 2026

This is local source preparation after checkpoint 507aef2. Production retains
its deployed consent-based release; no build, deployment or production settings
change is authorized in this cycle.

The approved notice and 13px responsive styling remain unchanged. Both public
submission schemas accept the existing fields without a consent checkbox. New
registration/inquiry rows record the actual accepted request time in createdAt
and the server-selected privacyPolicyVersion (privacy-policy-2026-12-07-v1).
This metadata documents a request, not explicit consent or legal verification.
Bump the version when the applicable policy changes. Client-supplied consent,
timestamps and policy-version fields are not used as submission evidence.

Migration 20261207000000_submission_policy_version adds one nullable version
column to each existing table. No defaults, historical backfill, consent updates,
retention changes or new services are introduced. The migration was applied only
to localhost SQL; before/after hashes and counts of existing column values matched.

The unconditional WORKSPACE_TRANSFER_BASIS_UNVERIFIED API guard is removed.
Submission acceptance no longer depends on whether the email worker is enabled;
the existing production privacy prerequisites, origin/body/field checks, traps,
throttling, transaction locks, deduplication and atomic job enqueue remain.
Existing valid historical consent remains eligible. Withdrawn, restricted,
expired and unclassified historical records do not gain new eligibility.

The owner approved automatic processing of valid checkbox-free requests and
assumes responsibility for the legal assessment. The added transfer-reference
configuration, delivery deferral, and operator-attention restriction have been
removed. This records owner direction, not an independent legal verification.
No replacement configuration gate is introduced. The existing worker/delivery
switches and production privacy/security safeguards remain unchanged.

Eligible requests queue and send normal confirmations, reminders and owner
notifications automatically. Historical valid consent, withdrawal/restriction,
retention, uncertain-send safeguards and deduplication are preserved. Calendar
and Meet event creation still excludes participant attendee lists. New requests
never acquire fabricated explicit-consent timestamps or versions.

Focused local verification: from apps/web, use
pnpm exec tsx --test tests/meeting-registration-gates.test.ts tests/corporate-inquiries.test.ts
and pnpm exec tsx tests/checkbox-free-registration-e2e.ts. The latter uses the
running host development pages on localhost:31997, routes browser API requests
through the actual handlers into a disposable localhost SQL database, and injects
mock Calendar/Meet/Gmail transports. It checks desktop/mobile submission receipts,
request metadata without consent, retry deduplication, automatic delivery without extra configuration,
confirmations, reminders, administrator notifications and historical safeguards.
No participant test request or Google API call reaches production.
