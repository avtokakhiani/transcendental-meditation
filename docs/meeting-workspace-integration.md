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
