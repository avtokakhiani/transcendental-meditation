# learnTM.ge minimum safe launch action plan

Prepared 25 November 2026, Asia/Tbilisi. Read with [the complete audit](prelaunch-readiness-audit.md), especially its evidence labels and final measurements.

## Stage 1 efficiency handover — local only, 31 December 2026

The uncommitted changes keep the current B1 instance, SQL Basic, deployment
procedure, recovery ZIP and migration state. No build, deployment, production
access or Azure changes were performed in Stage 1. Preserve the logout and
article release conditions below.

### Release inputs

The isolated source copy and Docker exclusions keep local Calendar testing,
Workspace consent setup, review routes and fixtures out of production. The
production input guard and artifact scanner reject remaining known local
paths. Preserve the production Workspace panel, grant refresh, Calendar and
Gmail clients, signed workers and local-only access guards. Existing scripts,
tests, private state and output stay outside the release allowlist. The
production callback URL string used by the Google client is not a route.

Local verification covered the current isolated source copy, simulated
contaminated inputs and artifacts, authentication, Workspace, delivery,
IndexNow, media admission, privacy startup and private Azurite storage.
TypeScript and targeted ESLint passed. The local homepage, login and health
returned 200. The removed fixture and unsigned worker calls returned 404.
Recheck the actual candidate inventory during the next approved release.

### Reading the diagnostics

Azure Monitor already retains SQL database `connection_successful` and
`connection_failed` totals and `sessions_count` averages and maxima. Use those
over matching UTC windows. These include other clients and do not identify
individual Prisma connections. No additional SQL queries or writes were added.

App Service console logging was disabled at the audit. The new Node summaries
use the existing managed-identity private operational Blob log. They are
available to authorized storage readers, outside the Azure Monitor metrics
view. No public endpoint, new service, monitoring export or permission change
is required by this design. Previous production evidence records successful
maintenance entries in this store. Local Azurite tests listed and downloaded
the new JSON, checked no-store, advanced pruning beyond 90 days and verified
the ledger checkpoint remained unchanged.

1. After the next approved deployment, use an authorized reader in the Azure
   portal to open the configured private state container. Browse only
   `logs/learntm-YYYY-MM-DD/` for the UTC deployment date. Inspect the new
   JSON records with event `runtime_v1`. Leave erasure and grant data alone.
2. Confirm a ready record and a newer summary after about an hour of normal
   worker activity. Check `createdAt`, stable `startedAt`, increasing sample
   and worker counts, and zero `writeFailures`. If absent, check the existing
   maintenance events and authorized reader access before proposing changes.
   Never enable broad console logging or weaken private storage access.
3. Compare successive snapshots for the same process by subtracting counters.
   Reset at a new `startedAt`. Worker mean duration is the difference in
   `totalMs` divided by the increase in all outcome counts. Maxima and minima
   are cumulative sampled values. Divide memory bytes by 1,048,576 for MiB.
   Compare RSS, heap used/allocated and available process memory separately
   from Azure working set and plan percentage.

Startup duration uses Node process uptime through the privacy initialization
gate. Failure stages distinguish module loading, configuration, SQL preflight
and maintenance. Worker timing covers application execution, including the
actual deferred media work. It excludes WebJob startup and transport. Outcomes
are ok, idle, waiting and failed. Framework errors are categorized by execution
context. Image admission counters distinguish memory, lease and temporary
space checks. Handled HTTP responses, platform failures and abrupt exits may
never reach these hooks. Correlate with existing HTTP 5xx, health, WebJob and
restart evidence. No request content, URLs, identifiers, messages, stacks or
SQL values are collected.

The existing workers drive roughly five-minute memory sampling. Fixed counters
and one in-flight write per process bound memory. A startup record and roughly
24 summaries per steady day are expected. Exceptions can trigger an earlier
write at most once per hour, resetting the normal hourly deadline. Each write
uses a private-container check and a small Blob upload. Budget up to about
48 snapshots per steady day plus starts, excluding SDK retries. The local test
record was under 2 KiB. Existing hourly maintenance prunes dated logs at the
90-day cutoff. Additional Blob transactions and storage may incur marginal
usage charges. No new service, timer loop or paid monitoring plan was added.
Successful startup and workers do not await storage. Failed startup allows up
to two seconds to report. Delivery is best effort. An outage or process exit
can lose unsaved events. Live retention and operator retrieval of the new event
remain unverified until deployment.

### Pre-change baseline and deferred work

Use the completed audit from 1 December 09:00 UTC through 31 December 09:00 UTC
2026. This includes deployments and older versions. Compare equivalent
intervals separately from warm-up. The last deployed commit was `8bb0f14`.

| Metric | 30 days | Recent comparison |
| --- | --- | --- |
| Plan CPU | 24.0% mean, 100% peak | 26.3% mean in final seven days |
| Plan memory | 77.6% mean, 100% peak | 78.7% mean in final seven days |
| Application working set | 260.7 MiB mean, 786.7 MiB peak | About 283 MiB mean in final seven days |
| SQL connections | 83,350 successful, zero failed, mean 1.74 sessions, peak 9 | 4,117 successes in final day |
| SQL Basic DTU | 0.171% mean, 7.26% highest hourly mean | 26% maximum in final seven days |
| Response time | 518 ms median and 889 ms p95 of five-minute means | 532 ms and 900 ms in final seven days |
| HTTP 5xx | 362 of 63,349 requests, 0.57% | 22 of 16,613 in final seven days, 0.13% |

After 30 December 14:30 UTC, 783 minutes with zero recorded requests averaged
24.32% plan CPU, 78.66% plan memory, 275.8 MiB working set and 2.97 successful
SQL connections per minute. All 2,847 requests through the window end had zero
5xx. Origin requests include operational traffic. No historical per-process RSS
or heap series was available. Establish those after release.

Query Store AUTO captured about 399,564 executions, 69.36 CPU seconds and
6.39 million logical reads. Books accounted for 75.1% of reads. Query 919
read chapter revision metadata 6,258 times at 730 logical reads and 5.07 ms
per execution. Compare by query shape if IDs change.

**Stage 2 remains deferred.** Separately test a 90–120 second SQL idle
timeout against the current 30 seconds while keeping the pool maximum at five.
Then evaluate lightweight batched book cards and bounded retrieval of three
homepage articles. Compare connection turnover, working set, reads and latency
after each change. Preserve publication validation and editorial behavior.

## Administrator logout handover — local only, 31 December 2026

Both panel controls now submit a native POST to `/admin/logout`. The handler
checks the trusted origin and existing platform identity policy. Only a
confirmed increment of the matching SQL session version permits a 303.
The browser then requests App Service logout with a fixed return target of
`https://www.learntm.ge/`. Development goes directly to the local homepage.
The production observation below describes the previously deployed code.

Chrome on localhost verified desktop and mobile keyboard and pointer logout.
Only the test browser hid the Next.js badge for pointer checks. Each logout
returned 303 then homepage 200, cleared the cookie and advanced SQL once.
Replaying the old cookie redirected protected access to login. Fresh password
authentication restored access. All temporary local accounts were removed.
Seven authentication tests, two packaging checks, TypeScript and targeted
ESLint passed. The production redirect was tested with simulated identity.

The navigation fixture returned 404 and was absent from source. Release
preparation excludes it and the local discovery review pages. Keep QA scripts,
local data, test fixtures and output outside the allowlisted release inputs.
The editor and navigation work remains in place. No content was removed.

Ready for separately authorized release checks. Retain the article acceptance
and rollback conditions below. The qualified recovery ZIP and manifest hashes
matched the recorded values. Cookie format, signing, version semantics and
schema are unchanged. No recovery rebuild or switch test was performed.
No release build or deployment ran. After an approved deployment, capture
an authenticated browser trace through Azure to the canonical homepage,
check for any 404, confirm revoked access fails and sign in again.

## Article editor handover — local only, 30 December 2026

This work is uncommitted. No production operation, release build, migration,
seed, external IndexNow delivery or recovery artifact change was performed.
Use the existing host development script with SQL Server and Azurite in Docker.

- [Article management](http://localhost:31997/admin/posts), [new article](http://localhost:31997/admin/posts/new),
  [synthetic editor](http://localhost:31997/admin/posts/1db76592-0a22-4a1d-ac66-99ebeaf3a2e1)
  and [private standard layout](http://localhost:31997/admin/posts/1db76592-0a22-4a1d-ac66-99ebeaf3a2e1/preview)
  require a local session. The synthetic article is back in draft status.
  Its local test image, retained revisions and local queue records remain.
  The local catalog initially contained four published pages and no anxiety
  article. No existing article, revision or media was edited.
- Compare the [listing](http://localhost:31997/blog), [Sleep](http://localhost:31997/blog/meditatsia-uketesi-dzilistvis),
  [Heart Health](http://localhost:31997/blog/gulis-janmrteloba-da-meditatsia)
  and [Stress](http://localhost:31997/blog/meditatsia-stresis-shesamtsireblad).
  The listing keeps its byline. Article pages and private proofs omit it.
  Author selection, ownership, teacher resolution and metadata remain separate
  from visible credit. The custom preset layouts were left intact.
- One cover supplies both hero views. Desktop and mobile focus coordinates
  live in revision presentation JSON and fall back to the saved crop preset.
  The overlay accepts 0–85% and defaults to 32%. New research rows use
  centered alignment and 80% width. Rows without verticalAlign keep top
  alignment. Media dimensions come from the manifest or intrinsic image size.
  Extended descriptions are optional, screen-reader accessible and separate
  from visible captions and source credits. See the [editor guide](article-management-guide.md).

### Local checks

Chrome measurements in CSS pixels matched the three references. Paragraph
spacing was 24px and the heading break in reference prose was 48px.

| Viewport width | Opening gap | Reading width | Body font | Text to research | Research to next block |
| --- | --- | --- | --- | --- | --- |
| 1440 | 84 | 760 | 18 | 128 | 128 |
| 820 | 60 | 760 | 18 | 93 | 32 |
| 390 | 48 | 350 | 16 | 70 | 32 |

The published synthetic layout and private proof matched across all three
widths. Verified graph alignment, resizing, stacking and no horizontal overflow.
The final 60% standalone image measured 456px in the 760px text area and
350px on mobile. Checked an upload and rendition, separate focus coordinates,
reset, 0% and 15% save/reopen, missing alt focus with retained edits, optional
description, hidden description semantics, visible captions and source link.
Checked listing credit, canonical, Open Graph and JSON-LD author output.

Draft and published trash cycles retained revisions, media links, original
status, slug and ownership. A separate draft survived restoration of the live
revision. A cold-load test exposed a native form submission before hydration.
Article trash buttons now submit only through the confirmation handler. Verified
no action with JavaScript disabled and both cancel and confirm for delete and
restore. Checked anonymous private preview redirect
and isolated server action authorization for signed-out, editor and admin roles.
Confirmed public 404 with noindex while removed and 200 after restoration,
listing, home, related and category visibility, sitemap inventory and IndexNow
job generation changes. Localhost deliberately serves an empty sitemap.
TypeScript, changed-file ESLint and 17 document and related-article tests passed.

The follow-up visual check found an 81px header offset on standard covers.
The shared article header now starts transparent, changes at the measured
header height and returns to transparent at the top. Verified at 1440, 820
and 390px with all three references, a temporary standard layout fixture and
the full-page private preview. There was no change to hero geometry on scroll.

The live listing and public API showed მედიტაცია for all three articles.
The local published revisions have no category IDs and refer to inactive
legacy labels. Only ყველა სტატია is therefore expected locally. In-memory
fixtures with active IDs and a matching active legacy label reproduced the
live filters and card labels. No taxonomy, publication or indexing data changed.

### Future release and rollback

No schema migration, new SQL grants or data conversion are needed. Existing
post status stores `trash-draft` or `trash-published`. Only administrators
can trash or recover. The essential introduction remains protected. Existing
version checks, revision references and the transactional IndexNow queue apply.
Keep the local queue disconnected from external delivery.

Before a separately approved release, verify the real anxiety draft read-only,
teacher-linked identities and custom hero presets against an authorized copy.
Run the normal release checks and deploy compatible readers and writers together
before using the new fields. Avoid mixed versions. Older strict readers may reject
verticalAlign or empty descriptions, clamp overlays, or ignore focus. Old admin
code lacks trash safeguards. If rollback is needed, pause edits and retain a
compatible reader and trash guard, or use verified compatible publication
pointers from backup under change control. Preserve drafts and every revision.
Never bulk restore trash or run the old hard-delete action.

## Session release — 30 December 2026, Asia/Tbilisi

Deployed `8bb0f146e8eb0cbdef5bc976dee2d7436647046a` on
`reconcile/azure-sql-blob` with one primary build and one ZIP submission.
Evidence is under `%LOCALAPPDATA%\learnTM\prelaunch\sessions-media-20261230`.

| Identifier | Value |
| --- | --- |
| Next.js build | `upTCJP-dkgCQXdmhyq2zC` |
| Azure deployment | `5bf47790-b3f0-4d01-96e8-2629fba1f88f` |
| ZIP SHA-256 | `eecaf4bf75a39aef53794e51d93a64c918a32977bd2d27295e2cc9ca9ac7b680` |
| Manifest SHA-256 | `526117e66b1d51eaa3fe196d14d00bd4d75ea382f1b3b6f57197635f9d0726de` |

Azure SCM confirmed completion before local CLI polling ended. The established
staging checksum procedure synchronized 25 Next.js files and verified all
13,833 manifest entries, including 2,794 optimized dependencies. After verification
and before startup, the sole active administrator's generation advanced from 0 to 1.
The account stayed active. The stopped and started checkpoints matched across
27 tables except that counter and the worker heartbeat. Permissions, privacy
ledger, app settings, authentication configuration, identity and B1 plan matched.
Readiness returned 200 at 14:24:34 UTC after cold-start timeouts. Health returned
200. The 14:24 UTC IndexNow callback returned 503 during startup. The 14:25 and
14:26 runs succeeded. A post-start container sample showed 365 MiB available
with zero cgroup memory-limit failures.

The primary version uses the 304 MiB original inspection budget, pre-fork and
live reserve checks and sanitized failure events. Both favicon files returned
200 with the expected types and hashes under a Googlebot-Image user agent.
The canonical homepage declared one 192px PNG and the non-www homepage and icon
requests redirected to www. The 29 sitemap locations, crawler rules, linked data
and titles on five pages and published cover bytes matched pre-deployment checks.
Three article pages also passed canonical, indexing, author and Open Graph checks.
Search Console requires a one-time homepage inspection and indexing request by
an authorized operator. Search-result favicon display remains Google's decision.

The administrator signed in after revocation. Two further logout increments
advanced the counter to 3, with a subsequent successful login. Two 17,503,685-byte
PNG uploads at 14:33 UTC matched SQL manifest, Blob and HTTP original hashes.
Cloudflare initially redirected the 320px requests to the originals with error
9504. Rechecks returned HTTP 200 for both images as 320px WebP and 320px and
960px AVIF. Azure reported zero application 5xx responses during 14:33–14:36 UTC,
plan memory of 81–82% and a 363–379 MiB app working set. Sampled available
memory reached 299 MiB, so admission can still reject uploads during dips.

The 1,154,599-byte article fixture matched its Blob, SQL manifest and public
original. Its 320px WebP was 36,836 bytes. A saved-reference check found no
references before cleanup. The fixture row and Blob were removed. Both large
user PNGs are retained. The shared upload endpoint does not record which UI
initiated each request. On resumption, SCM still reported the deployment and
build above, health and readiness returned 200, and the four scheduled runs
at 14:43–14:46 UTC succeeded. The worker heartbeat was healthy. The primary
favicon is `https://www.learntm.ge/favicon.png` (image/png), with the browser
fallback at `/favicon.ico` (image/x-icon). Crawler checks used user-agent
strings. Google processing and actual Googlebot fetches remain unconfirmed.

### Post-release observations

The administrator reported a brief public 404 during logout. The public
App Service logout endpoint returned 200 anonymously. An internal Next.js
Server Component request for the same path returned 404 with the not-found
component. Next.js can internally fetch a same-origin Server Action redirect.
This routing mismatch likely explains the flash. An authenticated browser
trace was unavailable. For a future fix, keep the server-side revocation and
send the browser through a full-document navigation to App Service logout.

Cover framing uses CSS object-fit cover. At 1440×900 and 390×844 the live
blog listing used 24:17 and 16:9 respectively. Homepage cards used 16:10 on
both. All centered the image. Standard heroes use the saved vertical position
and responsive minimum heights. The measured public preset heroes were
1440×706 and 390×764 with individual horizontal focal positions. An isolated
layout using the deployed admin CSS and short text gave a centered 16:9
upload thumbnail and a separate 286×288 or 308×288 hero preview. The latter
uses the selected vertical position. Consider viewport-specific previews.
The original image bytes are preserved. These observations are diagnostic only.

Production SQL applied migration 19, `20261230000000_user_session_version`.
For fresh Azure provisioning run [session-runtime-grants.sql](../scripts/release/session-runtime-grants.sql)
as the owner immediately after the migration. It grants UPDATE only on
`dbo.users.sessionVersion` to `learntm_runtime_role`. Effective verification as
`app-learntm-prod-runtime` found exactly three writable user columns, namely
`lastLoginAt`, `updatedAt` and `sessionVersion`. Table-wide UPDATE stayed denied.
All eleven previous column checks matched, including password, role and
activation restrictions. The permission catalog gained one grant. Role
membership, protected rows and privacy ledger matched the pre-migration checkpoint.

## Administrator session recovery baseline — 30 December 2026, Asia/Tbilisi

Designated code rollback for the December 30 production release.
The recovery inputs come from the verified December 28 Linux build context at
`218965fd73f88eccb8185343ee02f7cadc383a09`. The four changed inputs are
`src/server/auth.ts`, `src/app/admin/login/actions.ts`, `prisma/schema.prisma`
and the additive `20261230000000_user_session_version` migration under `apps/web`.
The recovery version uses the previous 512 MiB original-upload admission rule.
Rolling back to it can bring back upload 503s under memory pressure. The 304 MiB
inspection budget, structured diagnostics and new favicon are in the primary ZIP.

### Qualified recovery ZIP

Use `%LOCALAPPDATA%\learnTM\prelaunch\security-recovery-20261230\web-release.zip`
for an approved code rollback after the session migration. One recovery build
produced build ID `F9FdPCM0FvxMbQX3TQL9g` with 13,833 files. Preserve the
adjacent manifest, `release-candidate.json`, `qualification.json`, frozen input
inventory and verification scripts.

| File | SHA-256 |
| --- | --- |
| web-release.zip | `e9cb5cfe971db868888fb9c70110a75198cf1863e1b2d46381b8d1e2046f3617` |
| release.manifest.json | `420a0799c6a771ad591e00c91f382a743f3112d0921780690b7ad454aecceaa6` |

The exported ZIP passed inventory, private-file and known-credential checks.
Local switching tests used primary source actions and the extracted Linux ZIP
with a shared synthetic signing key, simulated Azure identity and disposable
SQL Server database. The first startup returned 500 because the isolated test
environment lacked its private erasure directory. Provisioning the directory
allowed the same ZIP to start. Revoked legacy and versioned sessions remained
invalid. A current authorized session continued to work. The recovery login,
logout redirect to App Service, new login and denial of all four older sessions
passed. Primary source also rejected the session revoked during recovery.
The test database was removed. The production release verified application
revocation and reauthentication. Independent invalidation of copied App
Service sessions and a live production rollback remain unverified.

### Recovery conditions

1. Before a separately approved rollback, verify the recovery ZIP and manifest
   hashes, current SQL recovery point, privacy ledger and scheduler safeguards.
   Confirm the session-version migration is applied and all prior revocations
   are present. Keep the current SQL data, version counters and signing key.
2. Use the existing verified ZIP procedure. Preserve historical archives for
   evidence. The December 28 ZIP and its predecessor ignore session versions
   and can accept revoked sessions. Exclude both from rollback after revocation.
3. Verify health, readiness, scheduled jobs, authorized login, denial of old
   synthetic sessions and logout through App Service before closing recovery.
   Restoring an earlier SQL snapshot can undo revocations. Reconcile counters
   or revoke affected generations before reopening administrative access.

The migration initializes existing users at generation zero. A previously
issued session remains valid until its account generation advances or it
expires. Preserve the December 30 revocation and all later generation advances.
Never use exposed cookies for verification.

## Consolidated release preparation — 26 December 2026, Asia/Tbilisi

Awaiting approval. The December 23 checkpoint below remains the baseline.
The December 22 Peace correction and IndexNow activation are already live.
Supersede the Cloudflare opt-in instructions below with owner-approved automatic
public measurement, manual snippet mode only, no edge injection. Preserve GA4
off, origin restrictions, scheduler flags and receipts. Confirm the applicable
legal basis and publication date before activation.

1. Capture the approved tracked and untracked source together, including both
   route layouts, statistics directory, beacon, image helpers and tests. Exclude
   local secrets and evidence. Qualify one immutable ZIP after approval. No
   migration, seeding or media backfill is indicated.
2. Preserve the current ZIP and verify its digest against the December 22 record.
   Save encrypted settings including absent keys, reference URIs and slot flags,
   edge settings and current build ID. Check SQL point-in-time recovery coverage
   and the outstanding retention review. Retain original blobs and manifests.
3. Deploy with both new switches off. Allow for B1 restart and warm-up.
   Verify health, worker callbacks and admin authentication. Enable
   CLOUDFLARE_IMAGES_ENABLED=true and verify real same-zone delivery and original
   fallback. Use the three Cloudflare analytics settings below with the actual
   Tbilisi publication date after disclosure approval. Warn before each recycle.
4. Check a direct chapter reload, continuous navigation, ten-entry TOC toggle,
   blog entry/back, mobile chart, public beacon singleton and private exclusion,
   privacy page/modal and authenticated statistics including DB totals.
5. Application deployment supplies preset formatting support, responsive chart,
   hero and book layout. No approved production revision IDs or editorial
   payloads are identified here. Publish only separately approved text, emphasis,
   chart data or media selection edits. Compare reviewed baseline, current live
   revision and current draft per slug. Preserve both snapshots, IDs, version,
   slug and media references in protected storage. Stop on drift or unrelated
   drafts. Apply only reviewed deltas via the normal version-checked editor
   publication workflow, one article at a time. Record new IDs and verify public
   rendering. Never import the local database or bulk republish.
6. On failure disable affected flags and restore saved settings, including
   removing newly added keys. For incompatible editorial changes first restore
   prior published snapshots through version-checked revisions while the new
   editor is available, only if live and draft still match release receipts.
   Resolve conflicts manually. Restore the qualified ZIP if needed and verify
   health, workers and public pages. Keep privacy ledger and newer writes intact.
   Recover missing rows from isolated recovery copies only with separate approval.

## Project handover — 23 December 2026, Asia/Tbilisi

**Production origin restrictions are active. Reader navigation, Cloudflare
Images and Cloudflare Web Analytics are implemented locally and await release.**
This checkpoint records current status and supersedes outdated activation and
deployment status in the historical entries below. It reuses completed checks
and retained evidence. All historical documentation and pending work are preserved.

### Production and completed operational work

- The 22 December production checkpoint confirms build `bHz5PRKkPG0dSomTasbvL`
  on B1, one instance, including the IndexNow diagnostics and Peace image
  correction. The qualified ZIP is retained in
  `%LOCALAPPDATA%/learnTM/prelaunch/consolidated-activation-diagnostics-peace-20261222/`
  (SHA-256 `a357bd11310950f6432432381c59e7930d4f24b4137bf037d46c6902cdd1a447`).
  IndexNow activation succeeded on 22 December: 8 existing and 13 newly
  inventoried URLs accepted (HTTP 200, one attempt each), with unchanged
  original receipts and no replay on the next natural run. Both IndexNow
  activation flags remain enabled. A startup callback HTTP 503 recovered;
  intermittent cold-start latency remains a known B1 limitation. See
  `indexnow-reactivation-20261222/activation-final.json` in the same evidence root.
  GA4 remains inactive. The local GA4 initialization/withdrawal correction was
  qualified on 22 December with intercepted real Google-tag traffic; its
  implementation and previous privacy preparation are retained for future use.

- **Azure origin access, implemented 23 December:** subscription `learnTM Production`,
  resource group `rg-learntm-prod`, App Service `app-learntm-prod`. The main
  unmatched action is now `Deny`, with the following Allow rules:

  | Rule | Priority | Sources |
  | --- | ---: | --- |
  | `Allow-Admin-IP` | 100 | Existing administrator IP |
  | `Allow-Cloudflare-IPv4-1` | 200 | 8 official IPv4 ranges |
  | `Allow-Cloudflare-IPv4-2` | 210 | 7 official IPv4 ranges |
  | `Allow-Cloudflare-IPv6-1` | 220 | 7 official IPv6 ranges |

  All 22 ranges were fetched from the official Cloudflare lists at cutover.
  Public network access remains Enabled. SCM/Kudu independently retains
  `Allow-Operator-IP` (priority 100), unmatched `Deny`, and
  `scmIpSecurityRestrictionsUseMain=false`. Certificates and authentication
  configuration were preserved. The dependency review confirmed operator SCM
  deployment access, native health, and local loopback WebJob callbacks for
  meeting delivery, media and IndexNow; no further main-site exception was
  required. External direct-origin/default-hostname access now requires an
  allowed source. Keep public integrations on the canonical domain.

  Acceptance passed: apex HTTP 308 to canonical www, www HTTP 200, readiness
  and health HTTP 200 on both domains, Entra canonical callback and owner-confirmed
  administrator sign-in, native HealthCheckStatus 100, two natural WebJob
  successes, and HTTP 403 with Azure's forbidden-IP header from a non-allowed
  origin probe. No rollback was required. The complete range inventory and
  configuration backup are in
  `%LOCALAPPDATA%/learnTM/prelaunch/origin-lockdown-20261223T130509Z/`
  (`cloudflare-ranges.json`, `before-access.json`, `rollback-main.json`,
  `after-access.json`, `final-verification.json`). If critical access fails,
  restore the saved main-site rules and original unmatched `Allow` action
  using `rollback-main.json`, preserving independent SCM configuration, then
  verify the affected dependency. Keep the official ranges current using
  [Cloudflare's published IP lists](https://www.cloudflare.com/ips/).

### Local implementation and completed verification

- **Reader:** progressive insertion of adjacent chapter sheets, scroll anchoring
  and insufficient scroll range for a short final sheet could displace a direct
  chapter entry and make the visibility tracker select the previous chapter.
  The generic fix preserves the requested entry and internal jump destination,
  anchors layout updates immediately, supplies final-sheet scroll space and
  measures loaded chapters near the header. Reader state remounts on a different
  direct entry. Existing URLs, numbering, continuous scroll and separate Continue
  Reading remain supported. Targeted browser checks for chapters 1–3 and a
  future chapter passed with temporary local fixtures (local database has no
  published books); fixtures were removed. Production content acceptance awaits
  release.

- **Cloudflare Images Free:** same-zone transformations are enabled in Cloudflare
  with a 5,000 unique monthly transformation allowance. The application integration
  is opt-in. Eligible public uploaded static JPEG, PNG and WebP images use five
  fixed widths (320, 640, 960, 1280, 1920), scale-down, quality 90 and `format=auto`
  through `/cdn-cgi/image/`. Original high-quality Blob files, aspect ratio, alt
  text, SEO/OG originals, book illustrations and existing ready renditions are
  preserved. Private media, logos/icons, SVG, animated images and prepared static
  assets are excluded. Eligibility requires inspected dimensions of at least
  320 × 128, at most 100 megapixels/100 MB, and excludes logo/icon filenames.
  The source must be an eligible same-zone `/api/media/<id>` URL; local/Azure
  default hosts retain ordinary delivery. The shared image
  helpers and rich-content handler cover responsive `srcset`, including
  progressively inserted reader HTML, with `onerror=redirect` and one-shot
  application fallback to the original (including quota failure). The `edge`
  media state avoids redundant Azure rendition processing for eligible inspected
  uploads/pending rows; existing manifests and original files are retained.
  This delivery path also bypasses Next.js image re-encoding.
  Disabling the switch resumes ordinary delivery/processing. Older media without
  sufficient inspection metadata remains on the original path until inspected.
  Ten focused tests, TypeScript and live local browser checks passed, including
  mocked quota failure, original failure without a loop, late-inserted content,
  responsive selection and exclusions. Actual Cloudflare transformations, edge
  cache performance and monthly consumption remain unmeasured. Five widths
  mean about 1,000 distinct eligible images if every image uses all five widths;
  actual demand varies. Retain same-zone source restrictions, avoid arbitrary
  external sources and monitor direct transformation URL abuse and quota use.

- **Cloudflare Web Analytics Free:** official module beacon with the supplied
  site token, consented canonical public paths only. Admin, authentication,
  previews, private/unknown paths, unsafe queries and private same-site
  referrers are excluded. Existing
  Georgian policy/modal and consent UI now support the Cloudflare disclosure and
  separate version-2 consent with six-month expiry. Old GA4 consent does not
  authorize it. Singleton loading and document navigation at eligibility
  boundaries prevent duplicate beacons and private SPA collection; withdrawal
  reloads the document and cross-tab consent is respected. GA4 remains available
  but inactive. No custom events or manual pageviews were added. Nine focused
  analytics tests, TypeScript, local consent/browser checks and the real official
  beacon with intercepted collection passed. Modern Chromium recorded one
  pageview per public Next.js navigation and reader chapters 1–3. The documented
  History API fallback recorded reader entry only for continuous chapter changes
  using `replaceState`; older browsers therefore undercount chapter-level views.
  Public boundary navigation and withdrawal passed; temporary fixtures were
  removed. No live analytics data was submitted. See
  [Cloudflare SPA tracking](https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/).

### Pending working tree and configuration

Branch `reconcile/azure-sql-blob`, HEAD
`d20cb0d644936b82342c2bcb38e206b5e01fce8b`. The current tracked and untracked
local changes constitute the next release source. In addition to the reader,
image and analytics changes above, preserve earlier pending article preset
emphasis controls (`plainTextFields`, editor, rendering, validation and focused
test), mobile insomnia chart width and book-description collapse correction,
GA4 runtime/policy fixes and the previous action-plan update. Review those
existing edits with the new work during release preparation. In particular,
include these six untracked implementation/test files under `apps/web/`:

- `src/app/(reader)/layout.tsx`
- `src/components/public-media-images.tsx`
- `src/server/cloudflare-images.ts`
- `src/lib/analytics/cloudflare.ts`
- `tests/cloudflare-images.test.ts`
- `tests/cloudflare-analytics.test.ts`

New runtime settings for the future deployed release (leave inactive until the
applicable activation is authorized):

| Variable | Activation value |
| --- | --- |
| `CLOUDFLARE_IMAGES_ENABLED` | `true` for eligible edge media delivery and worker coordination |
| `CLOUDFLARE_ANALYTICS_ENABLED` | `true` for Cloudflare analytics |
| `CLOUDFLARE_ANALYTICS_ACTIVATION_APPROVED` | `true` when approved |
| `CLOUDFLARE_ANALYTICS_POLICY_PUBLICATION_DATE` | Actual publication date, ISO `YYYY-MM-DD` in Asia/Tbilisi |

Keep `ANALYTICS_ENABLED` and `ANALYTICS_ACTIVATION_APPROVED` unset/off for GA4;
its existing date and reviewed/conversion path settings remain documented below.
Keep `INDEXNOW_ENABLED=true` and `INDEXNOW_ACTIVATION_APPROVED=true` with the
existing key and scheduler. Cloudflare analytics requires production mode, both
flags and a valid, non-future publication date. Select manual JS Snippet
installation in the Cloudflare Web Analytics dashboard and disable automatic
injection so consent and routing remain under application control. For Images,
retain same-zone sources and restrict permitted sources to the public media
paths on the two zone hostnames where supported. No new secrets, infrastructure,
paid plan or database migration is required. Neither new application integration
has been activated in production.

### Deferred work and next authorized session

1. WAF review is complete; no WAF changes were applied. Proposed Free rules
   block external `/api/internal/` and development-only paths
   `/api/admin/calendar-test/`, `/admin/calendar-test` and
   `/api/admin/workspace/start`, and reject invalid-origin/content-type POSTs
   to public forms.
   The single proposed rate rule covers `/api/meetings/register` and
   `/api/corporate-inquiries`, excluding verified bots, at 15 requests per IP per
   10 seconds with 10-second mitigation. Preserve login/MFA, normal readers,
   crawlers, media, health and automated jobs. Apply only on separate approval.
2. Preserve and review the complete working tree, then qualify a consolidated
   release when authorized. Reuse completed targeted evidence; check only
   release-specific and affected behavior. The old Azure media post-admission
   deferral cause remains unknown; edge delivery still needs live acceptance.
3. After authorized deployment, separately enable Images and Web Analytics
   using the settings/dashboard choices above. Check real edge formats, caching,
   quota/fallback and consented analytics on canonical public pages (including
   reader chapters where the browser supports them). Disable the relevant flag
   on failure. The previous qualified ZIP and origin-access backup remain retained.
4. Keep GA4 activation deferred and preserve IndexNow's successful scheduling
   and receipts. Continue existing monitoring and outstanding retention/recovery
   tasks in the historical plan, including the 24 December backup retention review.

Local browser verification last used the host Next.js development server at
`http://localhost:31997` with SQL Server and Azurite in Docker. Resume via
`powershell -ExecutionPolicy Bypass -File .\start-dev.ps1` if needed; preserve
local data and media and keep credentials in ignored `apps/web/.env`.
This handover itself is documentation only. No audits or tests were repeated,
and no code, build, deployment, commit, production configuration or data was changed.

## GA4 activation preparation - 21 December 2026

**Prepared locally; activation and account changes remain pending.** Reuse
the existing `learnTM.ge` web stream, measurement ID `G-6CXE9788B9`, owner
approved privacy wording, six-month consent, and Basic Consent Mode. Retain
the prior policy, consent/browser and mocked tracking qualification, including
zero Analytics requests before consent and the disabled advertising signals.
The deployed ZIP already contains the measurement ID and server-side runtime
activation flags/allowlists. There is no need for another tag, integration,
account, dependency or analytics-specific infrastructure.

The approved policy had the same embedded 22 November date as the inactive
policy. Corrected locally: the production provider and both policy interfaces
now share the existing approval flags and a valid actual publication date from
`ANALYTICS_POLICY_PUBLICATION_DATE` (ISO `YYYY-MM-DD`, Tbilisi date). The approved
Georgian text changes only at its date line. Missing, invalid or future dates
keep production inactive. The original inactive text/date and development
preview remain available. Four targeted activation/policy tests and TypeScript
checking passed. The running host development policy page returned HTTP 200,
displayed the unchanged preview date and contained no external Analytics tag.

**Next release:** include this small date correction alongside the committed
IndexNow scheduler diagnostics and undeployed Peace image correction in one
qualified build. Once that artifact is deployed, GA4 activation itself uses
runtime App Service configuration, including the actual publication date;
it does not require another build. Leave all activation settings unset/off
during preparation and deployment qualification.

Prepare the following for a separately authorized activation window:

- `ANALYTICS_ENABLED=true`, `ANALYTICS_ACTIVATION_APPROVED=true`, the actual
  `ANALYTICS_POLICY_PUBLICATION_DATE`, and explicitly reviewed JSON arrays for
  `ANALYTICS_REVIEWED_PATHS` and `ANALYTICS_CONVERSION_PATHS`. A conservative
  initial pageview scope for confirmation is `["/about","/books"]`, based on the
  retained public sitemap and general educational page source. Start with
  `[]` for conversions until the separate form-context/payload check passes.
  Review expansion and consented key events on the two existing meeting and
  corporate success paths at activation. Keep health/sensitive content,
  private/preview/admin routes, query strings and fragments outside collection.
- Reuse owner-confirmed 14-month event/user retention, reset disabled, saved
  DPA and Primary Contact, disabled advertising/data-sharing and granular
  data options. Verify only previously unconfirmed saved settings and the
  internal-traffic identification/filter in Testing mode. Preserve the existing
  unaccepted Google User Data Collection Acknowledgement until its established
  owner/disclosure requirements are satisfied.
- Retain explicit application pageviews with `send_page_view:false`; ensure
  enhanced-measurement history pageviews are off. Site search/form interactions
  remain disabled. Verify safe automatic-event payloads or disable the relevant
  outbound-click/download/video/scroll feature before enabling collection.
  Qualify the actual consented Google requests, duplication, withdrawal and
  successful-event/key-event behavior in the authorized activation window.

GA4 and IndexNow stay inactive. No production or Google account settings,
build, deployment or live analytics collection were changed in this checkpoint.

## Undeployed Peace gathering image correction - 21 December 2026

The Peace page's Hyderabad group photograph now uses a native-resolution,
lossless WebP source asset in the development branch. The 19 December
production release used lossy responsive variants. The existing local
correction retains the dense photograph's decoded pixel detail by selecting
the full-resolution asset directly, including on cropped and high-density
displays. The original PNG remains preserved. The image preparation script
reproduces the lossless WebP, and the responsive manifest excludes the six
superseded gathering variants.

The prepared asset is 3,313,248 bytes and the original PNG is 4,517,089 bytes.
The full-resolution selection increases the transferred payload compared with
the previously deployed responsive variant. The six superseded source inputs
remain in the qualified-release commit history and in ignored local storage.

**Deployment status: pending.** This correction is committed separately from
the qualified release source. No new tests, build, deployment or production
change was performed as part of the Git consolidation.

## IndexNow activation attempt - 21 December 2026, Asia/Tbilisi

**Activation acceptance remains open. The two activation flags were restored
to their original absent state after a failed production verification.**
The 19 December deployment artifact remained in place. Both production
readiness and health initially returned HTTP 200. The canonical public
verification file returned HTTP 200 with exactly the configured 32-byte key.
The live sitemap contained 21 distinct eligible canonical URLs. The existing
SQL outbox contained eight eligible pending publication notifications, each
with zero attempts. The other 13 URLs were identified for a one-time
insert-if-absent inventory after the first successful scheduled batch.

At 17:31 UTC, the two IndexNow flags were enabled. Comparison of all other
App Service settings confirmed identity with the baseline. GA4 remained
inactive. The deployed ZIP and the live scheduler file contained the
IndexNow callback and the minute schedule. The two isolated scheduler tests
and all ten discovery tests passed.

The eight notifications remained unclaimed during several healthy meeting
heartbeats. SCM access timed out or returned HTTP 503. A controlled restart
was followed by prolonged readiness timeouts. A subsequent stop/start
returned readiness HTTP 200, but the scheduled 17:41:08 UTC run recorded
an IndexNow worker failure at 17:41:21, during the application warm-up.
Azure recorded startup completed at 17:41:34. Subsequent health and signed
callback requests timed out. The exact callback failure remains unconfirmed.
The SCM command environment had both activation flags true. No IndexNow
response code or successful remote submission was recorded.

The activation flags were removed, and comparison confirmed every original
App Service setting was restored. The eight original queue rows, including
generations, attempts and timestamps, matched the baseline exactly. The 13
missing URLs were never inserted. No rebuild, deployment, schema or
permission change, or GA4 activation occurred.

**Production recovery.** Readiness and health returned HTTP 200 after the
rollback at 17:46 UTC. Healthy meeting-worker heartbeats were observed at
17:47:05 and 17:48:48. One later sequential acceptance request timed out.
Following that exception, readiness and health returned HTTP 200 on both
public hostnames and the canonical homepage returned HTTP 200. Intermittent
SCM access and public request latency remain unresolved.
The B1 plan reached 100% CPU and 81% memory during the 17:25-17:49 UTC
observation window. These metrics do not identify the callback failure.

**Targeted evidence review and local correction.** The scheduled invocation
started at 17:41:08 UTC, after the platform startup probe succeeded at
17:40:50 and before the site finished starting at 17:41:34. The IndexNow
failure at 17:41:21 and unchanged queue establish that no claim was
committed. The generic WebJob error concealed the HTTP status or transport
failure category, so the underlying callback failure cannot be established
from the retained evidence. The warm-up timing alone is insufficient to
confirm its cause.

The confirmed diagnostic defect is corrected locally in the existing
IndexNow scheduler. It now reports configuration failure, callback HTTP
status, timeout or transport failure using fixed messages without credentials
or response bodies. The original single callback, timeout, activation gates,
queue and generation-safe processing are preserved. Four isolated scheduler
tests and ten discovery tests pass, including single-attempt HTTP and
transport failure checks. A synthetic timeout also reports one callback.
No activation, production action, rebuild or deployment was performed.

**Remaining work.** Investigate the scheduler callback and platform
availability using retained operational evidence, then qualify a successful
scheduled IndexNow response before inserting the 13 absent eligible URLs.
Preserve generation-safe coalescing and verify a subsequent natural
scheduler tick leaves sent rows untouched.

Private operational evidence is under
%LOCALAPPDATA%/learnTM/prelaunch/indexnow-activation-20261221/, including
the baseline, activation/rollback settings verification, and unchanged-queue
reconciliation.

### Follow-up on the post-admission media deferral — 19 December 2026

Targeted inspection of the recorded acceptance and retained logs confirms
that the fixture passed admission and was claimed on the 12:42 scheduled
invocation. It was first observed processing at 12:42:08 and first observed
deferred at 12:42:38. No renditions were published. The original was the
same hash-verified 473,329-byte JPEG qualified locally.

The deployed source maps upload rejections 413, 415 and 422 to deferred,
including inspection or rendition RSS-cap rejection, native child nonzero
exit and deadline expiry. A pre-child memory rejection returns the row to
pending, and an in-flight available-memory reserve rejection maps to failed.
The observed deferred state therefore does not establish a reserve or
admission failure. The approximately 30-second interval between state
observations is compatible with the inspection deadline but does not time
the inspection itself.

The encrypted startup log's last timestamp is 12:37:43, before insertion;
zero timestamped entries cover the fixture interval. Application filesystem
logging is off and the individual WebJob history has expired. The recorded
WebJob success covers the asynchronous callback acknowledgement. SQL Query
Store has automatic capture with 60-minute intervals and retains only an
aggregated media select for the relevant window. No per-child exit cause,
RSS sample, or deadline marker survives. The recorded 12:42 plan metric was
14% CPU and 79% memory; neither identifies an encoder failure.

The exact cause of the post-admission deferral remains unconfirmed. No
timeout, memory limit, decoder setting or retry behavior was changed. A
future authorized observation would need a stage-specific terminal reason
from the worker, including inspection versus rendition, child exit,
deadline or RSS cap. Existing quality, original files and safeguards remain
intact. No repeated encoding, build, deployment or production change took
place during this follow-up.

## Production deployment — 19 December 2026, Asia/Tbilisi

**Build `KVAMCEOO822vhU7mawziY` is live. Static-image acceptance passed.
Automatic media acceptance remains open.** The exact approved ZIP and
rollback ZIP checksums matched. Azure deployment
`12a3edea-d78f-4ee8-947b-9c434eac51c9` completed using one controlled stop,
one deployment with restart disabled and one controlled start. The established
manifest synchronization corrected 36 `.next` files. All 13,832 files and
2,794 compressed root dependencies matched, with zero remaining mismatches.

Privacy maintenance succeeded at 12:37:36. Public readiness returned 200 at
12:38:13. The first homepage acceptance request returned HTTP 500 at
12:38:26, retained as a startup exception. Subsequent read-only homepage,
readiness and health checks on both hostnames all returned 200, with the
new homepage image present. Availability recovered without intervention.
Natural 12:40 and 12:41 WebJob runs matched healthy SQL heartbeats. The
release-window metrics recorded three HTTP 5xx responses, up to 96% CPU
and 83% plan memory. Their individual causes were not established.

### Single controlled production media check

The production baseline contained one already-ready original, which was
preserved. One owned, unattached, previously locally qualified 1500 × 1000
JPEG was inserted as pending at 12:41:17. The 12:42 WebJob completed
successfully. The fixture entered processing at 12:42:08, confirming that
the revised memory admission gate allowed processing. It entered deferred
at 12:42:38 with zero published renditions. The exact subsequent processing
condition remains unconfirmed. No timestamped admission diagnostic was
captured during the fixture window. The startup log also contained historical
memory-skip lines that cannot be correlated with this test.

The guarded cleanup removed the unattached deferred fixture and its single
ETag-matched original Blob at 12:42:47. Their absence and the empty rendition
prefix were verified. There was no second encoding attempt or forced worker
execution. A pending-to-processing transition establishes admission, while
successful encoding and publication remain unaccepted.

### Static-image production acceptance

Desktop (1440 px, DPR 1) and mobile (390 px, DPR 3) browser checks covered all
five homepage tabs, the library and all three current blog photographs.
Desktop checks covered all five individual benefit pages, all-benefits
imagery, the Peace gathering and Brain Function portrait. The article hero
was verified at both widths. All 35 measurements across 14 pages matched
prepared assets in the approved manifest and one-year immutable cache
headers. Eleven reused resources transferred zero bytes.

| Image | Previous payload | Prepared payload | Measured transfer duration |
| --- | ---: | ---: | ---: |
| Homepage, desktop / mobile | 1,312,786 B | 154,096 B | 1,443 / 521 ms |
| Library, desktop / mobile | 2,960,285 B | 495,312 B | 223 / 242 ms |
| Heart photograph, desktop / mobile tab and blog reuse | 1,410,145 B original | 28,588 / 96,420 B | Zero bytes on blog reuse |
| Peace gathering, desktop | 4,517,089 B | 179,032 B | 198 ms |
| Brain Function portrait, desktop | 640,874 B | 116,186 B | 405 ms |

The 24 measured network image transfers took 107–2,215 ms; document
readiness ranged from 577–3,634 ms. These single browser passes establish
the payload and cache improvement, with variable server/network timing.
They do not establish a uniform end-to-end page speedup.

**Preservation and final availability passed.** Original hashes matched
existing Blob and both public URLs. Protected tables and the independent
privacy ledger matched the stopped checkpoint except the natural heartbeat.
All 18 migrations and SQL permissions were unchanged, all four Key Vault
references resolved, and Azure configuration and identity remained unchanged.
B1 remained at one instance, with GA4 and IndexNow inactive. Final readiness,
health and homepage requests returned 200. No rebuild, infrastructure
change, repeat deployment, rollback or second media test occurred.

**Next gate.** Investigate the post-admission deferral using retained evidence
before authorizing any further correction or production test. Preserve the
qualified original, image-quality settings, admission and runtime guards,
and historical startup/SQL exceptions. Private evidence is under
`%LOCALAPPDATA%\learnTM\prelaunch\consolidated-media-static-20261218\production\`,
including `production-acceptance.json`, `static-image-acceptance.json`,
`startup-homepage-exception.json`, `media-observation.json`,
`media-window-runs.json`, `media-fixture-cleaned.json`,
`protected-reconciliation.json` and encrypted snapshots.

## Consolidated media and static-image release — 19 December 2026

**Qualified locally before deployment.** One production build
completed at 00:00:27 Tbilisi. It includes the qualified B1 media admission
correction below, static-image improvements, and all prior approved application
changes. The deployment record above supersedes this pre-deployment checkpoint.

| Release identity | Value |
| --- | --- |
| Build ID | `KVAMCEOO822vhU7mawziY` |
| Exact ZIP | `%LOCALAPPDATA%\learnTM\prelaunch\consolidated-media-static-20261218\web-release.zip` |
| ZIP SHA-256 | `d2c816d17b57d0dc671e6dfc7f97e52397784795359306f14f4798ce27fadbc3` |
| Size and inventory | 197,524,120 bytes compressed, 13,832 files |
| Artifact manifest SHA-256 | `9126c9ab32590bf1a64fe7d2740592574a923d2406c585080c1def2b50f665af` |
| Frozen source SHA-256 | `88b7b72cb70c7548d3522010fb81b4248179043ace86391b93c37080a7f581ec` |
| Build inputs SHA-256 | `7b4d7ff8819480e5e334957f7cbd051ed71af9d905a1eb616f737ca8b845cf51` |

All five homepage benefit tabs used prepared assets on desktop and mobile.
All five individual benefit pages and the all-benefits page use prepared
heroes and feature photographs. The two remaining large raw photographs,
the Peace gathering and Brain Function portrait, have responsive derivatives.
The three current article photographs use the same prepared files throughout
homepage, listing, category and related article cards. Uploaded media retains
manifest-based delivery. All originals and prior hero assets match the
previous release hashes.

Production compilation, TypeScript, private-file and known-credential
inspection, native runtime verification, manifest and ZIP checks passed.
All 49 additional prepared images matched their source hashes in the archive.
The media worker sources match their previous pressure qualification, and
compiled diagnostics and the unchanged packaged minute WebJob were verified.
All 18 migration files match the deployed release.

**Automatic processing passed locally with the exact ZIP.** The main local
media table was empty, so the disposable local database contained two
pre-existing eligible fixture rows before application startup. Cold privacy
readiness passed in 35.697 seconds, including archive extraction. The
qualification used the established synthetic identity and local SQL/Blob
transport, a one-CPU cgroup of 1,749,999,616 bytes and zero swap.

| Scheduled local time (Tbilisi) | Available MiB | Pending JPEG | Legacy PNG |
| --- | ---: | --- | --- |
| 00:03 | 314.3 | ready | null |
| 00:04 | 250.9 | ready | null |
| 00:05 | 228.4 | ready | null |
| 00:06 | 332.8 | ready | ready |
| 00:07 | 330.9 | ready | ready |

The two below-threshold ticks deferred safely. After the first encode and
continued website activity reduced headroom, the test-only memory allocation
was recalibrated before the 00:06 tick. The packaged WebJob was run at minute
boundaries against the isolated app. Original and all rendition hashes
matched baseline, and the last admitted tick preserved both ready manifests.
Concurrent website traffic produced 457 successful requests, maximum 820 ms.
Peak cgroup memory was 1,552,166,912 bytes with zero memory-limit or OOM
events. The homepage prepared asset returned the expected byte length and
immutable cache header. The disposable database and Blob containers were
removed. GA4 and IndexNow were inactive.

**Pre-deployment instructions (historical).** Obtain approval for the exact ZIP. Follow the existing
production stop, deploy without restart, checksum synchronization, start and
essential acceptance sequence. Recheck the current and rollback artifacts,
protected state and existing settings. Preserve B1, privacy, original uploads
and the worker safeguards. No new migrations or repeat SQL sidecars are needed.
Production automatic-media acceptance remains outstanding until an authorized
natural scheduled test. No production changes or deployment occurred.

Evidence beside the ZIP includes `release-ready.json`,
`release-candidate.json`, `artifact-runtime.json`,
`packaged-safeguards.json`, `first-pressure-window.json` and
`release.manifest.json`. The source freeze contains the uncommitted
working tree at `0d726aa6e660f7485dcb7fa501a797216e18ddb2`; this
documentation update followed qualification.

## Local B1 media memory correction — 18 December 2026

Production diagnostics showed memory skips at 312–339 MiB available. The
previous 512 MiB admission and 256 MiB runtime reserve cannot accommodate
encoding at those readings. Earlier measurements included a 206 MiB
encoder peak for the acceptance photograph.

The local correction applies only to the bounded Linux server rendition
worker. Admission now requires 304 MiB, with a 176 MiB encoder RSS cap and
112 MiB live available-memory reserve. The remaining 16 MiB at admission
provides initial staging and scheduling headroom. Before each child starts,
the available-memory check requires its RSS cap plus the live reserve.
A pre-child memory rejection returns the unmodified original to pending.
An in-flight pressure failure retains the existing quarantine behavior.
The worker disables its Sharp cache and uses two malloc arenas and one
libuv thread-pool thread. Output settings, upload admission, original bytes,
input limits, host lease, deadlines and CPU priority are preserved.

In the local Linux measurement, the acceptance JPEG peak fell from 177.7
to 158.6 MiB. The five baseline inputs produced identical manifests and
rendition hashes with the tuned encoder. A subsequent qualification used
the current source worker and the previously qualified production website
runtime in one Linux cgroup limited to one CPU, 1,749,999,616 bytes of RAM
and zero swap, with disposable local SQL and Blob storage. Real allocated
memory reproduced the observed production headroom. Concurrent homepage,
blog, category and health requests ran throughout the encodes.

| Input | Starting available MiB | Lowest available MiB | Sampled child peak MiB | Concurrent requests |
| --- | ---: | ---: | ---: | ---: |
| Acceptance JPEG | 312.7 | 178.3 | 154.6 | 32 |
| 1414 × 1414 PNG | 339.4 | 220.8 | 155.0 | 9 |
| High-entropy PNG | 312.1 | 222.2 | 126.4 | 16 |
| Alpha WebP | 339.6 | 269.2 | 121.7 | 5 |
| Camera JPEG | 312.7 | 268.7 | 96.2 | 7 |

All five reached ready. Parsed manifests and the original and rendition
Blob hashes matched the untuned baseline. The complete runtime requests
returned 200, with a maximum latency of 1,105 ms. Cgroup peak was 1,563,308,032
bytes with zero memory-limit or OOM events. Focused tests passed for admission
below 304 MiB, continued original upload admission and singleton exclusion.
The stricter initial pre-child check safely deferred once at 291 MiB during
development testing. The final version uses the child budget plus reserve.
Owned disposable SQL and Blob fixtures were removed.

Evidence is in `%LOCALAPPDATA%\learnTM\prelaunch\media-memory-20261218\`.
This is local source qualification using a shared cgroup and existing compiled
website runtime. Production acceptance of the correction remains pending.
The deployed build, Azure B1 tier and configuration have not been changed.

## Production deployment — 18 December 2026, Asia/Tbilisi

**Build `a5kNh2UD2IVNITeB-sGOS` is live. Overall acceptance remains blocked
by automatic image processing.** The owner approved the exact ZIP identified
below. Its SHA-256 and the rollback ZIP hash matched before deployment. The
protected stopped checkpoint matched the baseline except for the natural
worker heartbeat. One stop, one ZIP submission with restart disabled and one
start were performed. Azure deployment `7130fbae-999e-4e20-acad-610eb7d82f22`
succeeded. No rebuild, repeat deployment, rollback or recovery was attempted.

The established checksum step synchronized 67 `.next` files from verified
OneDeploy staging. The local request timed out, but the original server-side
report confirmed all 13,786 files, including 2,794 compressed dependencies,
with zero remaining mismatches before start. The deployed build ID matched.
After Azure confirmed success and the app was live, only the lingering local
CLI waiter was stopped.

### Operational checks

- Privacy maintenance succeeded at 19:28:17. The platform warm-up probe passed
  and public readiness returned 200 at 19:29:06 after an initial 403 and
  connection timeouts during startup. All 18 public requests across both
  hostnames passed, including the homepage, blog and filtered category. Only
  `meditatsia` had published article membership. Empty categories stayed hidden.
- Natural 19:30 and 19:31 singleton WebJob runs matched healthy SQL heartbeats.
  A health request timed out while connecting. Subsequent read-only checks
  returned 200 on both hostnames. The release-window HTTP 5xx metric was zero.
- All 18 migrations, SQL permissions, protected content and the independent
  privacy ledger matched the stopped checkpoint after cleanup, excluding only
  the natural heartbeat. Original media hashes matched Blob storage and both
  public URLs. Configuration and identity were unchanged, all four Key Vault
  references resolved, B1 stayed at one instance and GA4 and IndexNow stayed
  inactive. No SQL sidecars or migrations ran.

### Single controlled image acceptance test

One owned, unattached 1500 × 1000 JPEG remained pending across 30 observations
from 19:31:59 to 19:36:53, with zero renditions. Five scheduled runs succeeded
from 19:32 through 19:36. The five-minute check failed at 19:37:03. At 19:37:10
the guarded cleanup verified the original hash and attachment status, removed
only the still-pending row and its ETag-matched Blob, and verified their absence
and an empty rendition prefix. No worker was manually triggered. Fresh checks
after cleanup returned 200 for readiness, health and the homepage.

**Confirmed diagnostic evidence.** The live application stream recorded
`media-worker-skipped` with `reason=memory` at 19:28:55, 19:29:03, 19:30:01
and 19:31:01. Available memory was 312, 339, 331 and 326 MiB respectively,
below the 512 MiB admission threshold. All four readings preceded insertion.
The startup log also contains the 312 MiB event. No timestamped skip was
captured during the fixture window. Memory admission is confirmed for the
earlier ticks and remains the leading explanation for this test. The exact
reason for each test-window skip remains unverified. Application filesystem
logging was off and no settings were changed.

**Next gate.** Review evidence before authorizing any further test, correction
or recovery. Preserve admission limits, originals and historical SQL exceptions.
Private evidence is in
`%LOCALAPPDATA%\learnTM\prelaunch\consolidated-20261218\production\`,
including `production-acceptance.json`, `manifest-repair.json`,
`before-test-media-stream-events.json`, `media-diagnostics.json`,
`media-window-runs.json`, `media-observation.json`, `media-fixture-cleaned.json`,
`protected-reconciliation.json` and encrypted snapshots.

## Pre-deployment qualification record — 18 December 2026

**Qualified locally before deployment.** One production build completed.
The deployment record above supersedes the earlier approval gate.

| Release identity | Value |
| --- | --- |
| Build ID | `a5kNh2UD2IVNITeB-sGOS` |
| Exact ZIP | `%LOCALAPPDATA%\learnTM\prelaunch\consolidated-20261218\web-release.zip` |
| ZIP SHA-256 | `799c0f7d4bac724d710a24b769bbf46d173d23feecc02d240586433db1a4800f` |
| Size and inventory | 189,962,713 bytes compressed, 13,786 files |
| Manifest SHA-256 | `9f51a56426ebf3ce648eb56e5225be2f2589aa0189c900ee1a31bc32f36e4385` |
| Source freeze SHA-256 | `030b2bfd49f3750b96f9681f20ac1e79995ca54159ef5042c06dce5e282ce59a` |
| Build inputs SHA-256 | `8b1a05f712c840c7418d582fbfd1b58b001d6928e3764c90bc6fb04c099b58e8` |

The freeze includes uncommitted work on `reconcile/azure-sql-blob` at
`0d726aa6e660f7485dcb7fa501a797216e18ddb2`. Preflight corrected the optional
CSS class type on the article heading before the single build. This plan update
followed qualification and is outside the build inputs.

The package includes article filtering with a persistent hero, server-rendered
category URLs, canonical metadata and automatic hiding of empty categories. It
also includes book layout and chapter counts, numbering and completion settings,
reader controls and dark text contrast, section 10 consent controls in the
approved analytics policy, and media admission diagnostics. The inactive policy
and analytics activation gates remain in force.

**Essential checks passed.** Frozen inputs, package inventory, ZIP integrity,
private-file and known-credential checks, native Sharp and Prisma/SQL runtime
checks passed. The compiled skip reasons and memory logging are present. The
encoder and three WebJob files match the deployed package. All 18 migration
files match. No new migration or repeat of the December 14 SQL sidecars is needed.

The first local runner used the wrong extraction directory and stopped before
application startup. After correcting the runner, the same ZIP passed on one
CPU with 1,749,999,616 bytes of memory and no swap. Cold readiness including
extraction took 21.257 seconds. Privacy ledger replay passed. Homepage, health,
blog and filtered category returned 200 with the expected listing and canonical
URLs. Peak memory was 668,823,552 bytes with zero limit or OOM events. Synthetic
identity and disposable local SQL and Blob storage were used and cleaned up.
Evidence beside the ZIP includes `release-ready.json`, `release-candidate.json`,
`artifact-runtime.json`, `packaged-safeguards.json` and `release.manifest.json`.

**Pre-deployment instructions (historical).** Obtain approval for this exact ZIP and the production acceptance
window. Recheck the hash, rollback ZIP `EWDogiiwS_izNWGDI1zxn`, protected state
and configuration before the controlled stop, deploy without restart, verify
manifest and start sequence. Preserve B1, warm-up, privacy and storage safeguards.
Keep GA4 and IndexNow inactive. Retain the previous stop and rollback conditions
and historical SQL timeout uncertainty.

**Production media acceptance remains open.** No encoding was forced. During
the next approved acceptance window, correlate natural ticks with
`media-worker-skipped` in application logs. Check `reason`, `availableMiB` and,
for low temporary space, `tempFreeMiB`. Admission runs before queue lookup, so
a skipped tick alone does not establish that an image was pending. The original
failure remains unresolved.

**14 December 2026 production checkpoint**, Asia/Tbilisi. Production then
ran consolidated build **`EWDogiiwS_izNWGDI1zxn`**; availability, privacy and
operational checks pass, but full production acceptance is **blocked** because
the controlled automatic-media fixture stayed pending for five minutes. See
the deployment checkpoint below. Previous build `CPSaLftOiQgimjY4DMyfY` and its
initial homepage timeout exception remain historical. Following the P0 startup incident, the preceding emergency
build is **`7Bgr7HXXftz-Qg0Mgsj8p`**, qualified ZIP SHA-256
**`553a3374174bfdd7a475c5023cd6794491cbd1a233154587cee7c834f6ef6370`**.
Its exact frozen source is now committed as
`0d726aa6e660f7485dcb7fa501a797216e18ddb2` on
`hotfix/production-privacy-startup-20261213`, directly after deployed base
`16f3eb0f2b8ade1c71e125a54218bee1acebe7ed`. This source commit was recorded
**after** qualification/deployment; no replacement build was made. The dedicated
branch is pushed and the local `reconcile/azure-sql-blob` checkout fast-forwarded
to the same commit, with unrelated pending work preserved and uncommitted.
The initial homepage timeout remains an explicitly accepted recovery exception;
current successful checks do not erase it. See the incident checkpoint below.
The preceding 9 December release was build `wt-qbBwY4B1ayIeouZgM3`; older
production/release labels remain historical. B1, identities, permissions, SQL,
Blob storage, privacy safeguards, and existing delivery gates were preserved.

**Approved deployment and scoped SQL changes completed; full acceptance blocked
at automatic server-side media processing. Further recovery actions stopped.**
Local implementation and focused verification are retained below. Related-article
ranking is retained. The operator Blob/tag grants and the newly approved two-column
media grant are applied; the existing offline-optimized item is preserved. The
workstation watcher is not running and is rejected as permanent automation.
Server automation is deployed and source-qualified for the bounded Linux envelope,
but its production encoding gate failed as detailed below. Large/unqualified
originals remain deferred. The initial frozen-input build and exactly one
owner-approved replacement build are complete; the exact replacement is deployed.
The new media acceptance blocker and historical timeout exceptions remain open.
External activation remains unapproved. See the
[implementation checkpoint](discovery-implementation.md) and the approved shared
[Georgian policy source](../apps/web/src/content/privacy-policy.ts). The earlier
[proposal](analytics-privacy-policy-draft.ka.md) remains historical. Preserve all
pre-existing pending work and the exact deployed startup hotfix.

### Consolidated deployment — 14 December 2026, 22:12 Tbilisi checkpoint

The owner explicitly approved the prepared two-column media grant, one-time
category reconciliation and exact qualified ZIP deployment. Build
**`EWDogiiwS_izNWGDI1zxn`**, SHA-256
**`20e62329c847e75380fde0c016ae47353ab460c753971df61ec8b3881a05a6a3`**,
is deployed and running. **Overall acceptance is not passed.** The earlier local
qualification remains valid evidence but does not establish Azure automation
success. No rebuild, commit, push, dependency/price/infrastructure change,
GA4/IndexNow activation or repeated recovery attempt occurred.

The protected preflight verified the current/rollback artifacts, both sidecar
checksums, existing B1/one instance, unchanged warm-up settings, 18 applied
migrations, no in-flight sends and original Blob hashes. One controlled stop
was submitted at **21:54:55 Tbilisi (17:54:55 UTC)**. The approved SQL sidecars ran
once: only `UPDATE(imageState,imageManifest)` on `dbo.media` was added to the
existing runtime role; broad media UPDATE/DELETE and original metadata updates
remain denied. The four approved categories are active/public; two legacy rows
remain inactive for historical references. All articles, tags, revisions, IDs,
aliases and other protected records were preserved. Category management remains
database-driven, with creating/editing new categories supported.

A reconciliation assertion initially compared SQL Server's fixed-width permission
code `UP  ` to `UP`. Read-only inspection confirmed exactly the approved two
columns, no removed/wider permissions and correct effective runtime boundaries.
Normalizing that operational comparison allowed read-only reconciliation to
complete. **Neither SQL sidecar was rerun.** This was a harness issue, not a
production permission violation or source correction.

The exact ZIP was submitted once with restart disabled. Azure deployment
`aceb7805-fac2-412f-92eb-e4f48dbfe258` completed successfully. The established
checksum completion step copied **63 `.next` files** from manifest-verified
OneDeploy staging; all **13,779** qualified files and **2,794** compressed root
dependency files were verified before start. No alternate artifact or code was
introduced. One controlled start was submitted at **22:01:06 Tbilisi**. Settings,
identities and B1 remained unchanged. A local Azure CLI status waiter continued
after authoritative SCM completion and was stopped locally; no deployment was
resubmitted and no production action was taken by that cleanup.

**Passed production checks:** independent privacy `maintenance_success` at
**22:03:13**, readiness 200/no-store at **22:03:51**, operational health 200 on
both hostnames and two natural successful scheduled WebJob executions. All 18
public checks across both hostnames passed: homepage, blog, books, article,
category, intro, robots, sitemap and readiness. Approved category navigation is
visible; blog sharing remains and intro sharing is absent; GA4 is inactive.
The first apex homepage completed in **2.361 s**, first article in **10.211 s**;
the corresponding later www article request completed in **0.764 s**. No new
homepage timeout occurred in this acceptance run. The earlier timeout exceptions
are retained. Available platform logs show startup-probe success and no detected
P2028, instrumentation-failure or OOM markers; application-level admission
diagnostics are not established by those logs.

**Failed gate, stop condition:** the only existing production media item was
already ready and was not reprocessed. To verify actual server encoding, one
owned, unattached, previously Linux-qualified 1500×1000 JPEG was uploaded to a
unique acceptance Blob and inserted as pending media. No existing original,
article, tag or reference was altered, and no local encoder/manual worker trigger
was used. Despite successful natural scheduled ticks, it remained **pending**
with zero renditions throughout the single five-minute observation. The bounded
acceptance failed at **22:09:53 Tbilisi**. Actual server encoding and ready reuse
are therefore **not accepted**. No processing was forced, safety guard lowered,
configuration changed, additional build deployed or restart/rollback attempted.
The app remained healthy; the prepared critical-failure procedure requires
preserving evidence and stopping before further corrective/rollback action.

The fixture was conditionally deleted only while still pending and unattached,
and its uniquely owned Blob was removed at **22:10:40**. Its intent/hash/failure
evidence is preserved privately. Reconciliation after cleanup passed: independent
ledger, erasure/withdrawal/receipt invariants, articles, 12 tags, 20 revisions,
existing media manifest/original metadata, all other tables except natural worker
heartbeat, and permissions are unchanged from the approved post-sidecar state.
Original Blob and both public original URLs retained matching hashes. No seeds,
production migrations or existing-media backfill ran.

**Resource evidence and uncertainty:** observed one-minute plan CPU reached
**96%**, plan memory **83%**; application working-set samples reached approximately
**382 MiB**. SQL samples peaked at CPU **2.1%**, data IO **0%**, log IO **0.11%**,
workers **3.33%**, sessions **1%**. The release-window 5xx metric total was one;
readiness polling observed a platform 503 during startup before readiness passed.
SCM-only probes showed about 293–309 MiB available memory and ample temp space;
they are **not confirmed measurements of the application process/cgroup**.
Resource admission is plausible, but the exact reason the image stayed pending
is **not confirmed**. Do not claim a driver, cache, disk or memory root cause from
these correlations, or treat successful WebJobs as proof that encoding ran.

After the failed gate, fresh read-only checks returned readiness 200 (**643 ms**),
health 200 (**226 ms**) and homepage 200 (**460 ms**). All Key Vault references
are resolved; Azure configuration differences are empty. Existing
`WEBSITE_WARMUP_PATH=/api/ready` and `WEBSITE_WARMUP_STATUSES=200` are unchanged.
GA4/IndexNow and out-of-envelope processing remain inactive. Existing images
continue through original/ready rendition delivery. The pipeline remains bounded;
automatic optimization cannot yet be promised for future uploads.

**Next gate:** review the preserved admission/scheduling evidence and obtain
application-container evidence for memory/temp/lease admission and the natural
media callback before preparing any demonstrated correction. No lowering limits,
force-processing, tier change, broad audit or repeat encoding attempt is approved
by this checkpoint. Any further code/artifact/configuration or rollback action
requires the next explicit direction. Preserve the unresolved historical concurrent
SQL uncertainty and previous release return conditions. Production evidence is in
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-final-corrected-20261214/production/`:
`production-acceptance.json` (passed=false), `critical-acceptance-failure.json`,
`protected-reconciliation.json`, encrypted protected/config/log snapshots,
`public-verified.json`, `workers-and-health-verified.json`, resource observations,
`media-fixture-cleaned.json` and `post-failure-availability.json`.

### Final consolidated release preparation — 14 December 2026

The owner initially approved **one** production build containing all completed pending
changes: bounded server media processing, related-article ranking, conditional
footer privacy settings, confirmed tag deletion, category updates and blog-only
sharing. Existing completed source/resource/privacy/visual evidence is reused.
GA4/IndexNow remain inactive; no new infrastructure, pricing or permission change.
Production data reconciliation and deployment still require approval.

**Category correction:** removed the four-name allowlist from validation, admin
forms/page, editorial options and public category resolution/navigation. Categories
remain database-driven, with arbitrary names and existing create/edit/retire,
slug-alias, version and publication safeguards. The four approved definitions now
live exclusively in the one-time local reconciliation script's data file, outside
application source. They are not an application enum or future category limit.
Existing local data has exactly four active categories: მედიტაცია, ცნობიერება,
აიურვედა, ვასტუ. Inactive historical rows/IDs are retained to preserve references.

The new focused local browser/SQL check passed: create a fifth arbitrary active,
public category through admin; see it in editorial options, listing cards,
navigation/filter; rename it through admin and see the published label/filter
update without changing its immutable revision. Owned fixtures were removed;
articles, revisions, original four active categories and IndexNow queue snapshots
were restored exactly. Initial local HMR requests retained the removed validation
message in a stale module; restarting only the host development server through
`start-dev.ps1` resolved it. The refreshed running pages passed. No production
restart and no database/media reseed occurred.

**Read-only production compatibility:** all **18** migrations are applied; none
pending and migration files match the deployed qualified source. Production has
four articles and six active/private categories, including the two legacy names.
Prepared `scripts/release/approved-categories.sql` will retain four active/public
categories and retire the other two without deleting articles/revisions/IDs.
It now stops if an unreviewed category name exists, protecting future admin-created
categories from accidental re-execution. It is a separately approved one-time data
sidecar, not startup code or a recurring migration. It has **not** run in production.
Existing category/tag grants are reused; the later effective-identity check below
supersedes the initial report's assumption that no new media grant was needed.
B1/one-instance evidence and privacy/startup
hotfix remain unchanged. Prior production homepage acceptance exceptions and the
original untraced concurrent SQL uncertainty remain recorded.

Release workspace/evidence:
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-final-20261214/`.
`category-verification.json` and `deployment-compatibility.json` record the new
checks. Source freezing, the one build, exact ZIP/hash/security/native checks and
minimal compiled runtime checks will be recorded here when complete. No release
readiness is claimed until those checks pass. Do not repeat the build on failure.

**Post-freeze correction and replacement approval:** the initial candidate
`XazLjezdBiVo7oeTiDsL8`, ZIP SHA-256
`a4533a6f126093b37465d937f4d47d5501e79dd8ce8ed713e256a8d9a5eae31e`,
is retained as **blocked**, not deployable. Its packaging, credential scan, native
dependencies, cold privacy initialization and compiled public/worker checks
passed independently of the known category display defect. The article detail
renderer still displayed the immutable revision's historical category label.
The local correction passes the already resolved current category as a render
projection; it does not modify stored revisions. Before/after running-page and
targeted TypeScript evidence confirms the correction. The owner explicitly
approved **one replacement build** after the first candidate's checks. No third
build is authorized. The corrected frozen inputs must differ only in that
article route's build input; documentation updates are outside the build inputs.

The first exact ZIP ran locally with one CPU and a page-aligned 1.75 GB memory
limit (1,749,999,616 bytes), no swap, synthetic identity/local storage transport,
and a disposable SQL database/Blob containers. Independent erasure-ledger replay
completed before readiness (19.001 s including ZIP extraction). The homepage,
health, robots, canonical-host sitemap, blog/category/article routes returned
200. Dynamic categories, related section, inactive analytics and blog-only
sharing were checked in the compiled artifact. Its actual packaged WebJob
acknowledged in **638 ms**, scheduled encoding after the response, published
ready renditions and served original/variant bytes with matching hashes and
immutable rendition caching. Container peak **776,048,640 bytes (~740 MiB)**;
zero OOM, kill or memory-limit events. The prior stronger source-level encoding
and concurrent-transaction qualification remains applicable and is not repeated.
Two harness assertions were corrected: localhost intentionally has an empty
sitemap, and Docker rounds memory limits down to a page boundary. These did
not require source changes or repeated encoding. The known category header
defect alone blocks this initial candidate.

Replacement workspace:
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-final-corrected-20261214/`.
After strict ZIP/source checks, perform only corrected article-header/cold
readiness/ready-rendition reuse checks; carry forward unchanged compiled worker
evidence. Keep production data, settings, build and B1 tier unchanged. Apply the
one-time category sidecar only with later explicit approval. Its isolated SQL
rehearsal preserved articles/revisions, produced four active/public categories,
and rejected an unreviewed future category without changing data. Sidecar SHA-256:
`70ed153c4de09ee56315a23dbc3434bbbc63094a44e66f8d08102787dccbcbbd`.

#### Qualified replacement and remaining approval gates

**Artifact qualified; production deployment remains blocked pending approvals.**
Build **`EWDogiiwS_izNWGDI1zxn`** completed at **15:35:50 UTC, 14 December**.
The initial candidate remains blocked and must not be deployed. Exactly two
builds were made: the initial authorized build and the explicitly authorized
replacement. No further build was made or is required for the prepared sidecars.

| Release identity | Qualified value |
| --- | --- |
| ZIP | `consolidated-final-corrected-20261214/web-release.zip` |
| SHA-256 | `20e62329c847e75380fde0c016ae47353ab460c753971df61ec8b3881a05a6a3` |
| ZIP bytes | 189,951,467 |
| Manifest | `release.manifest.json`; 13,779 files, 364,815,831 expanded bytes |
| Source | Frozen uncommitted `reconcile/azure-sql-blob` work; base HEAD `0d726aa6e660f7485dcb7fa501a797216e18ddb2` |
| Source-freeze SHA-256 | `ab5ef7346e81dc71f5c2824a541a107d7930c4e1b9a8290a437dd86125dcdebf` |

All source/build inputs matched their freeze at qualification; the only build
input changed from the blocked candidate was the corrected article route.
Compile, TypeScript, 43 static pages, standalone/private-file checks, native
Sharp/Prisma loading, ZIP inventory/checksum and known-credential scan passed.
The WebJob, media API route/trace, encoding worker, traced packaged dependencies
and 108 Sharp/native files are byte-identical across candidates. The completed
first-candidate encode and prior combined Linux/SQL source qualification are
therefore reused; no second encode or repeated broad/visual suite was run.

The replacement exact ZIP passed cold startup/readiness and privacy replay
idempotence in the same one-CPU, 1.75 GB/no-swap disposable Linux environment.
Readiness took **20.799 s including archive extraction**. First homepage 200 in
**1.071 s**, health 200, corrected article 200 and arbitrary category page 200.
The actual article header uses the live category while the stored revision
retains its old label. Blog sharing remains present. Ready renditions and original
bytes/URLs/manifest were reused unchanged, with verified hashes and immutable
rendition caching. Peak container memory **777,330,688 bytes (~741 MiB)**;
zero OOM, kills or memory-limit events. These are local synthetic-identity/storage
transport measurements, not Azure performance or managed-identity acceptance.
The owned runtime container, disposable database and two Blob containers were
removed; main development database/media and pending work were preserved.

**Actual permission blocker:** read-only impersonation of the existing production
`app-learntm-prod-runtime` identity confirmed media SELECT=1, but UPDATE on
`imageState`=0 and `imageManifest`=0 (table UPDATE/DELETE also 0). Original uploads
can still insert; the new server worker cannot claim/complete jobs without these
two column permissions. No permission was changed. Prepared
`media-runtime-column-grants.sql` in the corrected release workspace grants only
`UPDATE (imageState,imageManifest)` on `dbo.media` to the existing
`learntm_runtime_role`, with production/identity/schema guards, a transaction and
effective positive/negative boundary checks. SHA-256:
`defe7e1106b80e9451f72ad26ba40249d275116c7e1c6523d9a3cf376e5e69e0`.
The exact sidecar, with only its database guard substituted, passed in the owned
disposable SQL database: runtime two-column update succeeded and rolled back;
full-table UPDATE, original blob-name/size updates, DELETE, migration writes and
DDL remained denied. This is a **new scoped approval requirement**, separate from
the already applied operator Blob and tag DELETE grants. The earlier compatibility
report's `newGrantsRequired=false` assumption is superseded by
`effective-media-permissions.json`; it was not an effective media-write check.

**Precise next steps:** obtain owner approval for the two-column grant, reviewed
one-time category reconciliation and this exact ZIP deployment. There are **no
pending schema migrations** and no required Azure setting/tier/infrastructure
change. Use the prepared `production-release-sequence.md`: fresh protected/drift
checkpoints, one controlled stop, approved guarded sidecars before the new worker
starts, exact ZIP deployment without restart, one start, then privacy/readiness,
both-host public/category checks, exact build, two natural worker executions,
resource/SQL monitoring and protected-state/original reconciliation. Existing
`WEBSITE_WARMUP_PATH=/api/ready` and `WEBSITE_WARMUP_STATUSES=200` stay unchanged.
Stop and preserve evidence on any critical acceptance failure before further
recovery action; retain the previous compatible artifact and additive data.
Existing-media backfill stays a controlled resumable single-item post-deployment
operation; ready images are skipped. Out-of-envelope processing remains disabled
or deferred, original upload capabilities/quality remain intact, and GA4/IndexNow
stay inactive. Historical homepage timeout exceptions and untraced concurrent
SQL-trigger uncertainty remain; passing checks do not establish permanent
concurrency safety or remove production acceptance requirements.

Evidence in the corrected workspace: `release-candidate.json`,
`release-ready.json`, `artifact-runtime.json`, `replacement-input-comparison.json`,
`packaged-worker-comparison.json`, `effective-media-permissions.json`,
`media-permission-sidecar-qualification.json` and the release manifest. The final
plan update is documentation-only after source qualification; it does not alter
the qualified executable inputs. No commit, push, deployment, production data
write, grant, configuration change or restart occurred during this task.

### Server implementation and missing Linux encoding qualification — 14 December 2026

**Completed locally; no build, deployment or production changes.** This supersedes
the missing bounded-encoding qualification and workstation operating model in the
checkpoint below. Existing uncommitted work, original-upload capabilities and
quality recipes are preserved. The implementation reuses the existing Azure
WebJob, media table, managed identity/storage transport and immutable rendition
pipeline; no infrastructure, dependency, migration, permission or pricing change
is required by this source change.

- The existing singleton minute-by-minute WebJob signs an independent request to
  `/api/internal/media-renditions`. It works with meeting delivery and IndexNow
  disabled, using the existing resolved `AUTH_SECRET` and a separate HMAC scope /
  60-second freshness check. Unsigned requests return 404. The optional
  `MEDIA_RENDITIONS_ENABLED=false` kill switch disables both trigger and endpoint;
  no new setting is needed for the future deployed code's default operation.
  No production settings were changed or switches activated here.
- The endpoint requires completed, healthy privacy initialization and acknowledges
  scheduling with **202** before running its awaited `after()` callback. A 202
  means scheduled, not successfully optimized. The WebJob request has a 20-second
  deadline; it does not wait for encoding and extend singleton execution across
  later meeting-delivery ticks. Processing does not participate in startup or
  readiness. Pending rows survive a browser closing or an application restart.
- Select one oldest pending/null-state item under the existing shared host lease,
  then claim it with a SQL compare-and-set to `processing`. Existing B1 has one
  instance; this is not a distributed/multi-instance worker claim. Ready records
  (including completed empty rendition sets) are never selected again. Immutable
  Blob writes and atomic manifest publication are reused. No long database
  transaction surrounds encoding.
- Resource bounds remain **one worker**, static **8-bit JPEG/PNG/WebP**, **4 MiB**,
  **2 MP**, **2048px edges**, **224 MiB renderer RSS**, **128 MiB renderer V8**,
  Sharp concurrency 1/cache 32 MiB, **90-second renderer / 10-second per-encode**
  deadlines. Original metadata inspection retains its separate 128 MiB ceiling.
  Both server children run at Linux nice **19**. Admission requires **512 MiB**
  available memory and **384 MiB** free temporary disk. During server processing,
  the parent stops a child if available memory drops below **256 MiB**. The
  170-second job signal also bounds download/encoding/publication; rendition
  uploads now respect that signal as well as their existing 60-second deadline.
- Admission contention/low memory leaves the row pending for a natural later tick.
  Known unsupported/oversized sources become `deferred` before download/decode;
  the inspector also checks actual depth/pages. Encoding failures do not loop:
  `deferred`/`failed` items need controlled review/offline processing. A process
  crash's `processing` claim waits through a **180-second new-process grace**, then
  is quarantined as failed, never silently re-encoded. Native children exit on
  unexpected IPC disconnect. This prevents automatic duplicate attempts after a
  crash; no claim of transactional exactly-once CPU execution is made. The existing
  offline tool can explicitly select deferred/failed items and excludes processing
  or ready items. It also claims its selected item atomically as
  `offline-processing`, so server and operator selection cannot encode the same
  pending item concurrently. The server does not quarantine that separate
  operator-owned state. An interrupted offline claim requires controlled review;
  it is not silently reclaimed. No workstation watcher is required or running.
- All original formats/security limits remain: **64 MiB streaming / 8 MiB multipart**,
  JPEG/PNG/WebP/GIF/single-page TIFF and existing supported 8/16-bit source bounds.
  Upload success persists original plus pending row independently of processing.
  Pending/deferred/failed browser-readable images keep original delivery; TIFF
  retains its existing placeholder/authenticated original until qualified offline
  conversion. Public requests perform no unbounded optimization. Original URLs,
  native-resolution/high-DPI candidates, lossless detail/alpha and photo quality 90
  recipes remain. Large/16-bit/TIFF rendering is **not enabled on B1**.

**Only missing Linux encoding contention qualification:** reused the existing
runtime image and real 1500 × 1000 JPEG fixture, with current source mounted
read-only. No image/application build. One CPU, **1,750,000,000-byte hard memory
limit**, no swap; touched resident application surrogate approximately **529 MB**,
with local SQL/Azurite outside the web budget as before. The full run completed
in **12.169 seconds**. Renderer interval **+12,959–22,693 ms** contained **four real
application transaction starts** (+13,059 / 13,068 / 13,090 / 13,235 ms). Registration
for the final seat, publication, independent-ledger replay and public catalog read
succeeded; the competing registration rolled back with expected capacity rejection.
No driver/transaction error was recorded. This sample does not permanently resolve
the original untraced concurrent `ENOTBEGUN` uncertainty.

Renderer peak **171.55 MiB**; whole-container peak **609.31 MiB**; minimum sampled
available memory **1059.62 MiB**; **zero OOM/max/kill events**. Original SHA-256 was
unchanged; useful 320px / 640px lossless variants were **72,364 / 258,364 bytes**,
with delivered hashes checked; larger candidates were omitted. Repeat discovery
skipped the ready record. Owned fixtures were cleaned and unrelated data reconciled
unchanged. Overall harness event-loop maximum **5.734 seconds** includes synchronous
resident-surrogate allocation/source loading; it is not a public-page latency
measurement. This is source/service qualification, not a new Next artifact or
actual Azure platform headroom/managed-identity acceptance test.

Focused new orchestration checks passed: real local SQL claims/deferred/failure
states, overlapping invocations admitting one item, low-memory pending preservation,
crash grace/quarantine without re-encoding, ready exclusion, separate HMAC validity/
expiry, independent WebJob dispatch with other workers off, and response-before-work
scheduling with privacy/not-authorized/disabled rejection. No second encoding run,
old qualification suite or individual visual comparison was repeated. Initial
browser launch found no matching bundled Playwright binary; reused installed Chrome
without installing dependencies. Live host HMR verification passed: **zero** sharing
buttons on `/blog/ra-aris-transtsendentuli-meditatsia`, **one** on
`/blog/meditatsia-uketesi-dzilistvis`; unsigned internal media POST returned **404**.
Sharing is now restricted to `kind=article`, explicitly excluding the introduction;
other evergreen pages do not receive the control. Existing share design is unchanged.

Evidence retained privately under
`%LOCALAPPDATA%/learnTM/prelaunch/server-media-20261214/`: `encoding-overlap.json`,
`queue-checks.json`, `scheduling-check.json`, `local-verification.json`,
`final-source-check.json` and the reused harness/source inputs. Focused TypeScript
diagnostics for the final changed source pass, along with worker syntax checks;
no old suite was repeated. **Next release conditions:** owner approval before any build
or deployment; qualify the resulting exact artifact/deployment compatibility, then
verify one actual supported admin upload reaches ready through the natural WebJob
using managed identity, original/hash preservation, ready reuse, unaffected natural
meeting executions and actual B1 admission/resource behavior. Under sustained low
headroom optimization may remain pending; do not weaken admission or increase tier
automatically. Prior production timeout exceptions, category source/data rollout,
other pending local work and GA4/IndexNow approval gates remain unchanged.

### Server-owned image automation requirement — 14 December 2026

**Historical blocker checkpoint:** bounded server implementation/encoding
qualification is completed above. Its full-original-range limitations remain.

The owner requires processing after successful admin uploads independently of the
owner computer, browser, Codex and CLI authentication. The workstation watcher is
**not an accepted permanent solution**. Read-only process inspection confirmed
that recorded PID **8784** no longer exists; its last recorded stderr is `Media
processing unavailable`. The exit time and underlying error are not established
by that generic message. It was not restarted; no process termination was needed.
The preceding successful backfill and ready rendition remain valid. Earlier
watcher activation records below are historical, not the current operating model.

**Focused findings:** both upload routes already persist the original and pending
media row before returning success. Their post-response processing is conditional
on `canProcessInApplication()`, which rejects production/App Service execution.
The existing scheduled WebJob runs every minute with singleton scheduling and
could initiate server work independently of a browser. However, moving the encoder
into that job does not isolate its resource cost: [Azure documents that WebJobs
share the plan's CPU and memory](https://learn.microsoft.com/en-us/azure/app-service/overview-hosting-plans).
Neither removing this gate nor relocating the workstation command into a WebJob
constitutes safe qualification.

**Actual limits and remaining uncertainty:** the qualified Linux renderer is
limited to static 8-bit JPEG/PNG/WebP, 4 MiB, 2 MP and 2048px edges, with one worker,
224 MiB RSS, a 90-second parent deadline and existing 512 MiB available-memory /
384 MiB temporary-disk admission. These are processing limits, never original
upload restrictions. Larger-source rendering is qualified only on Windows; the
earlier Linux RGB16 case timed out. The combined B1 cases qualified metadata
inspection (103.05 MiB peak), not rendition encoding alongside public/SQL/privacy
work. Last recorded production plan memory was 83%, CPU peaked at 98%; these are
historical coarse observations, not a current per-process headroom measurement
or proof that bounded encoding can never run on B1. They do not justify enabling
it. Fully automatic optimization of every previously supported original is
therefore **not qualified or implemented** on the existing server.

**Smallest next implementation/qualification boundary:** reuse the existing
pending/ready records, immutable rendition blobs and atomic manifest publication;
add an independently authenticated media task to the existing scheduled WebJob,
without coupling it to meeting delivery, public requests or startup readiness.
Before activating it, qualify bounded Linux encoding together with the website's
competing work and fail-closed admission. Claim one item across upload and worker
paths; reuse ready manifests, including empty completed manifests; do not retry
unsupported/failed encodes indefinitely or let a deferred item starve later work.
Prove crash cleanup/recovery and distinguish one completed publication from a
possible interrupted pre-publication re-encode. No claim of strict exactly-once
execution across crashes is made by the existing host lease. Inputs outside the
qualified envelope must retain their original and explicit deferred status; full
unattended coverage of those inputs remains a separate genuine qualification
blocker. Do not promise workstation preprocessing as fulfillment of this requirement.

No application code, deployed artifact, permissions, settings, resources or pricing
changed in this checkpoint. Encoding remains disabled on B1. Original upload
capabilities, quality recipes, URLs, ready manifests and privacy/startup safeguards
remain unchanged. No completed tests, image comparisons or production processing
were repeated. Private process/source-preservation evidence:
`%LOCALAPPDATA%/learnTM/prelaunch/server-media-20261214/checkpoint.json`.

### Approved scoped grants and production offline backfill — 14 December 2026

The owner explicitly approved **both scoped grants**. They were applied once on
14 December, without a build, deployment, production restart, schema migration or
application-setting change. Deployed build remains **`CPSaLftOiQgimjY4DMyfY`**;
B1, application identities, existing permissions and the independent privacy
ledger were preserved. This checkpoint supersedes the pending permission/backfill
labels in the historical local checkpoints below.

- **13:51–13:52 UTC:** add existing built-in **Storage Blob Data Contributor** to
  the already authenticated operator, scoped only to
  `stlearntmmedia/blobServices/default/containers/media`. Existing Reader and all
  prior assignments retained. Assignment ID:
  `7502d6b9-1c69-49c9-b88e-06f70fd18b81`.
- Apply the exact approved SQL sidecar SHA-256
  `207799b921584bf913b25438fcb7aabeec52fffefa700ea57c396a23a6e29e82`.
  The only SQL permission added is **DELETE on `dbo.editorial_tags`** for existing
  **`learntm_runtime_role`**. Effective runtime DELETE is **1**, database CREATE
  TABLE **0**, migration-history SELECT **0**. Existing grants and memberships
  preserved; no production tag or article deleted. SQL permission codes are fixed
  width (`DL  `); the verifier was corrected to trim that padding without repeating
  either grant. Encrypted checkpoints confirmed all protected data and the ledger
  unchanged.
- **13:53:50 UTC:** execute the existing explicit-ID, single-item offline tool for
  media `64bb058c-a8a9-4f62-b913-9912888cd68e`, using the approved CLI identity.
  Raster processing ran **on the owner Windows workstation**, not Azure B1.
  Source bytes/hash were checked against the qualified original before execution.
  Publish the complete beneficial manifest atomically: one lossless **320 × 487**
  WebP, **134,012 bytes**; omit the three larger variants. Original remains
  **1200 × 1825**, **284,984 bytes**, with unchanged hash/ETag/URL and metadata.
  The small candidate is **53% fewer bytes**; larger/high-DPI displays retain the
  original. Worker peak **145.47 MiB**, below unchanged 224 MiB ceiling.
- **13:55:41 UTC:** original delivery on both hostnames **200**, original hashes
  unchanged; rendition **200**, immutable caching and conditional **304**; actual
  books HTML contains the **320w rendition and 1200w original**. Readiness and
  health **200**. Protected reconciliation permits only the target media row's
  `imageState`/`imageManifest` and natural heartbeat to differ. All other tables,
  article/revision rows, SQL permissions after the approved grant, privacy ledger,
  application/web/auth settings, identities and B1 unchanged. No backfill retry.
  Accepted success cursor: `64bb058c-a8a9-4f62-b913-9912888cd68e`.
- **13:56:19 UTC:** start exactly one prepared workstation watcher, PID **8784**,
  hidden host process, one item per pass and 60 seconds between passes. It uses
  the existing pending/ready records and approved CLI identity; no new Azure
  infrastructure, credentials, background web job or production decoder. First
  verified pass found **zero pending candidates**, confirming the ready item is
  skipped. Source hashes match the qualified local operator path. Deployed
  BUILD_ID independently verified unchanged at **13:57:05 UTC**.

**Historical operating condition — superseded by the server requirement above:**
the owner workstation had to stay on and the Azure CLI
session must remain usable. Uploads remain successful with original delivery if
the watcher is off, authentication expires, or processing fails; the watcher stops
on error and requires review rather than automatic retry. It does not register
for Windows startup. Stop it while idle before editing the image pipeline/worker
source; do not start a second watcher. The PID/start time and private stdout/stderr
are recorded in the checkpoint below. This is workstation automation, not an
always-on cloud service.

**Remaining rollout:** the footer, category projection/selection and permanent-tag
delete UI source is still **local and undeployed**. The runtime DELETE grant is
ready for its later rollout; no production delete action was exercised. The
prepared four-category production data reconciliation remains **not executed**
and needs the separately approved source/data rollout. No production original was
deleted/replaced/recompressed. GA4/IndexNow and App Service rendition processing
remain inactive. Existing incident acceptance exceptions and SQL/resource return
conditions below are unchanged.

Private evidence:
`%LOCALAPPDATA%/learnTM/prelaunch/pending-finalization-20261214/production/`:
`grants-applied.json`, encrypted before/after protected snapshots,
`backfill-preflight.json`, `backfill-completed.json`,
`production-backfill-verification.json`, `watcher-started.json`,
`watcher-verified.json`, `approved-completion.json`. Rollback of the new permissions
would remove only the named new Blob assignment and REVOKE the new table DELETE
grant, with separate owner direction; original Reader permissions remain.

### Pending-task finalization — 14 December 2026

Historical local implementation checkpoint; subsequent owner-approved production
grants, first backfill and watcher activation are recorded immediately above.

No new infrastructure, dependency, production build, deployment, migration,
production data mutation, permission grant, Azure setting change or production
restart was performed. Existing local work and related-article ranking remain.
The following local corrections are **not** in build `CPSaLftOiQgimjY4DMyfY`.

**Images:** retain full-quality originals, immutable original URLs and existing
64 MiB streamed / 8 MiB multipart upload capabilities. The existing bounded
workstation processor now omits browser-readable renditions that are not smaller
than the original, plus unused full-size photo derivatives; original high-DPI
candidates remain. TIFF display conversion retains its existing guard. Ready
manifests are skipped, including completed decisions with no useful derivatives.
No quality reduction, additional compression recipe or runtime pool/timeout
increase. App Service encoding remains prohibited.

The existing single-item tool now has `--azure-operator` for the already
authenticated CLI identity and an opt-in `--watch` for sequential pending records
on the owner workstation. SQL tokens refresh per pass; connections close between
passes. A job remains bounded by the existing lease/RSS/deadline/admission checks;
failure stops without retry/cursor advance. Stop signals abort processing and
clean up owned temporary state. No new queue or cloud service. **Future automatic
optimization requires the authenticated workstation watcher to remain running**;
while it is off or access expires, uploads succeed with unchanged originals and
pending jobs. This does not promise unattended cloud operation. No production
watcher was started. Exact guarded commands and limits:
[media pipeline](media-image-pipeline.md#pending-local-finalization--14-december-2026).

Focused new local SQL/Azurite publication check passed: preserve the 284,984-byte
original WebP, publish only the **134,012-byte 320px** candidate, omit the three
457,752–1,295,718-byte candidates, retain native **1200px original** in `srcset`,
verify the delivered rendition hash, and skip repeat ready processing. Worker peak
**146.27 MiB**, below unchanged 224 MiB ceiling. The storage transport injection
uses the same immutable writes and atomic manifest publication. Owned fixtures
were removed and pre-existing local media reconciled unchanged. Original upload,
resource and visual-quality evidence was reused rather than rerun.
The actual operator path completed a **read-only production dry run** selecting
the known pending item. The previous authentication-path blocker is addressed;
actual Blob write permission remains unapproved. **No production item published.**

**Footer:** remove the unconditional privacy-settings control below the logo.
Use the same existing production GA4 activation/approval decision as analytics;
render the control alongside Privacy Policy and Terms only when active. Existing
consent persistence, withdrawal, version/expiry and cross-tab code are unchanged.
Live inactive footer verification passed; active/inactive gate checks passed
without enabling analytics or sending GA requests.

**Categories:** public catalog, listing cards and article reads now resolve current
category IDs/names/active state from taxonomy rather than stale revision labels;
matching handles UUID casing. Primary-category changes remove the previous
automatically included primary ID instead of silently retaining it as secondary.
No draft is exposed: article category-selection changes still require the existing
explicit publication step. Public/admin navigation and category creation accept
only **მედიტაცია, ცნობიერება, აიურვედა, ვასტუ**. Existing approved records keep
their IDs and URLs; unsupported categories are retired, not deleted. Articles and
immutable revisions remain untouched; no guessed reclassification or tag
assignment. Articles referencing only retired categories remain available in the
full listing until an editor selects/publishes an approved category.

Local transactional reconciliation produced exactly four active/public approved
categories and preserved all **four articles**. Empty approved categories remain
navigable and noindex until their existing content/SEO conditions qualify them.
Prepared production data payload **not executed**:
`scripts/release/approved-categories.sql`. It preserves article/revision rows and
historical IDs/aliases; future application rollout must approve/run this data
reconciliation, otherwise missing approved production categories are not fabricated
by public requests. This is not a new schema migration.

A controlled published fixture passed: listing category updates to the new
published selection; old filter excludes/new filter includes the article; previous
revision remains byte-identical. Fixture cleanup restored pre-existing posts and
revisions. Live navigation and editor options show exactly the four names.

**Tags:** small accessible × controls sit beside existing selectable tag labels
and on tag management forms. The × is a separate `type=button`, so it does not
toggle selection or submit an article. Native confirmation names the tag, states
that deletion is permanent and articles remain; cancel preserves the selection.
Authenticated deletion uses the same taxonomy lock order and optimistic version
check, deletes the tag and merged aliases atomically, and invalidates public/admin
views. Immutable article/book revisions are not rewritten; deleted historical tag
IDs resolve to no tag so articles remain readable/publishable. Cycle/depth failures
remain guarded. Concurrent form edits retain current selections when deletion
completes. Live cancellation/confirmed deletion and selection cleanup passed.
SQL checks passed for stale-version rollback, alias removal and unchanged article/
revision fingerprints. Only owned test tags were removed.

**Focused verification:** three new category/activation/stale-tag checks, updated
public-tag missing/cycle/depth checks, media publication/idempotency, live footer/
four-category/editor/tag confirmation checks, published-category filter fixture,
and real tag-deletion transaction checks passed. TypeScript checking passed after
correcting one operator-script optional-hostname type. Browser harness selectors
were corrected to await fetched options and select the actual category control;
the application API returned 200. The local development server was refreshed to
discard a stale render; no production restart. No completed general assessment,
resource load test, original-upload size test or visual comparison was repeated.
Private results: `%LOCALAPPDATA%/learnTM/prelaunch/pending-finalization-20261214/`.

**Required production approvals, not applied:**

1. Add existing built-in **Storage Blob Data Contributor** to the currently signed-in
   operator **only on `stlearntmmedia/blobServices/default/containers/media`**.
   Keep existing Reader/other assignments and all application identities unchanged.
   The prepared operator writes conditional rendition blobs, never deletes originals.
   Access supports the controlled first backfill item and opt-in future-upload watcher.
2. Grant only **DELETE on `dbo.editorial_tags`** to existing
   **`learntm_runtime_role`**, needed for the confirmed permanent-delete UI after
   its future deployment. Reviewed payload:
   `scripts/release/tag-delete-runtime-grant.sql`; rollback is REVOKE of that new
   DELETE grant. No DDL, migration-history or broader data permission.

Exact verified role definition, principal and scope are retained privately in
`permission-plan.json`; no token or credential is stored there. Request owner
approval before either grant. Later source/data rollout remains separately gated
by the explicit no-build/no-deployment instruction. The new homepage timeout
exception, B1 memory concern, original SQL concurrency uncertainty and deferred
GA4/IndexNow/Google validation conditions remain unchanged.

### Related-article correction and offline backfill — 14 December 2026

Owner authorized only the related-article correction and existing-media offline
backfill, with no new production build, application deployment or infrastructure.
The new local selector correction is **not** part of deployed build
`CPSaLftOiQgimjY4DMyfY`. All other pending local work and the deployed startup
hotfix remain preserved; no tags, categories or editorial records were assigned.

**Related selection:** shared tag count ranks first, shared categories (including
primary categories and legacy-label fallback) next, then publication date descending
and stable slug order. Include latest unrelated published articles after related
matches rather than discarding them. Exclude the current post/canonical URL and
deduplicate post identities and canonical URLs. Continue using the existing validated
published catalog; no draft query or metadata write. The existing carousel markup,
styles, responsive visible-card counts and total candidate behavior are unchanged.
Four focused checks passed for tag priority over category matches, latest fallback,
deduplication/current exclusion, untagged/legacy articles and input immutability.
The former discovery assertion that excluded unrelated fallback was updated to
the approved behavior; unrelated tests were not rerun.
The live page at
`http://localhost:31997/blog/meditatsia-uketesi-dzilistvis` returned 200 and its
two related-card links matched the newly ranked local published catalog in order.
An initially stale development render required refreshing only the host Next.js
development server through `start-dev.ps1`; the final live browser check passed.
Supporting local SQL/media were preserved, no seeds ran, and no production service
was restarted. HMR remains enabled. Evidence: `related-live-check.json` in the
private checkpoint directory named below.

**Production backfill discovery and blocker:** current authorized SQL operator
can select/update media. However, the existing operator's media-container data role
is **Storage Blob Data Reader**; its subscription Owner role has no Blob write
data action. Authenticated media-container HEAD succeeded. The prepared production
storage client uses App Service managed identity, which cannot be exported to this
workstation. The documented access prerequisite is therefore unmet. No account key,
new credential, permission change, managed-identity export, write probe or new
execution bridge was used to bypass it.

Discovery found **one** uploaded production media row, **zero** ready rendition
sets to skip: an existing **284,984-byte WebP**, **1200 × 1825** (2.19 MP).
Only database-backed media falls within this prepared backfill; static repository
artwork cannot be replaced through it without a separate application release.
Header-only inspection correctly deferred this input from the small 2 MP envelope.
The already qualified Windows-only large-source offline path then generated its
existing lossless detail recipe on the owner workstation, using the same bounded
worker and single-job lease. Encoding/download took **5.953 s**; worker peak RSS
was **144.15 MiB**, below the unchanged 224 MiB ceiling. No raster processing ran
on Azure B1, and no quality/compression recipe or original-upload limit changed.

| Prepared width | Bytes | Compared with original |
| --- | --- | --- |
| 320 | 134,012 | 47.0% (smaller) |
| 640 | 457,752 | 160.6% (larger) |
| 960 | 906,450 | 318.1% (larger) |
| 1200 | 1,295,718 | 454.7% (larger) |

**Do not publish that complete rendition set as an optimization.** The original
is already compact WebP; the lossless 640–1200 candidates would increase transfer
size. The 320 candidate can benefit small displays, but a reviewed publication
plan must retain the original/high-DPI fallback and omit counterproductive
candidates without lowering visual quality. No additional quality comparisons,
compression experiments or application changes were introduced for this finding.
Prepared files, hashes, source inspection and existing recipe manifest are retained
outside the checkout under
`%LOCALAPPDATA%/learnTM/prelaunch/media-backfill-20261214/`.

**Result: zero production items published; cursor unchanged.** Read-only
reconciliation confirmed every production media row unchanged, and the original
Blob ETag and byte length unchanged. Existing IDs, original Blob names, media URLs,
references and image quality remain intact. The readiness/timeout exception and
B1 memory concerns from deployment remain recorded below; they were not reassessed
or silently cleared. Production encoding, GA4 and IndexNow remain inactive.

**Precise next steps:** retain the prepared local files and original SHA-256;
review an authorized existing-identity publication/access method before any Blob
write; review smaller-only responsive candidates with original high-DPI coverage;
then follow the existing explicit-ID/single-item atomic publication, hash/original
reconciliation and success-only cursor procedure. Ready manifests remain skipped,
and no automatic retry/batch/concurrent backfill is authorized by this checkpoint.
The backfill authorization supersedes the historical "not authorized" labels
below, but does not remove their access, integrity and resource prerequisites.

### Consolidated production deployment — 14 December 2026

The owner-approved exact ZIP was deployed once, without rebuilding, changing
dependencies or committing/pushing any local work. **Current public and operational
checks pass; unconditional release acceptance is not claimed.** The first public
apex homepage acceptance request timed out after 30 seconds. This new failure is
retained separately from the already accepted 13 December homepage exception.
Further recovery mutations stopped, following step 8 of the prepared procedure;
only read-only evidence and current-state checks followed. No rollback, repeated
deployment, additional start/stop or configuration repair was performed.

All times below are **UTC on 14 December** (add four hours for Tbilisi):

| Checkpoint | Result |
| --- | --- |
| 10:08:03 baseline | Exact ZIP and prior rollback ZIP checksums verified; B1, existing settings, 16 completed migrations and zero in-flight `sending` deliveries confirmed. Settings and protected data/independent ledger snapshots encrypted outside the repository. |
| 10:08:51 / 10:09:02 | One controlled stop submitted / confirmed. Editorial HTTP writes remained unavailable during the migration and file-verification window. |
| By 10:10:27 | Existing restricted migrator ran Prisma **7.10.1 `migrate deploy`** against the frozen source: only `20261212000000_media_renditions` and `20261213000000_discovery_foundation` applied, in order. All **18** history entries completed; previous migration checksums preserved. |
| 10:11:16 reconciliation | Reviewed owner grant payload applied: **16** narrow object permissions added to the existing runtime role, with existing grants and role membership preserved. All existing application data and the independent ledger unchanged. The initial verifier incorrectly classified the healthy heartbeat advancing at 10:09:01 as immutable data; read-only reconciliation isolated that expected worker change, without rerunning migrations or grants. |
| 10:11:29 / 10:13:49 | One ZIP submission without restart / Azure OneDeploy completion, deployment ID `4a8b93d1-e42f-4c72-8780-c7b6d9493997`. |
| 10:16:07 | All **13,776** deployed manifest entries verified. Existing checksum-verified staging procedure restored **19** Next.js files before start; final mismatches **zero**, including verification of 2,794 compressed root dependency entries. Artifact bytes were unchanged. |
| 10:16:20 | One controlled start submitted. **Zero application-setting updates.** |
| 10:18:35 / 10:19:15 | Independent `maintenance_success` recorded / `/api/ready` returned **200**, with `no-store`. Readiness polls timed out during platform startup before succeeding; no privacy gate bypass. |
| 10:20:45 | First public homepage acceptance request timed out at its 30-second bound. Critical failure evidence preserved and further recovery actions stopped. No new acceptance exception has been approved. |
| 10:21 / 10:22 | Two **natural**, singleton scheduled worker executions succeeded, with healthy matching heartbeats; no manual invocation or live test mail. Both hostnames returned `/api/health` **200**. |
| 10:22–10:23 current-state checks | Both hostnames: home, articles listing, books, robots, sitemap and readiness **200**. Published sleep article **200**, canonical apex redirect **308**, sharing markup present; sitemap contains the article and excludes development review. Review route and inactive IndexNow endpoint **404**. Legacy image **284,984 bytes**, ETag conditional request **304**. |
| 10:23:19 reconciliation | Correct deployed BUILD_ID; all settings, web/auth configuration, managed identity, plan and Key Vault references preserved/resolved. All database tables unchanged since approved migration/grants except natural heartbeat; independent ledger and erasure/withdrawal/receipt guarantees reconciled. |

Deployed ZIP SHA-256:
`8f5b6f4830b8d8d59222bf1d642d8066d2860b296b44bb620fefc30b58609dc4`.
Manifest and frozen-source identities are in the qualification table below.
Source remains the complete qualified uncommitted freeze based on
`0d726aa6e660f7485dcb7fa501a797216e18ddb2`; there is no new source commit.
The deploy CLI continued waiting locally after Azure had completed; only that
exact owned local waiter was stopped after manifest verification, without cancelling
the cloud operation or submitting another deployment.

**Configuration differences: none.** Existing
`WEBSITE_WARMUP_PATH=/api/ready` and `WEBSITE_WARMUP_STATUSES=200` retained.
GA4 and IndexNow activation flags remain inactive. Production rendition processing
remains hard-disabled; original upload capabilities and immutable originals are
preserved. No production media processing, existing-media backfill, upload test,
seed, resource upgrade, permission expansion beyond the reviewed SQL grants,
storage change or identity change was performed. The packaged 66 MB original-upload
qualification remains evidence; no new actual-Azure upload-write test is claimed.

**Resource observations, not a load test:** available one-minute plan CPU averages
peaked at **98%**, with the latest reported value **25%**. Plan memory averages
peaked at **83%** and remained **83%** in the latest sample; application working
set peaked at **395,087,871 bytes (~376.8 MiB)**, latest **362,925,738 bytes
(~346.1 MiB)**. Available application metrics reported **zero HTTP 5xx**; client
timeouts remain failures despite that count. Captured post-start logs show platform
startup-probe success and no P2028, instrumentation failure or OOM marker. In 20
recent SQL samples, maximum average CPU was **4.98%**, data I/O **0%**, log writes
**0.12%**, workers **6.66%**, sessions **1.33%**. These delayed/coarse samples do
not explain the initial homepage latency or establish long-term memory headroom.
Later read-only page observations ranged **127–5,633 ms**, including redirects;
the subsequent www homepage took **1,029 ms**. No performance fix was inferred
from a cold-start timeout alone.

**Remaining return conditions:** owner review of this new initial-homepage timeout
before unconditional acceptance; retain the original accepted incident exception
and uncertainty about the original SQL transaction-acquisition/concurrent
`ENOTBEGUN` trigger. Keep high B1 startup CPU and memory pressure visible; do not
enable in-app media processing based on these observations. Existing-media backfill
is a subsequent controlled, resumable single-item offline operation under its
prepared access/integrity checks, not performed by deployment. GA4/IndexNow remain
subject to their existing separate activation approvals. External Google Rich
Results validation remains unverified, without repeated retries. All earlier
editorial, consent, privacy, visual-quality, monitoring and deferred-stage return
conditions remain in force; no unrelated optimization or assessment was reopened.

Protected evidence is outside the repository under
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261214/production/`:
`database-execution.json`, `manifest-repair.json`, `critical-acceptance-failure.json`,
`public-current-observation.json`, `workers-and-health-verified.json`,
`protected-reconciliation.json`, `resource-observations.json`,
`final-post-start-log-summary.json`, and `production-acceptance.json`.
The last report deliberately records `passed:false`, `currentChecksPassed:true`;
later successes do not erase the initial critical failure. Full protected snapshots
and captured logs are encrypted; no credentials or protected records are published.

### Qualified consolidated artifact — 14 December 2026

**Technical artifact qualification passed. No demonstrated application/build
blocker remains. Deployment was not yet authorized at this preparation checkpoint;
the later owner-approved deployment is recorded above.** Exactly **one**
production build was made through the existing frozen-input Linux/package
process. No build/deployment workflow optimization, dependency upgrade, source
correction or rebuild was introduced during this preparation. Completed feature,
privacy, concurrency, resource and visual evidence was reused.

| Identity | Qualified value |
| --- | --- |
| Build ID | `CPSaLftOiQgimjY4DMyfY` |
| Artifact | `%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261214/web-release.zip` |
| ZIP size / files | **189,934,094 bytes / 13,776 files**; 364,735,049 uncompressed bytes |
| ZIP SHA-256 | `8f5b6f4830b8d8d59222bf1d642d8066d2860b296b44bb620fefc30b58609dc4` |
| Runtime manifest SHA-256 | `dedf74632ad2793980f4c0d05b073bac3f7909cafdef1432a5eccb3f78bacee4` |
| Source freeze SHA-256 | `b302cf8e1b1271a6d759da5e959f7d2ff33d6d643356443d546679b1c732f453` |
| Build-input manifest SHA-256 | `7be42c54311fa0c961572855ffcf63d870cc9ef9d189fea5386373c115f50dc1` |
| Source provenance | Base `0d726aa6e660f7485dcb7fa501a797216e18ddb2`, **819** tracked/untracked source files frozen from the uncommitted checkout; **614** allowlisted build-context files. This is not a new committed source revision. |

Compilation, integrated production TypeScript and **42 static pages** passed.
Dependency materialization, private-file/canary/content exclusions, offline native
Sharp/Prisma adapter loading, ZIP structure/CRC/per-entry hashes and independent
known-local-credential scanning passed with **zero findings**. Frozen source and
build inputs matched at qualification. The packaged isolated worker matches the
exact frozen corrected source. All pending local work remains uncommitted and
unstaged; the deployed startup hotfix code is preserved. This documentation update
is after the freeze and does not alter artifact/application input bytes.

**Exact artifact runtime checks:** extract the independently verified ZIP into
a clean instance of the existing qualified OS base, with no builder source or
dependencies available. Enforce **one CPU / 1,750,000,000-byte hard memory limit /
no swap**. Use real disposable local SQL and Blob storage; only identity/transport
and trusted proxy headers are synthetic. No production data or cloud identity
was substituted into the fixture.

- Awaited privacy initialization replayed the owned independent erasure entry
  before `/api/ready` returned **200**. The first **27.608 s** timing includes
  archive extraction and verification, so it is not a production cold-start
  benchmark. Prior failed-initialization/fail-closed tests were reused.
- Homepage, About, article listing, a published article and books returned **200**;
  article sharing/canonical markup was present. Robots and sitemap returned
  **200 on the approved host**, with the new article in public inventory.
  The development review route stayed **404**, anonymous upload **401**, and
  inactive IndexNow **404**.
- Legacy original URL/bytes and ETag **304** remained intact. A **66,000,398-byte
  original TIFF** passed the packaged streaming HTTP API with **201**, exact
  stored hash, pending state and empty renditions. Production rendition processing
  remained disabled; its protected processing endpoint returned the intended
  **503**. No original was resized/recompressed or backfill run.
- The packaged WebJob launcher ran with delivery disabled and recorded a healthy
  heartbeat, without external mail or IndexNow traffic. `/api/health` returned
  **200** after respecting the existing five-second health cache; startup readiness
  remains independent of the heartbeat.

Qualification resumed only unfinished checks on the **same ZIP** after two harness
issues: Node fetch ignored a supplied Host header (localhost correctly has an
empty sitemap), and an immediate post-worker health assertion read its cached
503. Actual Host-preserving HTTP requests and the documented cache interval
resolved those assertions. There was no application correction or rebuild, and
passed page/upload cases were retained. Original reports remain alongside the
final merged result.

All runtime phases used the hard resource envelope. The final resumed health
phase recorded **596,099,072 bytes (568.48 MiB)** cgroup peak and **zero OOM/max/kill
events**. Its counters do **not** represent the completed upload phase: that
phase's peak was not captured before the early cache assertion. Its successful
upload/readiness/worker execution under the hard limit is retained, alongside
the earlier combined source/pressure evidence; do not repeat the passed upload
solely to obtain another counter. Production platform headroom and actual edge
ingress still require post-deployment acceptance.

**Migration / deployment compatibility:** read-only Azure SQL inspection confirms
**16 applied migrations, no failed migration and exactly these two pending**:

1. `20261212000000_media_renditions` — additive nullable media state/manifest;
   SQL SHA-256 `aab4003bc46efee259dd8eabdfa7b2e7f2eaddac7dde441187e1387ec84d657c`.
2. `20261213000000_discovery_foundation` — additive publication timestamps,
   taxonomy/contributor/outbox tables and bounded existing-label/teacher seeds;
   SQL SHA-256 `ec59c8b6ad0ede8c8112ba45b2ee601adbec9f672d91b8997177bd1d9fd2a476`.

Old migration SQL content matches the deployed baseline. Thirteen files differ
only in LF/CRLF representation; production checksums match the supported
line-ending variants. A disposable database was initialized to the deployed
16-migration baseline, then **Prisma migrate deploy applied exactly the two frozen
pending migrations**. Final history has 18 finished entries; previous history,
legacy media rows and the owned private fixture were preserved, new media fields
are nullable, and generated-client schema access passed. No working or production
database migration was run.

The prepared owner-operated `discovery-runtime-grants.sql` must follow migration
and precede the new app's start. SHA-256:
`47986e28b19cf969468288974ed9d7c5f51ac021c9cbc403095b5d85ad09ef58`.
It grants the reviewed DML on new objects to the existing runtime role and keeps
its no-DDL/no-migration-history boundary. No grant was applied to production.

Read-only settings inspection confirms the existing `node apps/web/server.js`,
Node 24 family, disabled Oryx/build-on-deploy, production origin/indexing, and
`WEBSITE_WARMUP_PATH=/api/ready` / `WEBSITE_WARMUP_STATUSES=200` are compatible.
**No configuration update is required.** GA4/IndexNow activation flags remain
absent/inactive; privacy publication conditions and all production safeguards
remain unchanged. Preserve B1, SQL/Blob/ledger data, identities and existing rights.

**Next approval / remaining conditions:** approve this exact ZIP together with
the two migration payloads and reviewed grants. Use the existing guarded
quiescence/one-stop, migrate/grant, deploy-without-restart, one-start procedure;
require initialization/readiness, both hostnames and public inventory/media,
two natural worker successes, artifact identity and protected-state/resource
reconciliation. Keep editorial writes closed through acceptance. Any critical
failure stops further attempts pending owner direction. The previous exact
hotfix ZIP remains the rollback candidate; retain additive schema and independent
privacy state rather than down-migrating/restoring erased data.

Actual Azure managed identity and 64 MiB-class edge ingress remain acceptance
requirements; local transport does not certify them. The original SQL
`ENOTBEGUN` trigger remains a documented uncertainty, with bounded concurrency
qualification reused and no speculative SQL patch. The prior initial-homepage
timeout remains an accepted exception. External Google Rich Results validation
remains unverified under the recorded service limitation/owner return condition;
no unavailable-service retry or silent pass is claimed. Existing-media backfill
remains **after deployment** through the prepared mechanism, with its existing
access/integrity preconditions. GA4 and IndexNow remain separately approval-gated.

Detailed private records: `release-ready.json`, `deployment-plan.md`,
`deployment-compatibility.json`, `migration-rehearsal.json`, `artifact-runtime.json`,
the retained intermediate reports and `database/manifest.json` in the artifact
directory. Disposable fixtures and temporary credentials are cleaned after
qualification; all release/freeze manifests and the exact ZIP are retained.

### SQL / B1 source qualification — 14 December 2026

**Decision: the bounded pre-build SQL concurrency and B1 source-resource checks
pass. Ready to prepare and qualify the consolidated release, not to deploy it
yet.** This checkpoint supersedes the open *local/source qualification* gates
below. It does not certify a production artifact that has not been built, or
erase the uncertainty about the original `ENOTBEGUN` trigger. Final frozen-artifact
qualification and Azure acceptance remain mandatory release steps.

Reused the prior concurrent-category, transaction-expiry, late-driver-call,
rollback/late-write integrity and connection-reuse evidence. No completed SQL,
upload, image-quality or unrelated test suite was rerun. New cases address the
missing combined workload and a demonstrated Linux memory-accounting defect.
The combined case was checked again after correcting that defect; its first
failure is retained. An additional inspection-overlap case was necessary because
the upload's staging phase outlasted the initial SQL work: concurrent launch
alone did not prove that the inspector and SQL transactions actually overlapped.

**Demonstrated correction:** Linux `process.resourceUsage().maxRSS` can retain
the pre-exec footprint. In the focused diagnostic, a parent at **602,222,592 bytes**
produced a child reporting **560,271,360 bytes** through `maxRSS`, while its own RSS
was **44,290,048 bytes** and `/proc/self/status` high-water mark **44,380,160 bytes**.
The application inspector completed but its final manifest falsely exceeded the
128 MiB ceiling, causing upload rejection (422). This explains the new combined
upload failure, not the historical SQL error.

`runtime/image-worker.cjs` now reads Linux **VmHWM** for its own executable's
high-water mark, retaining sampled RSS as well. Other platforms retain their
existing accounting. Missing/invalid Linux accounting fails closed. The 128 MiB
inspection / 224 MiB rendition ceilings, independent parent supervision,
deadlines, security checks and original upload limits are unchanged. RSS metrics
remain approximate supervision, not a per-worker kernel hard limit. See the
[Linux status contract](https://man7.org/linux/man-pages/man5/proc_pid_status.5.html)
and [Node resource-usage contract](https://nodejs.org/api/process.html).
A dedicated Linux regression test forks the real inspector from a resident
parent above 128 MiB and verifies its own bounded peak and empty rendition list;
it passed under a **512 MiB** container budget. Worker/test syntax checks pass.

**Combined qualification environment:** existing runtime image
`learntm-startup-hotfix:20261213` (`942043c4b1cc`), current source mounted read-only,
Node **24.23.0**, Prisma/adapter **7.10.1**, mssql **12.8.3**, Sharp **0.35.6**;
one CPU, **1,750,000,000-byte hard memory limit**, no swap. This deliberately uses
a conservative decimal interpretation of B1's advertised
[one core / 1.75 GB](https://azure.microsoft.com/en-us/pricing/details/app-service/linux/).
Touched resident allocation approximates the previously observed **529 MB**
application working set. Local SQL Server and Azurite remain outside the web
budget, as the production database/storage are external services. The harness
loads service TypeScript in memory; no website/artifact/image build was made.
It uses local SQL credentials, emulator Blob access and a private throwaway
filesystem ledger; it does not simulate Azure managed identity or the platform.

| New focused case | Measured result |
| --- | --- |
| Original storage + competing services | **25.117 s** for concurrent launch of a **66,000,398-byte TIFF original**, two registrations competing for one seat, actual article publication, independent-ledger replay and public catalog read. Upload succeeded with its original SHA-256 unchanged and pending/empty renditions. Inspection peak **102.54 MiB**. |
| Actual inspector / transaction overlap | Separate unfinished overlap requirement passed: inspector alive at trace **+8,902–10,586 ms**; all four application transactions began inside that interval (**+9,032 / 9,040 / 9,102 / 9,701 ms**). Publication, privacy replay and one registration committed; the full-capacity competitor rolled back with the expected `MeetingUnavailable`. No `ENOTBEGUN`, P2028 or unexpected driver error. Case **7.404 s**, **218 trace events**, inspector peak **103.05 MiB**, container peak **586.59 MiB**, event-loop maximum **741 ms**. |
| Atomic state / privacy | Exactly **one seat** and **two delivery jobs**; the intended published revision was public; replay deleted only its owned private record and retained one erasure task. Prior rollback/late-write tests remain the expiry-safety evidence. No external email, IndexNow or GA traffic was initiated. |
| Low-headroom behavior | Artificial pressure reduced available memory to **382,857,216 bytes**, below the unchanged **512 MiB** admission threshold. Original upload returned **503 before staging/worker creation**. SQL `SELECT 1` plus public meeting-service read completed in **826 ms**. Inspection/processing was not started. Full-case container peak **1,304.56 MiB**, **zero OOM/max/kill events**. |
| Preservation | Both successful cases cleaned only owned rows/blobs. Hash reconciliation of unrelated posts, media, registrations, enquiries and IndexNow state passed. All privacy/startup hotfix source remains identical to deployed HEAD. |

The first full-case event-loop maximum (**11.006 s**) includes the deliberate
synchronous pressure-allocation harness, not a public-page benchmark or evidence
of an application regression. CPU-throttling counters also include source-loader
and allocation overhead. The explicit inspector-overlap trace is the relevant
contention sample; this is bounded qualification, not production load testing or
a promise of universal concurrency safety.

**SQL conclusion:** no demonstrated application transaction defect warrants a
patch. Keep dependencies, pool policy, transaction options and retry behavior
unchanged. The original missing trace prevents assigning its trigger to the
adapter, application or harness with certainty. The observed late-query-after-
rollback mechanism remains a residual risk, with prior atomic rollback evidence
and the new concurrent workload evidence. Stop/reconcile an unexpected
transaction failure before manually retrying; never retry an expired callback.
An unexpected transaction failure during frozen-artifact qualification or
production acceptance still stops release. This is not a permanent-resolution
claim based on sequential tests.

**Media/release envelope:** retain **64 MiB streamed / 8 MiB multipart original
uploads**, all previously supported formats/depth/dimensions and full-quality
stored originals. Low-headroom 503 remains an explicit resource safeguard; upload
success cannot be guaranteed while the unchanged admission guard is closed.
Unqualified production rendition processing stays **disabled**. No new live
processing permission follows from these inspection results. Existing-media
backfill is **after deployment**, using the prepared resumable, explicit-ID,
single-item offline mechanism; do not run it as a pre-deployment gate. Retain its
documented access/integrity preconditions, without new backfill testing here.

**Next required release steps (separate approval):** freeze the consolidated
inputs, qualify the resulting exact production artifact on Linux/B1 constraints
and confirm packaged worker presence, public startup/readiness and original-upload
ingress behavior. Reuse these source results; do not restart completed suites.
Then obtain deployment approval and verify actual Azure managed-identity/storage,
privacy initialization, both public hostnames, readiness/operational jobs and
resource headroom. No production restart, configuration/tier change, migration,
commit, build or deployment was performed for this checkpoint. Earlier privacy,
activation and publication conditions and the accepted initial-homepage-timeout
exception remain unchanged.

Sanitized traces, regression result, resource counters, source hashes and
preservation records are retained privately under `combined-gates-20261214`.
Diagnostic credentials are excluded from those records and removed after use.

### Resumed checkpoint — focused loading improvements — 14 December 2026

The owner authorized this focused performance follow-up after the media
architecture correction. The earlier prohibition on general performance work
applied to Part 1; it does not prohibit the bounded changes recorded here.
Completed assessments, visual comparisons, approved designs and test evidence
were reused. No further individual image-quality comparisons were performed.

**Media reconciliation:** the original/rendition separation below is implemented.
Original upload capabilities and full-quality bytes remain independent of
derivative eligibility/failure; production encoding remains disabled. The final
unfinished browser fallback check now passes: a deliberately missing prepared
variant falls back to the original URL, clears `srcset`, and decodes successfully.
Retina original selection passed in the earlier portion of the interrupted check.
Two harness issues were isolated: temporary dev routes require time for HMR
discovery, and Chrome's density-corrected `naturalWidth` is not necessarily the
file's pixel width (the fallback reported 750 for the known 3000px fixture).
Neither is evidence of an application image-delivery defect. Owned temporary
routes, media rows and blobs were removed. The interrupted native-TIFF individual
comparison was not repeated; retain the existing processing bounds and prior
quality evidence, without broadening qualification claims.

**Evidence used:** production article TTFB **1.235–2.754 seconds**; Blob media TTFB
**0.613/0.666 seconds**; first optimizer variant **1.239 seconds** versus cached
**0.382 seconds**; oversized related-card JPEG **1,410,145 bytes**; B1 memory
maximum **87%**, latest captured mean **84%**; SQL warm probe **174–698 ms**.
These are the retained 13 December observations, not new production samples.
The external retrieval failures did not establish an outage. Available evidence
still does not attribute every latency tail to SQL, restart/cache state or media.

**Focused local corrections and checks:**

- Article catalog tag resolution previously made serial `findUnique` calls for
  each article/tag/merge hop. Resolve only the same referenced tags in batches of
  at most **128 IDs**, with a request-local map and the existing **32-hop** bound.
  A synthetic 100-article, four-tag-entry workload requires **one** read instead
  of **400**; this is a query-count result, not a production speedup measurement.
  Ordering, deduplication, case-insensitive IDs, missing-tag failure, merge-cycle
  failure and depth failure are checked. Admin write/transaction resolution is
  unchanged; no additional parallel SQL work was introduced.
- Unconditional media GETs previously fetched Blob properties and then content.
  Use the single download response's bytes and headers. Local Azurite transport
  checks measured **one GET instead of HEAD + GET** after existing container
  admission. Byte identity, private downloads, uncached missing-file 404, HEAD
  content length and weak-ETag **304** behavior pass. HEAD/conditional reads and
  offline processing retain metadata-first access. No media visibility bypass,
  signed public storage URL, visitor-time decoder or new service was introduced.
- Defer the below-fold About-page map with native `loading="lazy"`; the running
  desktop page recorded **zero initial map resource requests**. The map URL,
  dimensions and interaction remain. Existing eager/high-priority hero handling,
  self-hosted fonts and prepared/static cache behavior remain unchanged: the
  evidence does not justify speculative preload or global cache changes.
- Preserve the already completed responsive `PostCard` correction (the earlier
  mobile optimized example was **5,702 bytes**). Preserve lossless detail/alpha,
  quality-90 camera processing, original fallback and high-DPI candidates.
  Public article reads already use React request memoization; retain dynamic
  publication eligibility and avoid cross-request caching that could retain
  unpublished content. No new global HTML/database cache was added.
- Apply the two exact approved project-description corrections on `/about`.
  The running page verifies both replacements; its second paragraph is unchanged.
  Legal descriptions and the approved shared policy are unchanged.

Focused tag tests and TypeScript checks pass. The running `/blog` returned **200**
with the new catalog code; its one local dev request took **2.63 seconds**, including
development work, and is not a before/after performance comparison.
Browser checks use the host Next
development server at **http://localhost:31997**; compilation timings are not
production benchmarks. Private sanitized results/source hashes are retained under
`loading-20261214`, and the completed fallback evidence under
`media-separation-20261213`. Previously passed upload, SQL, privacy, sharing and
visual suites were not repeated. No build, commit, push, deployment, production
migration/configuration/restart, tier change or GA4/IndexNow activation occurred.

**Remaining release gates / next steps:** preserve the unresolved concurrent SQL
`ENOTBEGUN` transaction/resource gate; sequential passes do not close it. Complete
the previously specified combined B1 ingress/original-inspection qualification,
verify remote operator access, and obtain separate migration/deployment/backfill
approval. Keep unqualified production rendition processing disabled and retain
the resumable, explicit-ID, single-item offline backfill with success-only cursor.
Prior real release-artwork acceptance requirements remain; no further individual
comparisons are part of this checkpoint. Review the frozen authorized release
under B1 before enabling processing, and verify public timings/resource headroom
after an approved deployment. Production impact of these local improvements is
unmeasured. The deployed startup hotfix, accepted initial-homepage-timeout
exception, privacy/consent publication conditions and all earlier pending tasks
and return conditions remain in force.

### Owner correction — original upload separated from renditions — 13 December 2026

This is the current media architecture. The owner **did not approve applying
rendition limits to original uploads**. It supersedes the Part 1 upload caps,
restricted file pickers, and production-upload disablement below; that checkpoint
is retained as historical evidence. Privacy wording, approved layouts, deployed
startup code, SQL findings and all unrelated work remain unchanged.

**Originals:** restore **64 MiB streamed uploads / 8 MiB legacy multipart** and
JPEG, PNG, WebP, GIF and single-page TIFF, including previously supported 16-bit
inputs and bounded animation. Retain the pre-Part-1 security limits (24 MP/frame,
12,000 px per edge, four channels, 8/16-bit unsigned depth, 128 MiB decoded
admission estimate, animation at most 200 frames / 32 MP aggregate). Those are
existing upload safeguards, not the new 2 MP rendition envelope. Authentication,
exact-origin checks, actual streamed byte counting, body/storage deadlines,
private staging/container, conditional immutable Blob writes, filename hygiene,
nosniff, existing identities and permissions remain. No original is resized,
recompressed, replaced or deleted. The existing 512 MiB available-memory and
384 MiB temporary-disk admission guards remain; low-resource uploads can still
return 503 rather than jeopardize the web process.

Original admission now uses a separate bounded **header/metadata inspection**
mode in the existing credential-free worker: raster signatures, actual format,
dimensions, depth/pages/animation bounds and original SHA-256, with no raster
expansion or encoding. Its ceiling is **128 MiB RSS / 64 MiB V8 / 30 seconds**,
Sharp cache off and concurrency one. This is intentionally not a complete scan
of every compressed pixel: malformed raster payload can fail later processing
despite a valid header. No such payload triggers unbounded server decoding.
See [Sharp's metadata contract](https://sharp.pixelplumbing.com/api-input/) and
[header sanity-check guidance](https://sharp.pixelplumbing.com/security/).
The upload and rendition leases are separate, so a busy decoder cannot reject an
otherwise admissible original merely because it holds the rendition lock.

Only after original Blob storage and the media row succeed does the API return
201 and the stable original URL. A pending provisional manifest retains original
hash, dimensions, content type and encoding profile. Successful upload does not
depend on rendering. Eligible local/non-production inputs schedule bounded work
with Next's `after`, after the response; failure changes derivative state and
preserves the original. Crashes leave resumable pending state. Unsupported inputs
remain stored, available and deferred. Production/App Service encoding is still
disabled in source: it does **not** schedule workers or silently bypass admission.

**Focused upload defect corrected:** the SEO Proxy matched original-upload
requests. This Next version clones/buffers Proxy bodies with a default **10 MB**
limit, incompatible with the streamed upload path. Exclude only the two exact
original-upload endpoints from Proxy matching; retain all route authentication,
origin/body validation, API headers and other Proxy behavior. Do not increase the
global body-buffer limit. The installed matcher helper verifies both exclusions
and continued matching for public/admin/process/nearby paths.

**Renditions:** retain **4 MiB / 2 MP / 2048 px / static 8-bit JPEG, PNG, WebP** for
the normal bounded renderer, **224 MiB RSS**, 128 MiB V8, Sharp concurrency one,
32 MiB cache, ten seconds per encoding and 90 seconds overall. These limits never
reject a successfully validated original. No waiting render queue or public-page
decoder was added. Native-original formats remain independent of WebP display
normalization; all original precision, color metadata and animation bytes stay
in Blob storage.

The existing single-item operator backfill gains explicit `--large-source` only
for the **owner Windows workstation** and offline execution; App Service and
unqualified Linux large-source decoding remain blocked. It uses the retained
original safety envelope, the same **224 MiB** supervised processing ceiling and
existing deadlines/quality recipe. Reused prior Windows evidence plus new bounded
RGB16/Georgian-cover checks support this selected path, not every file under the
upload cap. Resource/deadline failures leave originals intact. TIFF requires a
native-resolution browser rendition within the existing 3840×4096 output bounds;
otherwise defer it for a separately qualified offline conversion. In-range TIFF
can add its native-width candidate without overwriting any ready v1 manifest or
existing immutable variant. This avoids publishing an intentionally undersized
TIFF display version just to reduce bytes.

**Delivery and visual quality:** pending/failed JPEG, PNG, GIF and WebP serve the
stored original with the same URL, byte identity, ETag/304 and immutable caching.
They remain selectable and visible in the media library. TIFF originals remain
downloadable unchanged; browsers without TIFF support receive a fixed, uncached
Georgian display placeholder until a prepared native display rendition is ready.
The original itself is not replaced by that placeholder. Existing ready TIFFs
retain their fixed WebP display URL behavior. Partial/unlisted rendition URLs
remain uncached 404; public requests never start processing or fall through to
Next's optimizer for uploaded media.

Responsive candidates retain a full-original option for compatible browser
formats when prepared candidates are smaller, and native-size photo selection
can use the original. Missing prepared files fall back to the original in the
actual `MediaImage` client, including errors occurring before hydration. Image
aspect ratios, alpha and caller `sizes` remain. No upscaling invents detail: use
adequate source pixels for the intended CSS width × device-pixel ratio. Color,
orientation and content-specific recipes remain unchanged: lossless detail/alpha
for covers, chapter/editor content, charts and uncertain material; quality-90
camera photos retain their existing recipe rather than adopting aggressive
compression. A visibly degraded rendition must stay unpublished or use the safe
original path; review representative real release artwork before backfill, and
do not overwrite immutable v1 files to change quality.

**Focused measured checks:**

- Linux header inspection, existing runtime image, one CPU / **160 MiB cgroup**:
  29,559,910-byte RGB16 TIFF, **66,000,398-byte TIFF**, 3000px PNG, animated GIF and
  small alpha PNG all accepted without any WebP/result generation. Worker peak
  was **90,009,600 bytes (85.8 MiB)**; no OOM/kill. This is isolated validation
  evidence, not a combined B1 workload qualification.
- All five raw HTTP uploads returned **201**, stored/downloaded byte-identical
  originals, and demonstrated pending-original/uncached-TIFF fallback. The small
  PNG automatically reached ready state. Existing memory admission correctly
  rejected a later multipart check at **370 MiB available**; only unfinished
  checks resumed after releasing the large test-client buffers. The five completed
  uploads were not repeated.
- Resumed multipart, unsupported-format rejection, failed-derivative original
  delivery and single-item offline RGB16 preparation passed. Offline RGB16 worker
  peak was **137,908,224 bytes (131.5 MiB)**. Original/variant integrity and cleanup
  checks passed, and the running HMR media library showed original thumbnails,
  TIFF/GIF acceptance and derivative status independently.
- Visual comparisons at intended **DPR 2/3** covered an actual article photograph,
  chapter-style water illustration, scientific chart and a Georgian book-cover
  fixture with explicit font rendering. Detail/chart/cover display pixels matched
  normalized references exactly; the camera photo measured **41.03 dB RGB PSNR**
  and was visually equivalent in the reviewed pair. Selected widths met the
  tested device-pixel requirements (960, 1280 and native cover candidates).
  Local books/media contain no real cover, so this is not a claim to have reviewed
  the owner's final book artwork. The older Linux synthetic cover had missing
  glyphs in its source and was not used to qualify text legibility.

Evidence and side-by-side local visual artifacts are retained privately under
`media-separation-20261213`; earlier evidence is unchanged. The operator still uses
dry-run discovery / explicit reviewed ID / one item / success-only cursor, with
remote opt-in and previously documented SQL/Blob authentication preconditions.
Preview actual source artwork offline at the intended display size/DPR before
authorizing its production backfill. Use `--large-source` only on the qualified
owner workstation when necessary; never shrink or replace the stored original
to force an item into the normal renderer. Stop on integrity, quality, resource
or timeout failure; retain it as deferred and keep delivery independent.

Remaining gates: combined B1 original-upload validation/resource behavior and
ingress limits in the final authorized runtime; continued prohibition on in-app
encoding until separately qualified; residual SQL `ENOTBEGUN` concurrency gate;
verified remote operator data access; real release-artwork visual review; and
separate deployment/migration/backfill approval. No production processing,
configuration/tier/permission change, build, migration, commit or deployment was
performed. GA4/IndexNow remain inactive, and no general performance work began.

### Part 1 — technical stability and media qualification — 13 December 2026

This is the current checkpoint. It supersedes the earlier pending IP-wording
decision and the initial unqualified 64 MiB / 24 MP media proposal below. All
previous evidence and approved article/consent designs remain preserved.

**Privacy correction complete locally.** Section 10's analytics-data paragraph
now contains the owner's exact unbolded wording:

> Google Analytics-ის საშუალებით მუშავდება ვებგვერდის გამოყენებასთან დაკავშირებული სტატისტიკური მონაცემები, ინფორმაცია მონახულებული გვერდების, ვიზიტის ხანგრძლივობის, ვიზიტის წყაროს, მოწყობილობისა და ბრაუზერის შესახებ, აგრეთვე IP მისამართი და ფსევდონიმური იდენტიფიკატორები.

The separate IP-address paragraph is removed entirely. Reconstructing the prior
source from just these two edits matches the checkpoint hash: every other policy
byte, formatting and the 22 November last-modified date is unchanged. The live
local page and modal contain identical corrected text, with zero analytics
requests. Publication/activation flags and conditions are unchanged; inactive
production still retains its previous policy. The old IP-approval blocker is
closed by this owner decision. GA4 and IndexNow remain inactive.

**SQL investigation concluded with residual uncertainty; concurrency gate open.**
Reused the ordinary-concurrency, expiry, injected late-driver and write-rollback
evidence. Installed Prisma/adapter 7.10.1 awaits `tx.begin()`; its transaction
mutex serializes query/commit/rollback. Installed mssql 12.8.3 raises `ENOTBEGUN`
when the transaction no longer owns a connection. The existing injected trace
proves a query can reach the driver after rollback; it does not identify the
original trigger or prove a driver defect. The original application-service
failure must not be dismissed as a test artifact. The later fixture-slug error
was a separate harness mistake, already corrected. Awaited service calls and
namespace lock order provide no evidence supporting a speculative runtime patch.
See [node-mssql's transaction contract](https://github.com/tediousjs/node-mssql#transaction)
and [Prisma 7 transaction options](https://www.prisma.io/docs/orm/v7/reference/prisma-client-reference).

One additional bounded case ran two real category updates concurrently while a
constrained Linux decoder was active: **1.371 seconds**, **89 trace events**,
event-loop maximum **529 ms**, both commits and version/name state checks passed,
**zero owned fixtures remaining**. This is a local combined sample, not a B1
simulation or proof of universal concurrency safety. No further blind reproduction
loop, SQL runtime fix, dependency/pool/global-timeout change or automatic retry
was introduced. Transaction integrity and privacy/startup code remain unchanged.

Practical safeguards: keep rendition work outside App Service, use one operator
for taxonomy/publishing/backfill writes, avoid bulk writes during privacy jobs,
and stop the affected operation on a transaction failure. Reconcile its committed
state before a manual retry; never continue a callback or retry an expired
transaction. Public registrations retain their existing handling and safeguards.
Before releasing the combined pending application, qualify a bounded concurrent
registration/publishing/privacy-job case in its final authorized runtime with
begin/query/rollback timing and atomic-state checks. An unexplained transaction
failure stops release. No new concurrency-safety claim follows from sequential
tests or this one passing pair.

**Media decision: offline bounded processing qualifies; in-app B1 processing
remains unqualified and is disabled in the pending source.** All default
production calls to `withImageJob` and direct `processImage` fail before admission
or worker creation. App Service identity markers also reject explicit offline
execution. Only the operator script selects offline execution on the owner's
computer; no request/header/configuration flag can enable production decoding.
Existing image delivery, originals, URLs, ready manifests and their compatibility
parsers remain unchanged. After a future approved release, upload/optimization
actions on App Service return a clear Georgian 503 with offline-preparation
guidance and no short retry suggestion. This intentionally leaves production
upload/processing unavailable until a separately qualified workflow is approved.
No production setting has been changed now.

| Current processing bound | Qualified/enforced policy |
| --- | --- |
| Encoded input | At most **4 MiB**, actual stream byte counting; multipart uses the same bound |
| Formats/depth | Static **JPEG, PNG, WebP**, unsigned **8-bit**, at most four channels; metadata checked independently of filename/MIME |
| Dimensions | At most **2,000,000 pixels** and **2048 pixels per edge**; decoded admission estimate at most **8 MiB** |
| Deferred input | TIFF, GIF, animation, 16-bit/float and oversized input; preserve existing originals and prepare a separate eligible file offline, never replace a published original |
| Execution | **Zero production jobs; one offline job per host, no queue**; one operator across hosts |
| Memory | Existing **512 MiB available-memory** admission and **384 MiB free temporary disk** retained; sampled/final worker RSS ceiling lowered to **224 MiB**; 128 MiB V8 heap, Sharp cache 32 MiB |
| CPU/time | Sharp concurrency **1**; **10 s per Sharp encoding**, **90 s parent deadline**, existing 60 s body/storage deadlines retained |
| Quality/integrity | Existing orientation/sRGB, lossless detail/alpha and camera-photo quality recipe unchanged; originals and immutable v1 paths never overwritten |

These are conservative admission limits, not a promise to accept every complex
file within them: deadline/RSS failures reject safely before manifest publication.
The sampled RSS supervisor is not an OS hard quota. Offline execution prevents
these worker failures from consuming B1 application resources.

New local Linux qualification reused the existing frozen runtime image, Node
24.23.0 / Sharp 0.35.6 / libvips 8.18.8, **one CPU / 224 MiB hard cgroup budget**,
network disabled and synthetic/private fixtures; no image or production build.

| Accepted input | Dimensions / bytes | Worker peak RSS | Time |
| --- | --- | --- | --- |
| Maximum-area detail PNG | 1414×1414 / 70,604 | 168.5 MiB | 23.212 s |
| Camera-tagged JPEG fixture | 1800×1000 / 11,189 | 118.1 MiB | 14.938 s |
| Alpha WebP | 1000×1500 / 106 | 129.5 MiB | 33.924 s |
| High-entropy PNG | 1000×1000 / 3,006,396 | 141.3 MiB | 31.914 s |
| Real article photo, prepared offline | 1500×1000 / 473,329 | 205.9 MiB | 25.034 s |

All **five accepted cases and seven rejection cases passed**. Seven rejects cover
edge size, pixel count, RGB16 PNG, TIFF, animation, excess encoded bytes and corrupt
input. Originals stayed byte-identical; no rejected case produced a result/ready
manifest. Native normalized pixels of detail, transparency and entropy outputs
matched exactly. No cgroup OOM/kill occurred. Cgroup-accounted peaks and worker RSS
are different measurements and must not be equated. The previous ~225 MiB worker,
RGB16 timeout, production memory up to 87% and response tails remain evidence
against enabling on-app decoding. No new production load/metrics run was needed.

**Final controlled backfill procedure (production execution not authorized):**

1. First obtain separate release/migration/data-write approval, preserve the
   SQL/Blob checkpoint and erasure-ledger continuity, and verify delivery code
   compatible with additive media columns. Keep B1 runtime decoding disabled.
2. Use the authenticated source/operator workspace outside App Service. Discovery
   is dry-run only: `node --import tsx scripts/process-media.ts --limit=1`, with
   `--after=<last-successful-id>` when resuming. Remote SQL additionally requires
   `--allow-production`. Inspect the candidate's original format, bytes, dimensions,
   bit depth and provisional profile; record its ID/hash and current cursor.
   Verify that an **existing authorized operator identity** actually has the
   required SQL and Blob data access before remote execution. Azure CLI login
   alone does not prove that access. The application's system-assigned identity
   cannot be exported to the workstation; the current SQL connector's App Service
   MSI authentication cannot simply be reused there. Remote operator access was
   not established by the local emulator test. If no compatible pre-existing
   access is available, leave backfill blocked and request a separately reviewed
   access/execution plan; do not create credentials or change permissions here.
3. Apply only the reviewed ID: `node --import tsx scripts/process-media.ts --apply
   --limit=1 --id=<reviewed-media-id>` (plus remote opt-in when authorized). Apply
   without an explicit ID, batches larger than one, and execution on App Service
   are rejected. This prevents a changed candidate list from selecting another
   item between discovery and approval.
4. The script stops on failure, emits no success cursor, and records
   `cursorUnchanged: true`. It never skips onward automatically. Record unsupported
   or exceptional originals as deferred; do not overwrite them to force processing.
   Only a complete successful item emits `nextAfter`, original SHA-256, profile,
   rendition hashes/lengths and worker peak. Preserve that record privately.
5. Verify original bytes/old URL, complete ready manifest, variant hashes, existing
   responsive delivery and ETag/304, and visual quality. Reconcile state before
   accepting the cursor or starting another single item. Previously ready items
   remain untouched. Stop on any failure, 429/503, deadline/RSS issue, incomplete
   state or public latency regression; no parallel backfill or automatic retries.

Focused local SQL/Azurite backfill verification **passed**: one explicit reviewed
item published a complete hash-verified manifest, original bytes stayed identical,
and retry skipped the ready record. A separate unsupported RGB16 item returned 422
without a manifest/rendition or success cursor. Existing media fingerprints matched
after removal of all owned test rows/blobs. The first harness attempt incorrectly
used production mode against Azurite and hit the existing managed-identity-only
storage guard; it was corrected to local test mode, without weakening that guard.
The initial test-import failure likewise required loading the existing local test
environment, not an application configuration change. Two focused admission/stream
tests passed, and the live HMR media picker showed the updated accepted formats
and Georgian 4 MiB/offline-preparation guidance without making an upload request.
Final TypeScript checking (`tsc --noEmit --incremental false`) passed. An 812-file
source checkpoint confirms unrelated work, all approved designs, the exact
deployed startup hotfix, HEAD and the empty staging index are preserved. No
database/storage credential or permission safeguard was relaxed.
Private evidence is under `stability-media-20261213`; the new SQL trace
is `release-followup-20261213/sql-lifecycle-combined-resource-part1.json`. Existing
qualification evidence was retained, and completed unrelated suites were not rerun.

**Release gates:** the privacy-wording gate is satisfied. The bounded offline media
envelope and disabled-production processing safeguard qualify locally; enabling
in-app B1 decoding does not qualify and remains prohibited. Technical stability
is **not fully satisfied** while the original SQL concurrency trigger and final
combined-runtime qualification remain open. Next steps are final focused checks
below, then a separately authorized final-runtime concurrency/delivery release
qualification and an explicitly approved first remote single-item backfill. Do
not start general performance/cache/CWV/build optimization as part of this stage.
Remote operator authentication/data access also remains an explicit precondition.
GA4/IndexNow activation, actual policy publication date, and all other previously
agreed return conditions remain separately gated. No commit, push, production
build/deploy/migration/settings/restart/resource upgrade or production processing
was performed.

### Article sharing container follow-up — 13 December 2026

The owner's follow-up supersedes the earlier fixed reading-width sharing row and
8px visual offset. Sharing now fills a container supplied by the article renderer:
the existing research grid's width/gutters for preserved two-column articles,
the existing reading width/gutters for text-only articles, the references section
when sources close the document, or the existing full-width document boundary.
Nested legacy layouts retain their enclosing width. No slug-specific positioning
or fixed narrow width remains in the interactive control.

Sharing uses normal document flow: a shared **16px** gap after the final content
block and **24px** before the CTA boundary, consistently across breakpoints. The
closing row reuses the article's bottom spacing; body grids, typography, content
and CTA internals remain unchanged. Negative margins and relative top offsets
were removed. Rendering without sharing retains its previous closing spacing.
The existing sharing behavior, menu contents, canonical URL handling and privacy
policy proposal are unchanged.

Focused local HMR verification covers the four published article templates and
development fixtures for narrow prose, structured prose, two-column structured
content, references and nested legacy content. The development-only comparison
preview is `/discovery-review/sharing`; actual public article placement remains
visible on `/blog/meditatsia-uketesi-dzilistvis` and the other published articles.
Layout measurements and screenshots are retained separately from release inputs
under the private `sharing-layout-20261213` evidence checkpoint. **27 layout checks
passed** (nine article/fixture cases at **390, 820 and 1440px**): the trigger matched
the relevant content edge, all measured closing gaps were exactly **16px/24px**,
and no horizontal overflow occurred. Menu bounds and Escape focus restoration
also passed at all three widths. Mobile and desktop screenshots were visually
reviewed. An 811-file source checkpoint confirmed that unrelated pending work,
the approved policy source and the deployed privacy-startup hotfix remain intact;
HEAD and the empty staging index are unchanged. TypeScript (`tsc --noEmit
--incremental false`) and the focused whitespace check passed; no build ran.

No production requests, settings changes, build, deployment, commit or push were
required for this follow-up. Existing release gates remain: concurrent SQL
`ENOTBEGUN` transaction/resource qualification, B1 media resource qualification,
the pending policy IP-disclosure decision and separate GA4/IndexNow activation
approval. Earlier successful sequential SQL checks do not close the concurrency
gate. Previously completed qualification tests were not repeated.

### Latest owner-approved continuation — 13 December 2026

This checkpoint supersedes earlier pending decisions about sharing-menu contents,
Georgian policy wording, retention and DPA setup below. Earlier diagnostic/test
records remain historical evidence; the production accessibility investigation,
SEO assessment and unrelated passed suites were not repeated.

- Sharing now has only **Facebook, WhatsApp and `ბმულის კოპირება`**. It reuses
  the site's monochrome brand icons, adds a link icon and a subtle separator
  before copying. The control moves **8 px upward**, leaving 8 px more room before
  the CTA, with **no change to article height or CTA position**. Right alignment,
  type/colors, transparent borderless trigger, canonical URLs and native sharing
  logic remain. The changed three-item keyboard boundaries and clipboard action
  were checked at 390/820/1440 px; no book/chapter sharing was introduced.
- The exact approved additions/replacements in Privacy Policy sections **3, 4,
  6, 7, 8 and 10** are implemented in the shared source. All other sections, the
  website description, service retention, Workspace/Maps disclosures and Terms
  remain unchanged. The new paragraphs have no bold markup. The original
  last-modified date is unchanged during local development. Standalone page and
  modal show identical approved text in development, with zero analytics requests.
- Policy publication uses the **same two activation flags** as the analytics
  provider. Inactive production retains the original policy; development previews
  the approved version without analytics. Two targeted tests cover all nine flag
  combinations and development behavior. At authorized actual publication, set
  the shared policy date to that publication date in the final qualified release
  input. Do not publish a policy claiming active analytics while collection is off,
  or activate collection before the matching policy is effective.
- **Owner-confirmed GA4 administration is complete:** event and user retention
  **14 months**, reset on new activity **disabled**, DPA entity **owner as a natural
  person**, Primary Contact configured, Google Data Processing Terms accepted and
  saved, Georgian wording approved. These account steps were not repeated or
  represented as independently reverified. Data Processing Terms acceptance does
  not substitute for the separately gated Google User Data Collection
  Acknowledgement. The owner's decision not to commission a separate Georgian-law
  international-transfer assessment is recorded; it is not independent legal
  compliance verification and is not reopened as a new assessment task.
- The previous policy draft is retained as historical review evidence. Its open
  retention/DPA/legal-review placeholders are superseded by these owner decisions;
  the current approved wording is in `apps/web/src/content/privacy-policy.ts`.
  **GA4 and IndexNow remain inactive.** Combine remaining safe-path/payload,
  sensitive-context, real pageview/visible-chapter deduplication and account
  automatic-event checks with the final authorized activation verification.

#### IP-address factual qualification — approval still needed

The owner's sentence `Google Analytics 4 არ ინახავს მომხმარებლის IP მისამართს.`
was preserved verbatim locally, not silently rewritten. Google's general
[regional collection guidance](https://support.google.com/analytics/answer/11598602?hl=en)
still describes discarding IPs before logging, but its more specific current
[EU/Switzerland/UK guidance](https://support.google.com/analytics/answer/12017362?hl=en)
limits the no-log/no-store statement to those regions. Its separate
[non-EU/Switzerland/UK guidance](https://support.google.com/analytics/answer/16871531?hl=en)
says IPs are collected/used for basic functions, including spam filtering and
coarse geography, then raw IPs are discarded without association to user IDs.
This regional qualification matters for Georgian traffic. No claim that Google
never receives/processes an IP should be inferred from the approved sentence.

**Exact proposed replacement for owner approval (not applied):**

> Google Analytics ტექნიკურად იღებს და იყენებს IP მისამართს, მათ შორის მიახლოებითი მდებარეობის დასადგენად. Google-ის რეგიონული წესების მიხედვით, ევროკავშირის, შვეიცარიისა და გაერთიანებული სამეფოს მომხმარებლების IP მისამართები არ აღირიცხება და არ ინახება; სხვა რეგიონების მომხმარებლების IP მისამართები გამოიყენება სერვისის ძირითადი ფუნქციებისთვის და გამოყენების შემდეგ იშლება. Google-ის განცხადებით, დაუმუშავებელი IP მისამართები მომხმარებლის იდენტიფიკატორებს არ უკავშირდება.

Resolve this factual wording before publication/activation. No Google account,
consent mechanism, collection flag or advertising setting was changed here.

#### SQL lifecycle reproduction and remaining gate

New controlled local traces use the installed Prisma/SQL Server adapter **7.10.1**,
the existing connection policy and two concurrent calls to actual category
services. There are no global timeout/pool/dependency changes or automatic retries.

- Ordinary concurrent creates passed (~1.9 s). Concurrent updates passed (~4.9 s
  total). The first update-control attempt had a **diagnostic harness mistake**:
  unordered fixture rows were paired with different slugs, triggering the expected
  namespace collision guard. The corrected control preserves each row's slug.
  This explains that attempt, not the original `ENOTBEGUN`.
- Callback execution after a five-second transaction expiry and an in-flight
  `WAITFOR` across expiry produced **P2028**, with traced rollback and a usable
  connection afterward. These controls did not reproduce `ENOTBEGUN` naturally.
- A diagnostic-only delay **between Prisma's query guard and driver execution**
  reproduced **ENOTBEGUN**: transaction began at trace +8,873 ms, rollback started
  +13,888 ms, rollback ended +13,960 ms, and the delayed driver query failed
  +14,563 ms. This confirms a late-operation/closed-transaction mechanism; it is
  not failure to begin or cold connection acquisition in that fixture.
- A separate write-safety case updated one private fixture inside the transaction,
  delayed a later write across rollback and confirmed the earlier write was
  rolled back and the late write did not apply. All owned fixtures were removed.
  Connection reuse passed. Privacy/erasure tables and startup code were untouched.
- **Remaining uncertainty:** the original run has no corresponding adapter trace.
  Its exact trigger (queueing/expiry/resource contention/another abort) is not
  established by fault injection. Local event-loop maxima were ~0.46–1.01 s.
  Passing ordinary concurrent/sequential samples does not prove contention safety
  under the final combined workload. Keep this release gate open. Next focused
  step is a traced combined local resource case in the final source/runtime
  qualification, retaining begin/query/rollback timing and atomicity evidence;
  change runtime code only if an actual failing interleaving is established.

#### B1 media qualification decision and conservative backfill

Reused the existing media/security/quality evidence; no broad suite was rerun.
A **new Linux resource-budget check** used the existing qualified runtime image
`learntm-startup-hotfix:20261213` (image `942043c4b1cc`), Node **24.23.0**, Sharp
**0.35.6**, libvips **8.18.8**, the current worker, **one CPU / 224 MiB** cgroup
budget, no network and only synthetic private fixture mounts. No image build,
website container, production operation or new Azure resource was involved.

- A 1400×2000 detail fixture (81,421 input bytes) completed five variants in
  **29.695 s**, sampled/reported worker RSS **235,454,464 bytes** (~224.5 MiB).
  Container-accounted memory peak was **198,995,968 bytes**, with no recorded OOM;
  RSS and cgroup accounting differ and must not be equated.
- A 29,559,910-byte RGB16 cover failed after **41.153 s**, with libvips
  `timeout: 95% complete / VipsImage: killed`; no complete manifest/result was
  produced. No OOM was recorded. This is a controlled failure, not a pass.
- These isolated local Linux measurements do **not** qualify the actual B1 app,
  uploads, SQL, workers or latency together. They are new evidence against treating
  the prior Windows successes as B1 approval. The 224 MiB surrogate approximates
  the already measured narrow headroom, rather than pretending to simulate the
  whole App Service environment. Existing production findings (memory up to 87%,
  response tails 19.825 s) are reused without new production diagnostics/load.

**Decision: the on-app 64 MiB / 24 MP large-input path is not qualified for B1.**
Do not enable it on the basis of smaller-file success. Keep the current 512 MiB
available-memory admission, one-job/no-queue behavior, 384 MiB worker-RSS ceiling,
CPU/thread limits, deadlines and fail-closed publication. Do not lower admission
thresholds or increase concurrency/timeouts to make a job run. App Service apps,
WebJobs and other work share plan resources ([Microsoft](https://learn.microsoft.com/en-us/azure/app-service/overview-hosting-plans)).

**Prepared conservative initial processing envelope:** zero new in-app processing
jobs until combined B1 qualification; one offline/operator job at a time on the
existing owner workstation; first candidates at most **8 MiB encoded**, **4 MP**,
**4 channels**, **32 MiB decoded estimate**, longest edge **4096**, preserving the
existing quality/original/variant rules. These are initial **operator selection
limits**, not silently implemented/requalified global API limits or a guarantee
that every matching file is safe. Reject/defer exceptional/animated/16-bit-large
inputs for separate offline preparation; do not change or replace existing public
original URLs. The Linux small-file RSS result means even this reduced envelope
cannot be called safe for in-app B1 execution without whole-site evidence.

**Controlled backfill procedure prepared; not executed:**

1. After separate release/data-write approval, preserve SQL/Blob checkpoints and
   privacy-ledger continuity; apply only the reviewed additive migration/grants,
   and verify the compatible rendition-delivery artifact first. Do not restore an
   old database over the erasure ledger or modify existing immutable originals.
2. Use the existing authenticated source/operator workspace on the owner computer,
   not the stripped artifact. Start with the existing script's **dry run** and
   `--limit=1`; remote access additionally requires its explicit
   `--allow-production`. Pre-screen candidate original bytes/dimensions/depth
   against the envelope before applying. No credentials belong in command logs.
3. Process **one item** using the existing `--apply --limit=1` path, retaining the
   ID, source hash, profile/version, output hashes and cursor. Stop on any failure,
   429/503, timeout, unsafe memory, partial manifest or public-latency regression;
   do not advance the cursor on failure or automatically loop through failures.
4. Verify byte-identical original/old URL, complete manifest-only publication,
   responsive candidates, ETag/304 and real-image visual quality. Reconcile item
   and queue state. Only then consider the next single item; no parallel operator
   or in-app backfill. Resume with the recorded cursor and explicitly revisit
   failed items. No blind global backfill or overwrite of published v1 variants.
5. Actual B1 combined resource/readiness/first-homepage/worker/SQL qualification
   remains a release blocker for in-app processing. If it cannot fit, keep the
   offline route and conservative admission; do not upgrade the tier. Rollback
   must retain compatible delivery after TIFF/manifest publication.

**Precise next release steps:** resolve owner IP wording; finish the traced combined
SQL/resource qualification or isolate/defer the unsafe processing path; approve
the concrete conservative media/release envelope; complete existing additive
migration/grant and protected-state review; perform the separately authorized
frozen-input final build/artifact qualification and consolidated release. Pair
policy effective date/publication with actual analytics activation and run the
remaining payload/duplicate-view checks then. Preserve the homepage acceptance
exception, deployed privacy/readiness hotfix, responsive static-card fix and all
prior gates. Build/deployment workflow optimization is still the final separately
approved technical stage. No commit, push, build, deployment, production migration,
restart, Azure change, GA4 or IndexNow activation occurred in this continuation.

Final focused verification: **2 activation-gate tests passed**, all **3 responsive
sharing checks passed**, the final paragraph remains visually clear at all three
widths, and the standalone policy/modal text matches with **zero analytics
requests**. TypeScript and whitespace checks passed. All **808** files from this
continuation's baseline remain present, with no unexpected changes; deployed
startup/readiness files, Terms, the historical policy draft, media worker/limits,
static-card optimization and dependency files match their baseline hashes. Only
the authorized shared policy text changed; its inactive version and last-modified
date match the previous policy exactly. HEAD/branch are unchanged and nothing is
staged. Private traces, screenshots, source hashes and resource results are under
`release-followup-20261213`; prior evidence was retained.

The Linux resource probe called the decoder directly with synthetic fixtures; the
normal 512 MiB admission would refuse its 224 MiB constrained environment. It did
not bypass any production gate. Fixture generation emitted a Fontconfig warning;
that is not evidence of a production image failure, and no Linux visual-quality
pass is claimed from this budget probe.

**Owner-confirmed alert receipt:** the owner confirms receipt of the Azure
incident alert email. Delivery validation is closed; no additional alert test,
receiver change or monitoring configuration change is required.

### Approved local implementation checkpoint — 13 December 2026

**Focused continuation:** (1) lightweight, read-only production HTTP,
DNS/TLS, crawler, page/image/cache and Azure resource/SQL diagnostics following the
owner's reported slowdown; distinguish application evidence from external-tool
retrieval failures and assess the already pending rendition pipeline; (2) minimal
reusable article-only sharing immediately before the existing CTA, native sharing
on supported mobile/tablet devices and an accessible desktop/fallback menu.
Preserve prior qualification and the unresolved concurrent `ENOTBEGUN` gate.
No production changes, load tests, tier changes, rebuilds or external activation.
The unpublished privacy-policy proposal remains unchanged pending owner review.

#### Focused production performance evidence — 13 December 2026, UTC

Bounded sequential public GETs were measured at 16:11–16:15 UTC from the owner's
computer, plus read-only Azure metrics/log access and three trivial SQL reads.
These are point samples, not load tests or field CWV measurements. First sample
does not mean a cold application/browser cache; curl does not retain a browser
cache. Azure metrics use 5-minute buckets through approximately 16:15 UTC. The
00:00–10:45 window includes the incident and is **not** a healthy baseline.

| Check | Measured result and interpretation |
| --- | --- |
| Requested public URLs | Both sleep-article hostnames, www robots and sitemap returned **200** on both direct passes. Bare hostname currently returns 200 without redirect; the already implemented, undeployed canonical redirect remains pending release. |
| DNS/TLS | Both names resolved to `20.43.43.44`; certificate validation passed, with matching hostname certificates valid 4 December 2026–4 June 2027. No DNS/TLS failure was reproduced from this vantage point. |
| HTTP redirects | Plain HTTP on both article hostnames returned **301** to HTTPS on the same hostname. HTTPS bare-to-www consolidation remains the already pending local canonical correction. |
| Public crawler access | Googlebot-labelled GETs returned article **200**, TTFB **1.351 s**, and robots **200**, TTFB **0.448 s**. Robots permits public pages. This tests the response to a user agent, not traffic from Google's verified crawler network. The external web-access tool failed on all four URLs while direct requests succeeded; its failures alone do not establish a current application outage. |
| Article timing | Bare host first/subsequent TTFB **2.754/1.659 s**, total **2.975/1.778 s**; www **1.235/1.637 s**, total **1.316/1.898 s**. www TLS setup itself varied **0.502/1.098 s**. HTML was ~20.6 KB compressed with dynamic/private/no-store headers. No consistent subsequent-page speedup or proven historical regression follows from these samples. |
| Robots / sitemap | www robots TTFB **0.401/0.519 s**; sitemap **0.398/0.498 s**, all 200. Sitemap is the deployed static inventory, which omits individual articles; the completed publication-aware inventory and public-media crawler exception remain pending deployment. No separate SEO reassessment was performed. |
| Static hero and optimizer | Original hero JPEG **1,582,966 bytes**, total **1.275/1.003 s**, `public,max-age=0`. Existing Next `w=828&q=90` WebP **65,804 bytes**: cache **MISS → HIT**, TTFB **1.239 → 0.382 s**, total **1.382 → 0.531 s**, 14,400-second cache lifetime and `Vary: Accept`. Optimization/cache work; a MISS does not establish that today's restart evicted this specific variant. |
| Confirmed static-card inefficiency | Related-card JPEG **1,410,145 bytes**, total **1.008/1.028 s**, `max-age=0`, served directly despite its much smaller display. The pending uploaded-media rendition pipeline does not transform `/images/` artwork passed to raw `MediaImage`. A focused local fix now uses existing `EditorialImage` with `fill` and existing responsive `sizes` in `PostCard`, retaining uploaded-media manifest delivery and aspect-ratio layout. No global image/cache setting or dependency changed. |
| Blob-backed public media | A public book cover `/api/media/64bb058c-a8a9-4f62-b913-9912888cd68e` returned **200**, **284,984 bytes**, TTFB **0.613/0.666 s**, total **0.928/0.994 s**, one-year immutable caching. The deployed path queries SQL and buffers Blob bytes through App Service. Pending renditions add responsive immutable variants and streaming/conditional delivery, but uncached transfers still traverse B1; no CDN or new service is introduced. |
| Resource headroom | After 11:30 UTC: B1 CPU mean of 5-minute means **33.2%**, sampled maximum **81%**; memory mean **78.3%**, maximum **87%**, latest bucket mean **84%**. HTTP queue maximum **0**. Application working-set maximum **529,098,410 bytes**. These metrics demonstrate limited headroom, not proof of the cause of each slow request. Preserve B1. |
| Server latency / errors | After 11:30 UTC, **0 recorded HTTP 5xx** across **439 requests** in the captured metric window. Mean of populated response-time bucket averages **0.689 s**, maximum **19.825 s** at 15:55 UTC; another maximum **16.743 s** at 16:00. Slow tails are real even though current availability checks passed. No per-path/request trace identifies those requests. |
| SQL | Post-recovery CPU/DTU maximum **3%**, worker maximum **7%**, session maximum **2%**, with **0 recorded failed connections/deadlocks**. A fresh owner-CLI connection took **7.753 s**, including client/token/network setup; warm `SELECT 1` round trips were **698/174/226 ms**. This is not Prisma acquisition timing or proof that SQL transaction initialization is fixed. No write query or migration was run. |
| Blob service | Availability samples **100%**; mean server-latency bucket average **8.33 ms**. There were tails: server maximum **532 ms** at 15:10, E2E maximum **6,824 ms** at 15:55 while that bucket's server maximum was **32 ms**. This suggests transfer/client-side delay in that interval, without identifying a particular image or proving causation. |
| Logs and causal limits | Available platform logs show the recovered start at ~11:00 UTC and no later start in the retained files (latest platform file mtime ~11:01). Detailed application filesystem logging, HTTP filesystem logging, failed-request tracing and detailed errors are off. The files contain no observed OOM/image-error signatures, but this limited coverage cannot establish absence of application errors or slow SQL. No logging configuration was changed. |

The exact hotfix source comparison changes readiness/privacy startup/maintenance,
privacy service and its test, not image delivery. Evidence supports oversized
static cards and a measurable first-variant optimization cost, plus resource and
latency tails. It does **not** establish that the startup correction introduced a
new image-delivery defect or fully explain the owner's perceived slowdown.
Protected raw logs are encrypted; public timings and sanitized metric summaries
are retained privately under `performance-sharing-20261213`. No credentials,
connection strings, protected form data or private media were included in this plan.

#### Article sharing continuation

Implemented a reusable client control injected only by the public article route,
after final content/sources and immediately before an existing CTA. Preserved
stress/heart/sleep layouts receive the same slot; articles without a CTA receive
it at the end. Existing closing padding is reused where safe; no extra section
gap, banner, counter or colorful social icons were added. Trigger is right-aligned,
borderless, transparent, with a small share icon and `გაზიარება`.

Supported mobile/tablet contexts use native Web Share with the resolved canonical
article URL and title. Desktop and unavailable/failed native sharing use one compact
menu: Facebook, WhatsApp, Telegram, `ბმულის კოპირება`. Native `AbortError` is
cancellation. The URL comes from the existing descriptor/canonical resolver and
removes query/fragment data; Open Graph remains supplied by existing metadata.
Menu semantics, arrow/Home/End navigation, Escape, Tab/focus-leave dismissal,
outside-pointer dismissal, focus restoration and clipboard success/failure status
are implemented without SDKs, tracking, dependencies or third-party calls until a
visitor explicitly follows a sharing link. Admin previews, listings/cards, books
and reader routes do not receive a sharing slot.

Focused verification completed on the running host HMR server at **390/820/1440
px**. Nine interaction groups passed across the retained mobile and remaining
tablet/desktop runs: native success/cancellation/failure selection, canonical
URL payload without test query/hash, desktop/custom social links, clipboard
success/failure, unsupported-native fallback, menu keyboard navigation and focus
restoration, Tab/Escape/outside dismissal and absence from listings/books/cards.
The native API was stubbed in-browser to exercise deterministic outcomes; no real
OS share sheet or external social posting was invoked. A physical-device native
sheet check remains a release/manual check, not an inferred pass.

All three preserved articles render exactly one sharing control immediately
before their existing CTA; the evergreen article has one at the end. Static-card
responsive candidates and visible aspect-ratio layout passed at the tested widths.
The mobile local related image selected `w=384&q=75` and delivered **5,702 bytes**
as WebP versus the measured **1,410,145-byte** production original. This single
sample is not a universal size/quality guarantee or a B1 capacity qualification.
Desktop/mobile menu previews are retained in ignored `private/article-sharing/`;
the live preview is `/blog/meditatsia-uketesi-dzilistvis`, at the article end.
TypeScript and whitespace checks passed. Prior unrelated implementation, reader,
consent, media, cancellation and privacy qualification was retained, not rerun.

The unpublished privacy proposal remains unchanged (SHA-256
`492c71d58501d30270121350ccc4047de7d1d464c73b72f3e2a7375d553d0b15`).
Remaining release gates include the unresolved concurrent SQL `ENOTBEGUN`, existing
B1 startup/first-homepage/media/worker memory-CPU qualification, cold optimizer
variant cost for the static-card fix, rendition backfill/quality and immutable URL
preservation, owner policy/factual-content review and prior Google Rich Results
service limitation. No claim of permanent SQL resolution follows from sequential
passes. No production build, restart, deployment, configuration, tier, migration,
GA4 or IndexNow activation is authorized by this continuation.

- Phase A: canonical HTTPS www redirects for public GET/HEAD routes, shared
  canonical/noindex rules and specific public-media crawl exceptions. Existing
  API/auth/origin/health protections remain intact.
- Phase B: additive category/tag/contributor management, collision-safe category
  URLs and identity-based rename aliases; private/indexability controls; internal
  tag normalization/merging and relevant related-content ranking. Existing labels
  and revisions are preserved. Empty categories stay out of public discovery.
  Missing biographies, founder status, authorship/translation/edition facts are
  owner editorial gates; no invented facts or individual teacher pages.
- Phase B reader: one chapter body per direct SSR URL, independent canonical and
  metadata, progressive adjacent loading in both directions, measured distant
  placeholders, crawlable TOC/previous/next links, preserved preferences/media/
  copy deterrence and chapter-position progress. Dark background is the exact
  existing mobile `#241c28` across mobile/tablet/desktop; normal/sepia unchanged.
- Phase C: shared static/article/evergreen/book/chapter/category descriptors,
  deterministic metadata, meaningful public dates, factual escaped JSON-LD and
  publication-aware sitemap. Search/user/grounding crawler groups repeat private
  restrictions; dedicated training groups are restricted where independent
  controls exist. Explicit Google-Extended access preserves grounding because its
  training/grounding control is coupled. Recheck Microsoft before 1 February 2027.
- Phase D: exact public IndexNow key file plus transactional SQL coalescing outbox,
  removal URLs, generation-safe acknowledgements, leases, 50-URL batches, 5-second
  transport timeout, bounded retry/Retry-After and permanent/exhausted failures.
  The existing minute scheduler calls an independent authenticated processor;
  email switches/failures and privacy startup do not gate it. **Remote submission
  remains off.** One deduplicated initial inventory is an approved-activation task,
  not a repeated whole-site submission.
- Phase E: Basic Consent Mode implementation, equal acceptance/rejection,
  six-calendar-month preferences, expiry/version/cross-tab/loading-race handling,
  footer/reader withdrawal controls and clean reload when necessary. Explicit
  pageviews track actual visits/visible chapters, never prefetches; success hooks
  require confirmed server success, current consent and approved context without
  form/registration identifiers. **Production analytics remains off**, reviewed
  path allowlists are empty by default, advertising consent stays denied, and
  disabled production does not gather advance consent against unpublished text.
- The additive discovery migration was applied **locally only**, after a native
  COPY_ONLY/CHECKSUM SQL backup and RESTORE VERIFYONLY. Existing content, media,
  registrations and privacy records were not seeded/reset. Prepared narrow runtime
  grants are in `scripts/release/discovery-runtime-grants.sql`; neither these nor
  production migrations have been executed.
- Focused local lifecycle/browser checks passed: immutable published/draft
  separation, unchanged public dates, category rename/reclaim and collision
  guards, safe tag merging/recommendations, sitemap noindex/empty/unpublished
  exclusions, removal outbox capture, one-body direct chapter SSR, forward/back
  reader URL synchronization, exact dark colors and consent previews at 390/820/
  1440 widths with zero analytics requests. Authenticated category creation,
  inline tag creation and editorial API access/no-store boundaries passed.
  Private evidence remains outside commits; the final verification record is
  maintained with the implementation checkpoint.
- Owner visual review is complete for category colors, rounded buttons, active
  state and the category/tag architecture. The consent design, placement and
  equal buttons are preserved. The exact approved Georgian title, body, policy
  link and buttons (`არ ვეთანხმები` / `ვეთანხმები`) are implemented. Six-month
  persistence, expiry, version renewal, withdrawal and cross-tab behavior remain.
- Removed `გაშვებამდე ვერსია` from both legal modals and standalone legal pages,
  removed the consent banner review label and reduced modal header whitespace
  while retaining the close button. The shared Privacy Policy and Terms source
  text, including existing website descriptions, remain byte-identical. Internal
  diagnostics and `/discovery-review` remain available locally.
- The unpublished [Georgian policy proposal](analytics-privacy-policy-draft.ka.md)
  identifies exact additions to sections 3, 4, 6, 7 and 8 and quotes the two
  paragraphs to replace in section 10. Changes concern analytics/consent only.
  Owner policy approval, saved GA4 retention and provider/transfer facts remain
  pending; the revised policy has not been published. No Terms rewrite or public
  editorial policy was introduced.
- Remaining verification resumed from the checkpoint: **11 isolated storage
  checks passed** with an awaited SQL preflight. A previous concurrent run failed
  at a category update with Prisma 7.10.1 / SQL Server adapter `ENOTBEGUN` after
  earlier awaited queries in the same callback. This does not establish a cold
  acquisition failure or skipped begin. The driver reports the error when the
  transaction's acquired connection is absent. Timeout/rollback under contention
  remains a hypothesis. No global timeout/pool change, transaction retry or
  dependency change was made. Retain transaction/resource qualification as a
  release concern; a passing isolated run does not prove the cause eliminated.
- Actual blog-to-books client navigation now passes: canonical metadata and
  route-owned JSON-LD match the destination without the previous collection graph.
  The earlier timeout did not recur in a fresh session. Public canonical redirects,
  readiness exemption and disabled-analytics behavior also passed. Google Rich
  Results remains blocked by its external service/login error; no success is
  claimed and no further retries were made. Prior Schema.org, reader `#241c28` /
  `მუქი`, privacy and consent qualification results are retained.
- Final presentation checks passed on the running host dev server: actual listing
  category placement and populated navigation at **390/820/1440 px**, mobile wrap,
  no horizontal overflow, category-link navigation and selected-category styling.
  Temporary local noindex fixtures were removed and affected outbox rows restored;
  existing category membership was not changed. The first category route needed
  **31.0 s**, including **27.8 s** of dev compilation, exceeding the check's 30 s
  deadline. Only the unfinished click check was repeated with a suitable dev
  deadline and passed; this is not evidence of a production navigation defect.
  Approved consent wording/equal controls, both modal close buttons and standalone
  legal-label removal passed with **zero analytics requests**. Final TypeScript
  and whitespace checks passed. All 757 baseline files remain present, all five
  deployed startup-hotfix files and both shared legal source files are unchanged,
  HEAD/branch are unchanged, and nothing is staged.
- No production build, commit, push, deployment, Azure/GA4 setting change,
  production migration, restart, tier upgrade, analytics collection or IndexNow
  submission occurred. Existing media/cancellation/Workspace qualification is
  reused; startup hotfix source and privacy gates remain preserved.

**Release return conditions:** owner IP-qualification wording and factual-content review; current
production baselines; existing pending media migration plus discovery migration/
scoped-grant review; B1 combined startup/first-homepage/sitemap/reader/worker/media
CPU-memory qualification, conservative upload/concurrency limits and offline
handling of exceptional images; original-media/immutable-URL preservation and
controlled resumable backfill; ledger/registration/queue/Calendar reconciliation;
one separately authorized frozen-input qualified consolidated release. Keep the
homepage-timeout exception, transaction-acquisition uncertainty and startup
resource observations below. Do not use a tier upgrade or production load test.

**Deferred items remain:** Search Console/Bing indexing/reporting and field CWV
after data; search/AI citation monitoring after meaningful observations; GA4
saved-state/privacy/internal-traffic/payload checks, safe Enhanced Measurement,
history-view deduplication, acknowledgement/activation/key events; unified Georgian
dashboard only after real data and free Bing integration feasibility without
unapproved connector costs; owner editorial policy; future professional/tag pages
only on genuine need; teacher/account integration when needed; campaign-only
Meta Pixel/advertising features after approval/privacy review; Microsoft February
2027 review; **30 December 2026 recovery and DMARC reviews**; startup latency/
readiness and resource follow-up; media qualification/backfill; and final separately
approved build/deployment workflow optimization. Earlier detailed deferred tables
and unrelated pending work remain in force.

The interrupted natural token observation is closed as **accepted incomplete**,
not a renewal pass. The owner explicitly accepts the temporary unresolved risk
of the announced December Node security release while retaining Azure managed
Node 24 LTS. Review disclosures on or after **9 December** and verify Azure's
actual main-container patch level; that follow-up is not an unresolved launch
approval or an automatically scheduled background job.

At the preceding 9 December production checkpoint, meeting registration, corporate intake, automatic
Workspace delivery and the singleton worker were activated with the existing
privacy readiness settings. The 7 December release-preparation read-only check
confirmed the active configuration and resolved secret references; it changed no
production settings. See the final 6 December activation checkpoint below and
the [consolidated release plan](consolidated-release-20261207.md) for historical context.
Public indexing has a separate control. Historical collection/editor checklists and earlier NO-GO
snapshots below are not current blanket public-reading gates. Recovery evidence
remains protected through its **30 December 2026** review.

## Production incident and development reconciliation — 13 December 2026

All times in this checkpoint are **Asia/Tbilisi (UTC+04:00), 13 December 2026**.
Protected operational evidence, encrypted configuration/SQL/ledger checkpoints,
release manifests and monitoring histories remain outside Git under
`%LOCALAPPDATA%/learnTM/prelaunch/startup-hotfix-20261213/`.

### Incident evidence and failure mechanism

Both public hostnames returned HTTP 500, independently confirmed by the owner in
Chrome. App Service control-plane status Running did not imply application health.
Next.js instrumentation awaited privacy maintenance; the independent erasure-ledger
replay failed with Prisma **P2028, unable to start a transaction in the given time**.
The rejected instrumentation promise remained failed for that process, blocking
normal request handling. An owner-approved single restart reproduced the failure.

The deployed stack was Next.js 16.4.6, Prisma/client and SQL Server adapter 7.10.1,
mssql 12.8.3 and tedious 20.4.4. Replay previously used Prisma's **2000 ms acquisition
maxWait**; the adapter/driver acquisition/connect allowance was 15000 ms. Adapter
connection validation closes its test connection and does not prove the subsequent
application pool/transaction is warm. Transaction acquisition encompasses obtaining
the connection and beginning the transaction; it is separate from the retained
5000 ms transaction execution timeout. The actual Prisma runtime reproduced a
2250 ms acquisition failure and late rollback, while the scoped acquisition budget
accepted that delay. This establishes the failed acquisition gate and unsafe cold
startup budget, **not the precise source of production latency**.

Remaining uncertainty: production evidence does not isolate cold socket/TLS,
managed-identity/token acquisition, pool checkout, SQL BEGIN initialization, startup
concurrency or CPU scheduling as the dominant delay. No production timing trace
proved a specific component. SQL was online and responsive with no observed
blocking/pressure sufficient to establish a SQL outage; Key Vault references were
Resolved and existing settings/permissions were preserved. Do not blindly increase
global timeouts or pool sizes, or claim the latency cause is solved by a restart.

The owner's GitHub Connector authorization preceded discovery, but available
repository/workflow/deployment/Azure evidence did not establish causation. The last
production release/push was 9 December; no connector-caused deployment or credential
change was demonstrated. Installation audit evidence was unavailable. Timing alone
is not a root cause.

| Time | Evidence / action |
| --- | --- |
| 05:03–05:12 | Platform instance replacement observed; last recorded healthy worker heartbeat approximately 05:12:06. This does not establish the exact outage onset. |
| 05:10:29 / 05:20:49 | Azure HTTP5xx / dependency-health alerts fired; owner action-group execution is recorded at the same timestamps. |
| 09:49:17 | Earlier single owner-authorized restart failed again with replay P2028. |
| 14:47:48 | Approved recovery stop submitted once; Stopped and protected stopped-state checkpoints confirmed. |
| 14:52:10 | OneDeploy `74b24f6b-cdcd-4ac2-9899-e891431af625` completed. Exactly one approved ZIP submission, restart disabled. |
| 14:56:10 | Authoritative payload report: all 13821 files matched, zero mismatches after 120 retained Next files were corrected only from verified OneDeploy staging. Client timeout was not retried. |
| Before start | Both approved warm-up settings merged in one update while Stopped; exactly two differences confirmed. |
| 14:57:35 | One controlled start submitted. No additional restart call. |
| 15:00:24 | Independent Blob operational log recorded maintenance_success, with zero newly retained-expired registration/corporate erasures. |
| 15:01:34 | /api/ready returned 200 after earlier startup timeouts/503. |
| 15:02:08 | Initial apex homepage acceptance timed out after 30000 ms; subsequent 15000 ms observations also timed out across both homepages. Further recovery actions stopped. |
| 15:03:07 / 15:03:42 | Two natural singleton minute worker executions completed successfully, with matching healthy SQL heartbeats. No manual worker trigger or live test submission. |
| 15:04–15:05 | Read-only follow-up: both homepages and both-host blog/books/robots/sitemap/readiness/operational-health checks returned 200 without additional corrective action. Homepages measured about 2.54 s / 1.49 s. |
| 15:05–15:07 | Protected/configuration/resource reconciliation completed. Recovery confirmed by owner; initial homepage timeout retained as an acceptance exception, not an unconditional initial acceptance pass. |

### Deployed correction, preservation and readiness

Only the four startup/privacy/readiness source files and permanent startup regression
test are in source commit `0d726aa6e660f7485dcb7fa501a797216e18ddb2`. Generated files,
credentials, private reports, fixtures and pending media/cancellation/UI/SEO work
are excluded. The committed source matches the deployed frozen input; the commit
parent is exactly `16f3eb0f2b8ade1c71e125a54218bee1acebe7ed`.

The fix awaits SELECT 1 before maintenance, allows at most two sequential preflight
attempts only for classified transient failures (1000 ms delay; 90000 ms overall
preflight deadline), shares maintenance/initialization promises and marks readiness
only after complete successful initialization. Replay alone uses
`{ maxWait: 15000, timeout: 5000 }`. Replay P2028 is never automatically retried;
permissions/authentication/configuration failures remain fatal. No global timeout,
pool size, dependency or privacy/erasure guarantee was weakened. The existing
awaited instrumentation gate remains fail-closed; failed initialization cannot
serve protected or public handlers. Public availability was not decoupled from it.

The independent /api/ready checks initialization, SQL, private media and the
independent ledger; it excludes the worker heartbeat. Initialization does not call
readiness or wait for the worker, so no circular dependency was introduced.
/api/health still checks operational worker health; its App Service health-check
path is unchanged. The only production setting differences are:

```text
WEBSITE_WARMUP_PATH=/api/ready
WEBSITE_WARMUP_STATUSES=200
```

Exactly one stop/deploy/settings-update/start sequence was used; both settings were
applied while Stopped after the compatible payload was verified, avoiding a
settings-triggered launch of the old artifact or an extra restart. All four Key
Vault references resolved. Ledger identity/generation/content, protected records,
queues, deletion tasks/receipts, SQL permissions and 16-entry migration history
were unchanged; only the natural worker heartbeat advanced. No data, ledger,
media or database restore occurred. Retain prior compatible ZIP and encrypted
settings; rollback never restores an old SQL snapshot over ledger truth and is
not automatically authorized after a failed acceptance check.

Reuse completed 25/25 focused Linux checks, TypeScript/lint, actual Prisma delayed
acquisition/late cleanup tests, isolated real-SQL idempotency/privacy tests and
compiled cold-start/failure/readiness evidence. No tests or builds were repeated
for this reconciliation. The source-only hotfix branch push did not match the
existing build workflow's branch filters; the development branch was not pushed.
The development checkout integrated by fast-forward with no stash/conflict and
zero staged unrelated files. Its 752 unrelated recorded files and original pending
status were verified intact before this deliberate plan edit. This document,
including its earlier pending changes, remains uncommitted.

### Resource observations and media-release return gate

The existing Azure **B1** tier is a fixed constraint. Plan CPU climbed from 42–52%
to 90–100% during startup/acceptance, peaking at 100%, then fell to 63% and **52%**
in the latest 15:05/15:06 minute samples. Plan memory reached **80–81%** and remained
81%; app working-set minute averages peaked around **382 MiB**. Sampled SQL CPU
peaked at 1.33%, with data I/O 0%. Collected post-start platform logs showed startup
probe success and no P2028, instrumentation failure or out-of-memory event. These
observations do not prove spare B1 capacity or assign the latency cause. The
readiness-to-first-homepage gap remains a reliability follow-up.

**Before any media optimization production release:** qualify the exact combined
candidate's cold and warm startup, first homepage/readiness latency and scheduled
privacy/worker behavior on the existing tier. Exercise approved worst-case upload,
decoded-pixel/output budgets, simultaneous reads and explicitly bounded image
processing/backfill concurrency; measure whole-plan and web/worker CPU, memory,
OOM/restarts, SQL acquisition and privacy-gate behavior over representative steady
load and startup. Require documented headroom for normal traffic plus maintenance
and image processing, bounded failures/cleanup, preserved originals/legacy URLs and
TIFF-compatible rollback. Reuse prior functional tests; add only the resource/
integration checks required by this incident and combined release. Reduce limits,
concurrency or processing batches and manually preprocess exceptional files if B1
cannot support the approved limits. **Do not upgrade resources or introduce a new
service/dependency to fit image processing.** Additive production media migration,
least-privilege review, controlled backfill and deployment still require separate
approval. No media work was included in this hotfix.

### Availability monitoring: detection and owner receipt confirmed

Read-only inspection found seven enabled metric alerts, including HTTP5xx
(total > 0 over 5 min) and dependency HealthCheckStatus (minimum < 100 over 5 min),
both evaluated every minute and routed to enabled learntm-ops-owner. Health check
remains /api/health and Always On is enabled. Resource/Service Health and SQL backup
policy activity alerts also remain enabled. No alert-processing suppression rules
or Azure availability web tests were found in the inspected subscription.

Alert history **proves detection and action-group dispatch**: HTTP5xx fired at
05:10:29 (and later episodes); dependency health fired at 05:20:49 and resolved at
15:07:56. ActionsTriggered explicitly records learntm-ops-owner execution. The
alerts were not suppressed. It would be incorrect to attribute the missed owner
attention to absent/disabled detection. The enabled group has **one email receiver
only**, with no secondary push/SMS/voice/webhook. Its recipient matches the Azure
sign-in account, but differs from repository Git owner email; neither comparison
proves the owner's intended monitored inbox. Addresses are withheld here.

The Azure history alone did not prove inbox delivery. The owner has since
**confirmed receipt of the incident alert email**, closing that uncertainty. No
additional alert test or configuration correction is required. Stateful alerts
do not keep issuing a new alert for the same continuing failure; retain their
existing behavior rather than generating noise.

The owner-confirmed delivery closes the proposed recipient/test follow-up; do not
repeat it. If a later incident establishes a need for an independent owner
channel, that remains a separately approved change. A later lightweight external
GET monitor of the real homepage plus
readiness (200 required; explicit timeout and consecutive-failure notification)
would cover the observed public first-request gap; assess existing/free options
before any new paid Azure monitoring resource. It complements existing detection,
not a prerequisite to prove that today's alerts fired. No notification test,
monitoring/configuration change, automatic restart or escalation message was sent.
See [Azure notification troubleshooting](https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-troubleshoot),
[stateful metric alert behavior](https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-troubleshoot-metric)
and [external availability checks](https://learn.microsoft.com/en-us/azure/azure-monitor/app/availability).

### Outstanding work and return conditions

- The owner-approved local SEO/AEO/GEO implementation is recorded above. Keep
  production and undeployed local behavior distinct; preserve its review and
  activation gates and reuse the existing assessment/search evidence.
- At the next separately approved startup/reliability step, isolate connection,
  identity/pool/BEGIN and CPU timings without sensitive logging; retain bounded
  classified preflight retry, no replay P2028 retry, transaction cleanup and all
  fail-closed privacy invariants. Investigate first-homepage readiness coverage.
- Monitoring notification delivery is now owner-confirmed; no repeat alert test
  or configuration change is required.
- Before media release, satisfy the B1 combined-resource gate above, existing
  additive migration/runtime-grant review and controlled-backfill/rollback gates.
- Preserve **all** pending CTA/address/templates/teacher/admin deletion/book/image/
  cancellation/upload-origin changes and tests listed in the retained checkpoint.
  None was committed, pushed or deployed with the emergency fix.
- The full deferred-task table below remains binding: GA4 basic consent mode,
  acceptance/rejection/withdrawal before any analytics requests, policy and data
  exclusions, owner traffic testing, nonduplicated page views and consented
  confirmed-success events/key events; saved-state verification, intentionally
  unaccepted Google acknowledgement, IndexNow/public-key/publishing-event scope,
  Search Console/Bing/indexing/canonical/field-CWV/AI visibility follow-ups,
  dashboard only after real data, and campaign-only advertising/Pixel decisions.
  Retain future-account/search/User-ID/sharing return conditions, named-recipient
  live-send approval, Node security follow-up, final-stage build/deployment
  optimization and **30 December 2026** protected evidence review. No automatic
  reminder or new external permission is created. Supersede only explicitly
  completed incident/Git steps; all other feature/editorial/privacy/security/
  operations/content/reading/recovery tasks remain pending as previously agreed.

## Retained development checkpoint and pending work — 12 December 2026

**Current next step (13 December): SEO/AEO/GEO implementation planning from the
previously assessed scope**, including shared automatic behavior for published and
future content types and the owner's Search Console/Bing reports. The 12 December
documentation task itself did not perform that assessment. External account setup is distinct from website tracking
implementation, verified indexing and deployed application changes.

Production status is superseded by the 13 December emergency checkpoint above.
The work below is **local, uncommitted and not deployed** unless explicitly
identified as owner-reported external account setup. Preserve all tracked edits,
untracked files, local content/media, private evidence and prior agreed tasks.
This checkpoint supersedes the next-step order and current-state labels in older
dated sections; retain those sections as historical evidence, not fresh results.

### Core priorities and long-term direction

SEO (search engine optimization), AEO (answer engine optimization) and GEO
(generative engine optimization) are core project priorities, not optional
post-launch extras. The long-term goal is to make learnTM.ge **Georgia's most
authoritative, trustworthy and comprehensive Georgian-language educational
resource on consciousness, meditation and Transcendental Meditation, Veda and
Vedic knowledge, Ayurveda, human potential and development, self-development,
physical and mental well-being, holistic well-being, modern science and ancient
knowledge, and related research, books and educational materials**. Do not
restrict the long-term architecture or content strategy to Transcendental
Meditation alone.

Prioritize automatic technical SEO through shared publishing/rendering components
for existing and future articles, evergreen/topic pages, books, chapters/reading
pages, Ayurveda content and future educational categories. Provide sensible
automatic metadata defaults while preserving manual SEO overrides. Assessment
must cover technical discoverability, rendering, crawler access, authorship,
content credibility and performance, and establish automatic
canonical URLs, title/description and social metadata, publication-aware sitemaps,
robots/indexability rules, stable URLs/redirects, appropriate structured data,
internal linking, accessible/indexable full text, responsive media and crawlable
navigation. Private/admin/preview/draft content must remain excluded. Preserve
published URLs, media IDs, revision history, reading functionality and security.

Editorial authority requires clear Georgian explanations, named authors/reviewers,
reliable citations, source provenance, publication/review dates and consistent
organization/topic identities. Distinguish research findings, traditional teaching
and opinion; communicate evidence limits and avoid unsupported health claims.
Build useful topic coverage and cross-links before speculative growth tactics.
AEO/GEO should support legitimate AI search discovery and citation through answer
clarity, attributable facts and machine-readable context. Avoid manipulative
ranking techniques and guarantees of first-place recommendations, indexing or
inclusion in generated answers.

### Completed locally and still pending release

- Retain every 9 December local refinement recorded below: responsive light-CTA
  spacing; exact shared-address display; four confirmation/reminder templates
  without teacher rows and with approved in-person phone links; teacher
  administration/assignments; upcoming/past/cancelled admin grouping; and guarded,
  confirmed deletion of eligible unused meetings. Existing protected history,
  Calendar/Meet associations and unsafe deletion cases remain protected.
- Image pipeline inspection and upload-origin investigation are complete. The
  multipart upload helper now reuses strict `submissionOriginAllowed(request)`:
  both approved HTTPS origins are accepted, missing/foreign origins are rejected,
  and localhost behavior, authentication, CSRF/origin protection, multipart and
  streamed bounds, and file validation remain intact. The narrowly scoped origin
  check did not widen the security allowlist. The upload regression-test
  TypeScript correction is retained without weakened assertions.
- Homepage featured-book investigation is complete: publishing a book does not
  replace manual featured selection. Preserve the admin-selected featured book
  and existing eligibility/publication rules; no production content/configuration
  change is implied by this local checkpoint.
- Shared book refinements are complete: homepage cover/title spacing increased
  approximately 15%, mobile browse button centered and zero chapter counts hidden;
  library featured composition centered on desktop with approximately 20% larger
  desktop covers, unchanged mobile covers, clamped descriptions and no single-book
  carousel controls/reserved space; catalog zero page counts/separators hidden.
  Book detail keeps its approved heavier title, smaller mobile cover/title,
  preserved desktop sizes and spacing, and expandable paragraph-preserving full
  descriptions with Georgian controls, fit detection and indexable text. The
  homepage book-section heading was restored to its original weight matching
  latest articles. Existing typography/colors, manual selection, chapters, SEO
  metadata, content and reading behavior are preserved.
- The upload-first hybrid image architecture is implemented locally using
  existing Sharp, Next.js and private Azure Blob Storage. Raw uploads target
  64 MiB subject to safe qualification; single-page TIFF is supported alongside
  existing formats. Originals remain byte-for-byte unchanged. Isolated workers,
  bounded streaming, decoded-pixel/memory/output budgets, admission/concurrency
  controls, deadlines and cleanup protect the web process. Prepared WebP widths
  are 320/640/960/1280/1920, without upscaling, with justified larger landscape
  hero candidates. Covers/graphs/text/transparency/uncertain content use the
  detail policy; eligible camera photographs use high-quality WebP. Animated
  GIF/WebP originals are retained without complex animated rendition generation;
  no AVIF, fallback-variant duplication, new dependency or new service was added.
- Responsive delivery now covers book/homepage/catalog images, article covers and
  cards, related articles, preserved layouts and structured/HTML/Markdown inline
  article/book images. Ready manifests supply initial HTML `srcset`/`sizes`;
  public requests stream existing immutable blobs with ETag/304 handling rather
  than generate renditions. Static artwork retains existing Next optimization.
  Original download is authenticated; legacy URL bytes/references are preserved.
  Existing media can be processed additively through authenticated admin actions
  or the guarded, dry-run-by-default resumable operator script.
- Image schema/storage changes remain additive: nullable `Media.imageManifest`
  and `Media.imageState`, migration `20261212000000_media_renditions` applied
  **locally only**, and immutable rendition blobs in the existing container.
  Existing release-input/assembly/allowlist code includes the isolated worker;
  this is release preparation, not a built or deployed artifact. See
  [image implementation, limits and production qualification](media-image-pipeline.md).
  Linux/App Service qualification, production migration and controlled backfill
  remain pending. Preserve TIFF-compatible delivery during rollback planning.
- Meeting cancellation inspection and implementation are complete locally. One
  shared Georgian cancellation template uses the approved wording, existing
  branding/sender, shared existing signature, Tbilisi date/time and clickable
  website/phone links. The first transition to cancelled atomically queues one
  notice per eligible registration; repeated saves neither duplicate notices nor
  cancel them. Pending confirmations/reminders stop. Cancellation delivery does
  not require Calendar readiness or a future start instant. Privacy/retention
  checks, locking, durable uniqueness, bounded retries, uncertain-send quarantine,
  operator reconciliation and registration/delivery history remain in use. Admin
  instructions accurately describe automatic queueing and possible delays. No
  migration or additional infrastructure is required for cancellation emails.

Completed verification is reusable; **none was rerun for this plan update**.
Image evidence includes 16 worker/upload checks plus the structured-reference
lookup check, 29.56 MB RGB16 TIFF and near-64-MiB fixtures, exact original/native
normalized pixel checks, resource guards, HTTP/cache/recovery/legacy compatibility,
mobile/tablet/desktop and DPR 3 browser delivery, TypeScript and targeted lint.
Meeting cancellation has 27 targeted checks covering transactional rollback,
eligibility, repeated saves, past-start/Calendar-independent scheduled delivery,
safe retries/uncertain outcomes and existing meeting/email/Calendar regressions;
mobile/desktop previews, TypeScript and targeted lint passed. All new email
delivery verification used mocks, with browser POST requests blocked; no live
cancellation emails or database writes were used. Temporary review routes were
removed. Private previews/evidence remain under `apps/web/private/` (ignored).

Pending worktree inventory includes all prior CTA/location/email/meeting-admin
changes and tests; shared book components/CSS and description control; upload
origin helper/regression test; image worker, upload/processing/storage/delivery
routes and services, responsive renderers/admin controls, operator script,
additive image schema/migration, packaging inputs/assembly/verification; and
cancellation templates/queue/service/editor changes and tests. Preserve every
tracked edit and untracked file, including `docs/media-image-pipeline.md` and this
existing plan. Do not reset, clean, reseed, replace media or discard earlier work.

### External service setup — owner-reported, 12 December 2026

This records the owner's setup report; this documentation task did not access or
change Google/Bing accounts, inspect live reports or install tracking code.
Account setup/submission is not proof of indexing, data collection or consent.

| Service/item | Current record |
| --- | --- |
| Google Search Console | Existing personal Google account; **learntm.ge Domain property**. Ownership successfully verified via DNS TXT at **namespace.ge**. Preserve the verification DNS record. |
| Google sitemap submission | `https://www.learntm.ge/sitemap.xml` submitted; status **Success**. |
| Google homepage inspection/indexing | Homepage live URL test passed; indexing request successfully submitted. Page indexing report is **still processing**. Recheck indexing and sitemap coverage within the next several days after 12 December. A submitted request is not confirmation of indexing. |
| GA4 account/property/stream | Account **learnTM**; property **learnTM.ge**; web stream **learnTM.ge**, URL `https://www.learntm.ge`. Account and stream creation successful. |
| GA4 identifiers | Stream ID **16536678966**; Measurement ID **G-6CXE9788B9**. These identify the future integration; no tag installation is authorized by recording them. |
| GA4 reporting/business configuration | Country **Georgia**; time zone **Tbilisi (GMT+04:00)**; currency **GEL**; industry **Jobs & Education**; size **Small (1–10 employees)**; objectives **Generate leads** and **Understand web and/or app traffic**. |
| Search Console–GA4 association | Successfully linked; link creation confirmed. Search Console **learntm.ge (Domain)** linked to web stream **learnTM.ge**. Preserve the completed association. |
| Analytics installation | **Not installed on the website.** Consent signals are inactive because website integration is not implemented. Account configuration does not establish live visitor collection. |
| Bing Webmaster Tools | Site successfully imported from Search Console; property **learntm.ge**. |
| Bing sitemap | `https://www.learntm.ge/sitemap.xml`; status **Processing**. Known sitemaps **1**; errors **0**; warnings **0**; discovered URLs **0** at inspection. Recheck processing/coverage after data is available. |
| Bing homepage inspection/indexing | Live URL test passed; homepage indexing requested. Bing reported **no SEO/GEO issues in that homepage live inspection**. This does not substitute for the planned comprehensive site assessment or establish indexing. |
| Bing AI visibility | **AI Performance (Beta)** available; initial AI citations and cited-page metrics **zero**. Revisit search performance and AI visibility after sufficient data is available. |
| IndexNow | Verification key generated; public verification file and website notification integration **not yet implemented**. Requirements below are pending technical SEO implementation/deployment. |

**Agreed GA4 privacy/data configuration:** all four optional account-level
data-sharing settings disabled; Google signals disabled; user-provided data
collection disabled; User-ID not used; granular location and device data collection
disabled; ads personalization disabled across all regions. Event data retention
**14 months**; user data retention **14 months**; reset on new user activity
disabled; optional email communications disabled. Verify the agreed saved settings
during final integration wherever their saved state has not been independently
confirmed; this document records the owner's decisions, not a new account readback.

**Enhanced measurement:** page views, scrolls, outbound clicks, video engagement
and file downloads **enabled**; site search and form interactions **disabled**.
The Internal Traffic filter remains in **Testing** mode. Google **User Data
Collection Acknowledgement intentionally has not been accepted**. Do not change
these choices incidentally while installing Analytics or clearing setup prompts.

**IndexNow verification key:** `fe7950faacb748029a366906f43b221b`.
Use the root-level UTF-8 verification file approach at
`https://www.learntm.ge/fe7950faacb748029a366906f43b221b.txt`, containing that exact
key. This is a required public verification key/file, not a runtime credential;
the file has **not** been created or deployed by this documentation task.

During approved technical SEO implementation, integrate IndexNow with successful
public content publication, updates, unpublishing and deletion. Notify only after
the publishing transaction succeeds, preserve canonical URLs, and never submit
drafts or unpublished revisions. Exclude previews, admin/private URLs and personal
data. External notification failures must **not disrupt publishing**: reuse
existing publishing boundaries with bounded, deduplicated submissions, safe retry
and operator error visibility; consider a resumable initial inventory only if
approved. Preserve sitemap discovery; IndexNow does not guarantee indexing. Verify
the public key file and notification delivery **after deployment** at the agreed
release stage. No new infrastructure, paid service or dependency is presumed
necessary. No website IndexNow integration has been implemented yet.

### Deferred work and concrete return conditions

| Deferred task | Return condition / next authorized action |
| --- | --- |
| Analytics consent and Consent Mode | **Before enabling production Analytics:** implement acceptance, rejection and subsequent withdrawal. Implement Google Consent Mode, preferably **basic consent mode**, with no Analytics loading or Analytics requests before affirmative analytics consent. Keep advertising-related consent signals denied. These tasks are distinct from existing meeting-service privacy safeguards. |
| Analytics privacy policy | **Before enabling production Analytics:** explain actual Analytics/cookie use, processing, retention and user choices in the policy, including applicable processor/transfer information. Account setup alone does not complete disclosures or establish the required rights. |
| Analytics data minimization and exclusions | **Before enabling production Analytics:** prevent personally identifiable and sensitive personal data in URLs, event parameters and form contents; exclude admin routes, previews and local development traffic. Preserve the agreed disabled form-interaction/site-search/User-ID/user-provided-data settings. |
| Internal traffic identification/filtering | **Before enabling production Analytics:** establish reliable owner/team traffic identification and test the filter before activating exclusions. Preserve **Testing** mode until the rules are verified; avoid excluding real visitors or all traffic. |
| Next.js page-view tracking | **Before enabling production Analytics:** choose and verify one consistent navigation/page-view strategy so initial loads and client navigation do not generate duplicate page views. Account for the enabled enhanced page-view setting. |
| Successful submission events and GA4 key events | **Before enabling production Analytics:** implement events for confirmed successful introductory-meeting registrations and corporate inquiries only, without personal data and only with analytics consent. Do not count attempts, failures or duplicate retries as new successful submissions. Mark the appropriate agreed success events as GA4 key events. |
| Google User Data Collection Acknowledgement | Return only after necessary privacy disclosures and rights are actually established and the owner can truthfully accept. It is **intentionally not accepted**; do not accept merely to clear setup prompts. |
| Final Analytics saved-state and production verification | At final integration, verify any agreed saved privacy/measurement settings not yet independently confirmed. Before enabling collection, complete the preceding consent/privacy/tracking gates; **after deployment**, verify consent behavior, withdrawal, event delivery and actual data collection at the approved release stage. Preserve the completed Search Console link. |
| Google/Bing sitemap and indexing follow-up | Recheck within the **next several days after 12 December 2026**, when initial processing permits: Google/Bing homepage indexing, Google's successful sitemap coverage, Bing's processing sitemap/URL discovery, indexing exclusions and chosen canonical URLs. Review concrete errors rather than repeatedly requesting indexing. No automatic reminder or indexing guarantee is created here. |
| Core Web Vitals and ongoing SEO/AEO/GEO monitoring | Return when sufficient field/reporting data is available. Review field Core Web Vitals, search performance, discoverability and AI citations/cited pages, and establish ongoing monitoring. Bing's initial zero AI metrics are a baseline, not a completed visibility assessment. |
| IndexNow implementation/acceptance | Return during approved technical SEO implementation after canonical/indexability and publishing-event scope are assessed. Use the exact generated key/root UTF-8 file above; notify on successful public publication/update/unpublish/deletion, never drafts/unpublished revisions. Publishing must survive notification failures. Verify the public key file and notification delivery after deployment. |
| Unified Georgian-language analytics dashboard | **After Analytics is operational and real data is available:** assess/create a unified dashboard using **Google Data Studio (formerly Looker Studio)**, preferably free existing connectors, combining GA4 and Search Console. Assess reliable Bing search/AI Performance integration without paid services or unnecessary infrastructure. Do not build a custom admin analytics system unless the external dashboard proves insufficient and the owner approves. |
| Meta advertising and Pixel | **When actual future campaigns are planned:** configure Meta Ads Manager for Facebook/Instagram. Evaluate Meta Pixel only if necessary and permissible, considering health-related sensitive-data restrictions, consent and privacy. Do not enable advertising tracking prematurely. |
| Google Ads, personalization and ad conversions | **When justified by an actual campaign:** reconsider Google Ads integrations/ads personalization only where permitted by applicable policies and supported by the required consent/disclosures. Do not enable signals, personalization or broader collection incidentally during GA4 setup. |
| Site search measurement | Return only if an actual website search feature is introduced and the tracked data is privacy-safe; keep it disabled until then. |
| User-ID | Return only if a public user-account system is introduced and a justified need is established; do not introduce it for the existing admin account or anonymous readers. |
| Optional Google sharing/support features | Return only if a genuine operational/support need arises and the specific feature/privacy implications are approved; preserve the current disabled optional sharing/email choices. |
| Production image processing and legacy-media backfill | Return after actual App Service qualification within the **existing pricing tier**, pending additive media migration/release review and explicit production approval. Reduce upload, pixel or processing limits (and unsafe output/rendition budgets) if necessary; **do not upgrade Azure solely for image processing**. The owner accepts manual preprocessing of exceptionally large images. Preserve controlled existing-media backfill and original files. |
| Live meeting/corporate acceptance, including new cancellation emails | Return only after the relevant reviewed code is deployed and the owner explicitly authorizes named recipients, test records and real sends. Reuse mock/local evidence; retain the earlier deferred both-origin persistence/receipt/content/link checks. |
| Future teacher Google-account connections | Return only when separately requested; the existing sole sender/organizer and scopes remain unchanged. |
| Accepted Node security-release follow-up | Retain the prior owner-approved maintenance item: review the announced disclosures and actual Azure main-container patch level at the next authorized maintenance step; no upgrade or renewed audit is performed here. |
| Recovery/evidence review | Retain the **30 December 2026** review and protected release/rollback/encrypted recovery evidence. No deletion or new automated schedule is authorized by this checkpoint. |

These are explicit workflow return triggers; they do not assert a legal review,
external-service approval, automatic reminder or new implementation permission.
Retain all other previously agreed feature, editorial, privacy, security,
operations, content/reading and release/recovery tasks in this plan. Supersede
only steps whose completion is explicitly recorded, not unrelated remaining work.

### Resume order and fixed resource budget

1. **Next: previously assessed technical SEO, AEO and GEO implementation planning,**
   followed by owner approval of the necessary implementation changes. Use current
   code/content-type behavior and available owner-provided search reports to
   identify concrete gaps, prioritize automatic shared behavior with manual SEO
   overrides, and propose the smallest necessary work. Do not repeat completed
   infrastructure/image/meeting audits or mistake Bing's homepage inspection for
   this site-wide assessment.
2. On separate approval, address the agreed technical/content-discovery work and
   return-condition tasks above. Review all pending local previews and agree the
   next consolidated release scope. Reuse completed evidence instead of rerunning
   unrelated tests. Qualify image processing on the **existing Azure pricing tier**.
3. Review the additive image migration and exact required runtime access before
   production use. Keep existing least-privilege rules; do not silently broaden
   grants. Cancellation emails themselves add no migration. Preserve original
   files, published references and a TIFF-compatible release/rollback path.
4. **Build/deployment optimization remains the final technical stage**, after
   the other agreed functional, SEO/AEO/GEO and privacy/analytics work is settled.
   Scope it separately within the existing qualified build/release architecture:
   preserve isolated frozen inputs, credential/private-file exclusions, native
   Sharp/Prisma closure, worker packaging, manifest verification and rollback.
   No speculative tier upgrade, new infrastructure or dependency update is
   authorized. If image processing exceeds safe resources, **reduce resource
   limits, not the Azure pricing constraint**.
5. Only with explicit release authorization, perform necessary final qualification,
   build/commit/push and production migration/deployment through the established
   approval sequence. Deploy the exact qualified artifact, preserve recovery and
   pause/restore procedures, then perform only approved release acceptance/live
   checks. This documentation request authorizes none of those operations.

### Development stopped — 12 December 2026

During this documentation task, Ctrl+C was sent to the identified host Next.js
development session. The server completed its filesystem-cache shutdown and
port **31997 has no listener**. Localhost/LAN previews are offline. SQL Server,
Azurite, their data/media and production infrastructure were not stopped or
changed. All uncommitted changes remain on disk. No additional audit, test,
implementation, production build, commit, push, deployment or infrastructure
change was performed. To resume when requested, use
`powershell -ExecutionPolicy Bypass -File .\start-dev.ps1` for host Next.js with
HMR; preserve database/media and do not run routine seeds.

## Historical development checkpoint — 9 December 2026

The dated status and next-step list in this section are superseded by the
12 December checkpoint above; retain its production evidence and unfinished tasks.

**Next step: Google Search Console and technical SEO.** This is planning only;
no Search Console, SEO, verification or external configuration work was performed
during this documentation/shutdown task. Resume other work only on owner instruction.

### Completed production release today

- The exact qualified `web-release.zip` (**190110092 bytes**, SHA-256
  `5e198c404ce2f9bca4c40067a81ea00badfda369dca396b66dcd18c7e60f6a9a`)
  was deployed without rebuilding. OneDeploy:
  `3706bc14-80d9-4697-8719-da1c323b0636`. All **13,815 files** matched the
  qualified manifest after the established staged checksum correction of 89
  retained Next files. The consolidated changes were committed and pushed on
  `reconcile/azure-sql-blob` as `16f3eb0f2b8ade1c71e125a54218bee1acebe7ed`.
- Both public submission APIs use the shared strict allowlist for exactly
  `https://www.learntm.ge` and `https://learntm.ge`; unapproved origins remain
  rejected. Production boundary probes used no form payloads and created no
  submissions or queued emails. Successful persistence/queue tests were local;
  final live end-to-end submission checks remain explicitly deferred.
- Prisma applied only `20261209000000_meeting_teachers` (16 successful migration
  history entries afterwards), creating both teacher tables, active
  **ავთანდილ კახიანი**, and his assignment to the one existing upcoming published
  meeting. Scoped runtime grants passed: teachers SELECT/INSERT/UPDATE;
  assignments SELECT/INSERT/DELETE; DDL and migration-history access remain denied.
- Teacher administration, multiple meeting assignments, publication safeguards,
  public singular/plural teacher labels and assigned teacher rows in all four
  production meeting emails are live. The owner confirmed that the teacher
  directory and sole-active-teacher default are visible in the production admin.
  Existing Gmail sender/signatures, Calendar, Meet, scheduling and security remain
  unchanged; no additional teacher Google accounts were connected.
- The earlier approved responsive CTA refinements, scientific-section padding,
  About introduction, final Step 04 description, and free-attendance notice in
  modal/standalone meeting views are live. Later local refinements below are
  **not** included in this deployed artifact.
- Existing-table fingerprints passed for registrations, queue, meetings and
  Calendar/Meet values. Exact original settings were restored. The established
  controlled restart refreshed the paused environment; a fresh healthy worker
  heartbeat and successful natural scheduled run passed final acceptance. The
  pending reminder was due **16 December, 18:30 Asia/Tbilisi**. This is recorded
  evidence, not a new observation or a newly scheduled task.

Protected release evidence remains outside Git at
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-teachers-release-20261209/`.
Current production completion is recorded in
`activation/production-release-complete.json`, `final-acceptance.json`,
`database-execution.json`, manifest verification and owner-admin confirmation.
Retain the qualified artifact, prior rollback ZIP, encrypted checkpoints and
independent privacy ledger. Do not rebuild or repeat the completed qualification.

### Completed locally after deployment — uncommitted and not deployed

- Light introductory-meeting CTA with gold logo: mobile/tablet heading-to-description
  gap increased another 10%, **18.4px → 20.24px**. Logo spacing, description/button
  gap, section padding, typography and desktop remain unchanged; the gradient
  article CTA is unchanged by these later local refinements.
- All four local meeting email templates omit the assigned-teacher row while
  preserving sender, signatures, design and remaining wording. Both in-person
  variants place **საკონტაქტო ნომერი: +995 511 30 89 39** immediately below the
  address, linked to `tel:+995511308939` in HTML. Online emails contain no contact
  phone. The renderer permits only this exact approved telephone target; other
  link safeguards remain in place. Teacher names remain on public meeting cards,
  and teacher management/assignments are preserved.
- The existing shared full address remains
  **თბილისი, ვერა, სოფიკო ჭიაურელის ქ. 16, მეორე სადარბაზო**. The exact legacy default
  without the entrance is expanded for public-card/email display using that
  source. About already uses its complete components. Custom saved addresses,
  the existing Maps link, stored data and Calendar links/associations are preserved.
- Meeting administration now groups records as **მომავალი შეხვედრები** (open by
  default), **გასული შეხვედრები**, and **გაუქმებული შეხვედრები**. Completion is
  classified from the stored end instant using existing timezone handling;
  ongoing meetings stay upcoming, and drafts stay upcoming with their status.
  Upcoming meetings sort chronologically; past meetings sort newest first.
- Manual deletion retains an explicit confirmation dialog and existing admin
  authorization. Eligibility now includes unused drafts, completed meetings and
  cancelled meetings whose start time has passed. Registrations, any delivery
  history/jobs, Calendar/Meet associations or bookkeeping, and possible future
  Calendar cleanup block deletion. Checks run again under existing directory and
  meeting locks in a transaction. Only a safe meeting and its teacher-assignment
  links are removed; teacher records and protected records are not cascade-deleted.
  Future cancelled meetings awaiting Calendar work remain blocked. No automatic
  deletion, retention change, statistics, schema change or infrastructure change
  was added.

Completed focused verification is reusable: five email/address checks; CTA and
address/browser previews at **390/768/1440px**; all four rendered HTML/plain-text
email variants and approved phone links; four admin grouping/timing/confirmation/
authorization checks; isolated SQL cases for eligible past/cancelled/draft deletion,
protected Calendar/Meet states and all delivery states, rollback and concurrent
registration protection; actual local admin confirmation/deletion and responsive
checks at **390/1440px**. Temporary local fixtures/test databases were cleaned up;
no live emails were sent. Public-card address previews used browser-only fixtures
because the local public meeting list was empty. Evidence:
`%LOCALAPPDATA%/learnTM/local-refinements-20261209/` and
`%LOCALAPPDATA%/learnTM/meeting-admin-refinements-20261209/`.
No tests or audits were repeated to update this plan or stop the server.

Pending source includes the CTA CSS, shared location helper, meeting templates,
email renderer/delivery mapping, public meeting address mapping, admin page/actions,
new deletion control and grouping/eligibility helper, and focused tests. Preserve
**all tracked edits and untracked files**. No further commit, push or deployment
has occurred since the production release recorded above.

### Remaining work — resume in this order

1. **Google Search Console and technical SEO — next.** Start with the existing
   Search Console ownership/property state and agreed technical scope: sitemap,
   robots/indexability, www/apex canonicals and redirects, metadata/structured data
   and crawl/indexation findings. Keep any resulting changes separate and scoped;
   this plan does not authorize external settings changes or an unrelated audit.
2. Review the pending local previews and confirm the scope of the next consolidated
   release, including any separately approved SEO changes. Preserve all existing
   local refinements and reuse their completed targeted verification.
3. Only under new release-preparation authorization, qualify the pending changes
   through the established workflow. Confirm the existing runtime's meeting DELETE
   permission is sufficient before production use; do not silently broaden grants.
   No new schema migration is currently proposed for these local refinements.
   Build, commit and push only as explicitly authorized for that release.
4. After explicit production release approval, deploy the exact newly qualified
   artifact with the existing recovery, pause/restore and manifest procedure, then
   perform only required acceptance. The current production artifact does not
   contain the pending local refinements and must not be presented as doing so.
5. Perform the separately approved final live end-to-end checks for introductory
   registrations and corporate inquiries, covering both approved origins,
   persistence, queue receipts and real email delivery. Do not submit live forms
   or send live test emails until that approval is given. Record confirmation and
   reminder content/link acceptance against the actual deployed version.

Future teacher Google-account connections remain deferred until separately
requested. Retain the already accepted Node security-release follow-up and the
**30 December** recovery/evidence review as separate maintenance items; no upgrade,
infrastructure optimization or scheduled background work is authorized here.

### Development stopped at owner request

On **9 December 2026, 22:11 Asia/Tbilisi**, Ctrl+C was sent to the identified local
development console/process tree. Port **31997 no longer has a listener**;
localhost/LAN previews are offline. All uncommitted source remains on disk.
SQL Server, Azurite, databases/media and production infrastructure were not stopped
or changed. No tests, audits, builds, commits, pushes or deployments were performed
for this documentation/shutdown task. To resume when requested, use
`powershell -ExecutionPolicy Bypass -File .\start-dev.ps1`; keep Next.js on the host
with HMR and preserve existing data without routine seeds.

## Consolidated origin, teachers and text release preparation — 9 December 2026

**Historical preparation record:** the separately approved release subsequently
completed as recorded in the current checkpoint above. Its dated approval holds
and running-development statements are not current state. Retain the operational
sequence as release/recovery history; it does not authorize another deployment.

The owner approved preparing and qualifying all completed local changes, **one**
production build, then commit/push to `reconcile/azure-sql-blob`. Production
migrations, permissions, settings and deployment require separate release approval.
This checkpoint supersedes the local-only hold and stopped-development status in
the historical spacing checkpoint below. The host development server is running;
the latest deployed production checkpoint above is unchanged.

Scope: the shared strict www/apex origin allowlist for both submission APIs;
teacher directory and many-to-many meeting assignments, administrator management,
publication validation, public teacher names and all four meeting email variants;
both shared responsive CTA spacing refinements and the scientific statement
padding; the approved three-paragraph About introduction, final Step 04 description,
and free-attendance notice in the modal and standalone meeting view. Existing
Gmail sender/signatures, Google authorization, Calendar/Meet integration, delivery
scheduling, privacy policy handling and queue safeguards remain unchanged.

Reuse completed local verification: both approved production origins and localhost
with committed submissions and queued jobs; foreign-origin rejection, validation
and duplicate prevention; teacher migration preservation/backfill, narrow grants,
administrator CRUD/defaults/assignments, registered-meeting edit protection, all
four escaped email variants and mocked delivery; responsive real-browser admin
and collapsed/expanded meeting cards; existing meeting capacity/storage/location
and mocked Workspace regressions; TypeScript/lint; exact final text checks at
390/768/1440px; retained CTA/statement visual evidence. Do not repeat those feature
checks or upgrade Node, dependencies, infrastructure or the established recipe.

Use the established isolated Linux/package workflow with qualified OS base
`sha256:2f466f30867222297d0d293a49bd0e51c23957fb1683b7cdeb6fe4c99f7fd1ae`,
frozen inputs, locked dependencies, synthetic build credentials, production
canonical origin and indexing settings. Preserve the running development output.
Artifact/evidence destination:
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-teachers-release-20261209/`.
Only essential source/artifact consistency, boundary, dependency/native runtime,
ZIP integrity and known-credential checks are needed for this preparation.

### Qualified consolidated release artifact

Qualified at **2026-12-09T12:46:51.992Z** using exactly **one** isolated Linux production
build. Compilation, integrated TypeScript and all 37 static pages passed. The
standalone dependency closure, offline Sharp/Prisma runtime checks, private-file
and content exclusions, ZIP CRC/per-entry hashes, known-local-credential scan and
frozen-source/input consistency passed. Completed feature verification was reused.
The qualified OS base, Node 24.23.0, dependencies and established recipe are unchanged.

- Artifact: `%LOCALAPPDATA%/learnTM/prelaunch/consolidated-teachers-release-20261209/web-release.zip`
- ZIP SHA-256: `5e198c404ce2f9bca4c40067a81ea00badfda369dca396b66dcd18c7e60f6a9a`
- ZIP size: **190110092 bytes**; **13815 files**; build ID: `wt-qbBwY4B1ayIeouZgM3`.
- Runtime manifest SHA-256: `2df8d24ac9fa4a1e90c2dd2f5c2ab0f8a110e7dfad22fc6781223b1d717c83c9`.
- Source freeze SHA-256: `1d023ca7e4f685506d60f2bcfc0abd7549afbefb85b02d3b9ca277599dcb65cc`.
- Exactly one new migration: `20261209000000_meeting_teachers`. All existing
  migration bytes remain identical to the previous qualified release.
- Operator payload `database/20261209000000_meeting_teachers.sql`: SHA-256 `acea55ef015ed796552a853b5bce20f21a0c8f2f11a1902fe0bd2cddf5b85197`.
- Operator payload `database/teacher-runtime-grants.sql`: SHA-256 `e06c0842a9ece7028df0044ffa0befb80e02a0fc1579b524df92b262228fe091`.

Migration execution must use the existing migrator and **Prisma migrate deploy**
from the frozen source, after confirming this is the sole pending migration. The
SQL sidecar is for exact review; do not bypass Prisma migration history by
executing it independently. The grant script is a separate database-owner step.
No additional editorial data update or general seed is required.

Evidence: `release-ready.json`, `release-candidate.json`,
`reused-verification.json`, `approved-scope.json`, `database/manifest.json`,
the build/package reports and immutable source/manifest inventories in that same
protected external directory. This post-qualification documentation record does
not change application source or qualified artifact bytes. The owner authorized
commit/push after qualification; final commit/remote confirmation is recorded in
`git-publication.json`. **Production migration, permissions, settings and
deployment remain pending separate owner approval.** Use this exact ZIP after
approval; do not rebuild.

### Deferred production sequence — execute only after release approval

1. Confirm the exact qualified ZIP/checksum and frozen migration/grant bytes.
   Capture protected current settings/configuration, prior deployment/recovery
   availability, migration history and exact meeting/registration/queue baseline.
   Confirm there is no unreviewed schema change and all existing upcoming
   published meetings are conducted by Avtandil, as the owner has confirmed.
2. Use the existing guarded pause/restore procedure: preserve original settings,
   temporarily disable worker and both delivery flags and stop the web app so
   administrator meeting writes cannot race the backfill. Require zero in-flight
   `sending` jobs; reconcile uncertainty rather than resetting queue state. Choose
   a window avoiding due deliveries/reminder cutoffs. No synthetic submissions.
3. Through the existing migration operator apply only
   `20261209000000_meeting_teachers`. It creates `teachers` and
   `introductory_meeting_teachers`, adds active `ავთანდილ კახიანი`, and assigns him
   to future `open`/`closed` meetings. Past, draft and cancelled meetings receive
   no inferred assignments. No existing meeting, registration, queue, Calendar
   event ID or Meet URL is updated. No general seed or data reset.
4. Through the existing database-owner operator apply only
   `scripts/release/teacher-runtime-grants.sql`: directory SELECT/INSERT/UPDATE;
   assignment SELECT/INSERT/DELETE for the existing runtime role. Verify effective
   permissions and retained DDL/migration-history denial. Compare original table
   fingerprints and migration checksums; verify every upcoming published meeting
   has an active assignment before starting the new code.
5. Deploy the exact qualified ZIP with the existing OneDeploy and manifest/checksum
   verification procedure, including its already-established staged-file correction
   if needed. No rebuild, alternate payload, deployment optimization or infra change.
   Keep delivery paused during essential read-only health, administrator-boundary,
   public text/teacher-card and runtime/permission acceptance. Reuse successful
   submission/delivery qualification instead of sending production test emails.
6. Restore the exact saved settings, verify fresh healthy scheduled worker runs,
   original sender/configuration and natural queue progress without bulk resets,
   and record the deployed manifest/build ID. Preserve pending/sent/uncertain
   receipts; do not manufacture retries or change schedules.

Retain the previous qualified artifact and baseline for rollback. Additive teacher
tables/backfill remain in place; never restore an old SQL snapshot or remove new
records. An application rollback needs a short administrator meeting-write hold
until forward correction, since the prior editor does not maintain assignments.
No production migration, grant, pause, configuration change or deployment has
been authorized by this preparation instruction.

## Historical local spacing refinements paused — 8 December 2026

The following completed refinements are preserved **locally and uncommitted**
after the production release below. Exact resume checkpoint: branch
`reconcile/azure-sql-blob`, HEAD
`d8879bd8c5042ebb34ecb916b731f7927e48fb4a` (the deployed/pushed source).
The existing production artifact does not include these subsequent CSS changes.

Completed local work:

- Shared light-background introductory-meeting CTA: restored standard section
  top/bottom padding below 1024px (81.5px mobile; 89.6875px tablet). Increased
  heading-to-description spacing from 16px to 18.4px (+15%) and
  description-to-buttons spacing from 20px to 22px (+10%). Gold logo, typography,
  wording, colors and button design remain unchanged.
- Shared article gradient CTA: restored the same standard section padding below
  1024px. Increased heading-to-description spacing from 24px to 27.6px (+15%)
  and description-to-button spacing from 24px to 26.4px (+10%). The reduced
  heading size, description typography, gradient and buttons are preserved.
  Existing and future articles inherit this through the existing shared CTA.
- Benefits overview dark teal scientific statement: the final owner instruction
  **supersedes the initial 15% padding reduction**. Top and bottom padding now
  exactly match the following gradient stress-and-anxiety content panel:
  **56px below 640px; 64px from 640px through 1023px**. Horizontal padding,
  content, typography, colors and adjacent image dimensions remain unchanged.
- Desktop layouts at 1024px and above are unchanged. Application edits are
  limited to `closing-cta.module.css`, `article-layout.module.css`, and
  `app/(site)/benefits/benefits.module.css` under `apps/web/src/`.

Completed focused local visual checks are retained outside the checkout at
`%LOCALAPPDATA%/learnTM/cta-spacing-review-20261208/`. Prior results cover
320/390/820/1023px layouts and the unchanged 1440px desktop baseline. Final
statement-padding checks cover 390/640/820/1023/1440px, confirm exact matching
padding, unchanged image geometry and CTA adjustments, and no horizontal
overflow. Mobile/tablet screenshots were reviewed. No temporary database records
or media were created. Reuse this evidence; no tests were repeated during the
documentation/shutdown step.

Remaining tasks, only after owner instruction:

1. Owner visual review/acceptance of this final local spacing checkpoint. To
   resume preview, run `powershell -ExecutionPolicy Bypass -File .\start-dev.ps1`;
   review `/benefits` and `/blog/meditatsia-uketesi-dzilistvis` at
   `http://localhost:31997` (homepage also uses the shared light CTA).
2. After separate release authorization, use the established process to prepare
   and qualify a new artifact containing these CSS changes, reusing successful
   focused verification. No database migration or editorial data update is
   required for this spacing-only checkpoint.
3. Deploy only after owner approval, perform essential targeted acceptance, then
   update release documentation and commit/push only when authorized. Do not
   rebuild or redeploy the already completed earlier release as a substitute.

At the owner's stop request, the host Next.js development process tree was
stopped and port **31997 has no listener**; localhost/LAN previews are offline.
Local source changes and review evidence remain on disk. SQL Server/Azurite,
database content, uploaded media and production resources were not modified or
stopped. No tests, build, commit, push or deployment were run for this shutdown.
Development is stopped pending further owner instruction.

## Post-release UI/content production activation — 8 December 2026

Owner-approved activation is complete at **2026-12-08T14:50:34.881Z**. This checkpoint
supersedes the artifact-only/local-only holds recorded below.

- Deployed the exact qualified ZIP without rebuilding: SHA-256
  `884f4617b9434f675be9ab7565537075a25ed0c0bd40e0c5d5a8b26bf86e0ceb`;
  build `RwiIH5yQQU5D75-6ZvQGu`; OneDeploy
  `be25d561-a9ba-4f97-8455-7aa04c8247b9`.
- All **13,817** installed files match the qualified manifest, including 2,794
  optimized dependency files. The established checksum repair corrected **84**
  retained Next files. The completed Azure CLI waiter was stopped only after
  authoritative deployment success and integrity verification; no resubmission.
- Published exactly the two approved article card-description revisions through
  the existing version/conflict-protected publication service. No separate draft
  existed. Content, metadata, publication dates, URLs and previous immutable
  revisions are preserved. Both descriptions are visible on homepage/blog.
- No new migrations, grants, test fixtures, test communications, infrastructure
  changes or permanent configuration changes. Original app settings, worker and
  delivery flags, web/auth configuration and identity are restored unchanged.
  The established controlled restart refreshed the paused worker environment;
  Azure completed warm-up and normal scheduling resumed without another deploy.
- Essential health **200**, affected public pages **200**, private admin boundary,
  invalid-form validation and a fresh normal worker execution passed. A single
  390px deployed hero smoke check confirms approved padding, white/light text and
  no overflow. Completed feature/responsive/integration verification is reused.
- Health research card #5's approved accessibility fallback remains accepted.
  No remaining release blocker. No additional feature work is started.

Compatible rollback is the preceding consolidated ZIP
`18fbfae1e5c0e2a637dacd011efe3532823abdfcb4133093081f3351e379dbf1`,
using the existing cutover/recovery procedure without reversing migrations or
replacing production data. The two editorial changes retain reversible history.
Protected evidence and encrypted original settings are in
`%LOCALAPPDATA%/learnTM/prelaunch/post-release-ui-20261208/activation/`:
`deployment-status.json`, `manifest-repair.json`,
`article-descriptions-published.json`, `public-acceptance.json`,
`targeted-browser-acceptance.json`, `settings-restored.json`,
`final-acceptance.json` and final `git-publication.json`.
The deployed source/documentation are published on
`reconcile/azure-sql-blob`; the exact final commit is recorded in that protected
publication receipt (a commit cannot contain its own final hash).

## Local post-release UI/content refinement cycle — 8 December 2026

Owner-approved local refinements start from deployed commit
`e02e459556ce02a6bf634e04660af7d1685910f6`. Homepage copy and responsive content,
shared CTAs, research citation fitting, course stages, corporate page, article
listing/related carousel and About spacing are implemented locally. FAQ,
footer, internal hero sizing and production resources/data remain unchanged.
The two approved database-managed article card descriptions use normal local
editorial revisions; their exact later production procedure is recorded in
`article-management-guide.md`. No schema migration is needed. The owner has now
approved all local UI/content changes and **one isolated Linux production build
and qualified deployment artifact**. Reuse completed verification. Stop when the
artifact is ready: no production changes, deployment, commit or push are authorized.

- Focused browser checks cover mobile 320/390px, tablet 768/820/1023px and
  desktop 1440px as relevant. No horizontal page overflow was found. Homepage
  media cards retain equal heights; latest-article counts and bottom links adapt
  correctly. Course marker/format rows fit at 320px, and reflow at 200% text size.
- Native media/related carousel swipes, ordinary vertical scrolling, accidental
  link suppression, whole-card mouse/keyboard activation, visible focus, arrows
  and pagination dots passed. Desktop geometry retains the existing arrangements
  and typography, apart from approved copy/link changes. FAQ/footer are untouched.
- All 34 research records, including Georgian titles, authors, official titles
  and destinations, remain byte-identical. All checked cards fit the existing
  shared heights **except Health #5 at 390px**: the title
  **„კორონარული დაავადების მქონე პაციენტებში გულის შეტევის, ინსულტისა და სიკვდილის ერთობლივი რისკის 48%-ით შემცირება“**
  requires approximately **251px instead of 232px**, even with one English line,
  one author line and 8px minimum text gaps. Its existing intrinsic-size safety
  fallback preserves readability. The owner explicitly accepted this exception;
  no title was shortened, font/padding reduced or shared card heights increased.
  Other checked widths (320/768/1023/1440px) fit. Enlarged text remains unclipped.
- A temporary, locally published standard article verified shared CTA rendering
  at mobile/tablet/desktop widths and automatic related-content selection with
  current-article exclusion. Its record and all revisions were removed afterward;
  no test media was uploaded. The two approved local description revisions remain.
- Review evidence is outside the checkout at
  `%LOCALAPPDATA%/learnTM/post-release-ui-20261208/`, including responsive metrics,
  future-article cleanup, link/accessibility results and the Health #5 screenshot.
  Final TypeScript checking and focused ESLint for all changed TS/TSX files passed.
  At the local visual-verification checkpoint, no production build/artifact or
  production mutation had been performed; the later artifact approval below
  supersedes that local-only hold. No source commit/push has occurred. The local Next.js development server remains on
  `http://localhost:31997` for owner review.

### Approved post-release artifact preparation — 8 December 2026

The final mobile hero composition includes the latest additional 12px downward
adjustment, retains the approved description and original production white text
styling, and preserves production height and unchanged tablet/desktop layouts.
Focused local checks are retained under `%LOCALAPPDATA%/learnTM/hero-12px-review/`
and the preceding hero review directories. No feature checks need repeating.

Prepare the approved working tree based on `e02e459` using the existing allowlisted
source freeze, qualified Linux base, frozen lockfile, build-time production origin/
indexing settings and existing assembly/ZIP verification scripts. Preserve the
candidate under `%LOCALAPPDATA%/learnTM/prelaunch/post-release-ui-20261208/`.
The two exact `cardExcerpt` updates are a separate editorial payload, not runtime
configuration or database migrations; apply only at the later authorized release
through the existing versioned editor/publication mechanism, preserving any new
unpublished drafts. Production remains unchanged throughout artifact preparation.

### Qualified post-release artifact checkpoint

Qualified at **2026-12-08T14:21:16.5067672Z**. Exactly **one** isolated Linux production
build succeeded using the unchanged established recipe, qualified OS base, locked
dependencies, production origin and indexing settings, and synthetic credentials.
Compilation, integrated TypeScript, all 37 static pages, standalone dependency
closure, offline Sharp/Prisma loading, private-file/content exclusions and ZIP
CRC/per-entry hash checks passed. Completed feature verification was reused.

- Artifact: `%LOCALAPPDATA%/learnTM/prelaunch/post-release-ui-20261208/web-release.zip`
- ZIP SHA-256: `884f4617b9434f675be9ab7565537075a25ed0c0bd40e0c5d5a8b26bf86e0ceb`
- ZIP size: **190102306 bytes**; build ID: `RwiIH5yQQU5D75-6ZvQGu`.
- Source: `reconcile/azure-sql-blob`, baseline `e02e459556ce02a6bf634e04660af7d1685910f6`,
  including the complete approved uncommitted UI/content changes.
- Runtime manifest SHA-256: `f87933dda03e8e577cd7b022038fa0eed0eee7af67c58d2a18909c0b5c9b3bf3`.
- Source freeze SHA-256: `ee7b62915e6b77d2427fa290600d3aa54fa556b8d5444e3bf0ba80536c7b73f4`.
- New database migrations: **none**. Prepare the **two card-description editorial
  revisions** from the adjacent `article-description-updates.json`, SHA-256
  `9bfac19c033cd0840788f35525832d7b81fb26da667464c5c0413b3f3674ed16`. These are not carried in the runtime ZIP.
  Their guarded existing-editor publication procedure is in
  `article-management-guide.md`; no production record has been modified.
- Health research card #5's existing intrinsic-height exception is owner-accepted
  and is not a release blocker. No genuine artifact blocker remains.

The ZIP, manifests and editorial payload are retained read-only. Detailed evidence
is in `release-candidate.json`, `release-ready.json`, `reused-verification.json`
and the existing build/package reports in that directory. Only this final status
record was updated after qualification; application source and qualified bytes are
unchanged. **Stop here:** no deployment, production pause/settings/data/migration
change, commit or push. Reuse the exact qualified ZIP after separate activation
approval; do not rebuild.

## Production activation — 8 December 2026

The owner approved activation of the existing qualified artifact. OneDeploy
`648e9899-a21c-4565-a3e8-aef59287aa4c` completed successfully without a rebuild;
ZIP SHA-256 remains
`18fbfae1e5c0e2a637dacd011efe3532823abdfcb4133093081f3351e379dbf1`.
All three approved migrations and narrow runtime grants passed; exactly the
approved sample book and seven chapters were removed. All 13,815 payload files
were verified, with the established repair correcting 89 stale Next files.
Original settings, identities/security, articles, unrelated records and media are
preserved. Normal worker/delivery settings are restored.

Bounded public/admin-boundary and publishing acceptance passed. Six owner-only
messages were accepted by Gmail, including two reminders on the real clock and
normal worker. Calendar/Meet/saved meeting details were read back. All temporary
books, chapters, meetings, contacts, jobs and active Calendar events were cleaned
up; minimal audit/erasure/receipt records and independent ledger updates remain.
Cleanup used existing runtime authority, preserving the operator's read-only Blob
boundary and all existing permissions. Full earlier editor/responsive evidence
was reused. See the [consolidated execution record](consolidated-release-20261207.md#production-activation-checkpoint--8-december-2026-1354-asiatbilisi)
for exact evidence and integration limits.

**Final acceptance — 8 December 2026, 14:01 Asia/Tbilisi:** the owner confirmed permanent deletion of all six matching test messages. Exactly three receipt-matched erasure tasks were acknowledged atomically with three completion audit entries through the operator channel; no web-session identity was fabricated. Production health is now **200**, the worker is healthy, the queue is empty and no external-erasure tasks remain pending. Existing safeguards, minimal records and independent ledger truth are preserved. Gmail API send acceptance was verified; inbox placement was not independently checked and mailbox deletion is owner-attested, with no Gmail read/delete scope added.

The consolidated release is complete. Deployed source and final documentation are committed/pushed together on `reconcile/azure-sql-blob`; the exact hash is recorded in Git and protected `activation/git-publication.json`. Final acceptance is in `activation/release-acceptance.json`. No remaining release blocker, rebuild or repeated feature verification is required. Dated build-only/local-only holds below are historical and superseded.

## Local development completion — 7 December 2026

This section records the development completed locally on 7 December, subsequently built and released under explicit owner approval on 8 December. The final production checkpoint above supersedes its former local-only hold. Older dated assessments remain historical evidence.

- [x] Checkbox-free meeting and corporate forms with the approved Georgian
  privacy notice and updated policy wording. Actual submissions and policy
  versions are recorded without fabricated explicit-consent records. Historical
  consent, withdrawal, retention and security safeguards remain intact.
- [x] Remove temporary local transfer-reference gates; restore normal automatic
  delivery eligibility using existing configuration and safeguards. No new legal
  attestation or replacement application gate was introduced.
- [x] New in-person meetings prefill editable address/Maps defaults from the
  shared About Us location. Each meeting stores its own chosen location for
  confirmations, reminders and Calendar; existing meetings retain their values.
- [x] Unified article publishing is complete: private revisions/previews, explicit
  publication, restoration, conflict checks, metadata, reusable registered visuals,
  stable URLs/aliases and automatic public lists. Existing layouts are preserved.
- [x] Remove all code-defined and database-managed sample books/chapters locally,
  preserving the entire publishing/presentation system and appropriate empty states.
- [x] Book/chapter private drafts and previews, explicit publication, independent
  histories/restoration, concurrency protection, unsaved-change warnings, permanent
  chapter URLs independent of order, redirect aliases and SEO/sharing metadata.
  The approved continuous reader, design, preferences and reading position remain.
- [x] Media filename/type/storage-name search and pagination; older assets remain
  available through existing editorial selection controls.
- [x] Corporate inquiry search by organization, contact name, email and phone,
  with pagination and existing details/status controls preserved. Contact searches
  remain in authenticated POST bodies, outside URLs and browser history.
- [x] Compact visible mobile admin labels and accessible names; desktop layout
  preserved. Workspace registration/intake status now uses the same activation
  and privacy-readiness functions as the public endpoints, separately from delivery.
- [x] Reconcile the existing [editorial guide](article-management-guide.md) and
  README with completed article/book publishing and media reuse workflows.
- [x] Approved responsive refinements for the homepage, informational pages,
  articles, all five research carousels and reusable book-list/featured-book
  components. Desktop preservation and focused mobile/tablet checks completed.
- [x] Final consolidated release preparation: editorial capability confirmation,
  temporary-artifact archival and read-only local/production inventory; migration,
  narrow runtime-grant, sample-book cleanup, build/deployment and rollback plan.
  Production build and execution still await explicit release approval; see the
  [7 December release plan](consolidated-release-20261207.md).
- [x] Final editorial capabilities: standard article image heroes reuse the
  approved internal-page overlay and typography, with an independently saved
  32–85% intensity slider, live preview, default reset and existing crop controls.
  Original images and listing images remain undarkened; legacy layouts remain
  unchanged. Chapter illustrations support existing-media selection, uploads,
  multiple inline images, alt text and optional visible captions in previews and
  the responsive continuous reader. Existing revision storage is reused; these
  additions require no further database migration.

Book publishing verification is retained locally under
the protected verification archive recorded in the consolidated release plan
(originally `apps/web/private/book-publishing-review/`): service and browser lifecycle,
restoration/conflicts, navigation, remembered position, unsaved-change protection,
desktop/mobile presentation and temporary-record cleanup passed. Admin list and
navigation changes passed focused service/browser checks with 65 media assets
and 105 inquiries, older-media selection, real local upload/copy, desktop/mobile
presentation and configuration-derived status. The inquiry list uses a server-formatted
date label to avoid browser/server locale hydration differences. TypeScript and
focused lint (12 affected files, zero errors/warnings) passed. Evidence is retained
in that archive (originally `apps/web/private/admin-list-review/`). All temporary records and blobs were
removed, with original records verified unchanged. Prior audits and publishing
tests were not repeated; no real-user messages or Google operations were performed.

## First release stage completed — 8 December 2026

The owner authorized the consolidated build only. The recorded branch and HEAD
were confirmed, and the complete uncommitted source was frozen externally. The
isolated Linux production build and artifact qualification passed at **12:57
Asia/Tbilisi**, including production TypeScript, standalone dependency closure,
offline native checks, ZIP/manifest integrity and known-credential exclusions.
One production typed-route error required only a narrower return annotation in
the existing blog pagination helper; runtime behavior is unchanged. The failed
attempt and corrected final source/build manifests are retained.

The qualified artifact is
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261208/web-release.zip`
(190,095,183 bytes), SHA-256
`18fbfae1e5c0e2a637dacd011efe3532823abdfcb4133093081f3351e379dbf1`;
Next build ID `mwK3zbF37g_gpA4H6MZTK`. The
[existing consolidated release plan](consolidated-release-20261207.md#qualified-build-checkpoint--8-december-2026)
records the exact frozen source, build inputs, artifact manifest and verification
evidence. These checkpoint documentation updates follow the source freeze;
application source and artifact are unchanged after qualification.

**Stopped before activation.** No production writes/workers were paused; no push,
production migration, sample cleanup, resource/settings change or deployment was
performed. No further build is needed. Reuse this exact artifact after the next
owner instruction and follow the existing migration/grant/sample-cleanup,
deployment, acceptance and rollback sequence. The dated handoff below is retained
as history; its build/freeze steps are now completed, not tasks to repeat.

## End-of-day handoff — 7 December 2026

Development stopped at the owner's request. Checkpoint recorded at **23:50
Asia/Tbilisi (UTC+04:00)** on branch **`reconcile/azure-sql-blob`**, with HEAD
**`507aef22c3e5bc2d5ebc090210afb69218c67d1a`**. HEAD is the previous production
baseline, **not the completed release source**: the accumulated tracked changes
and untracked source, migrations, tests, operator SQL and documentation in this
local working tree constitute the preserved release checkpoint. Nothing was
committed, stashed, reset, pushed, built or deployed for this handoff.

All completed tasks above and the updated
[consolidated release plan](consolidated-release-20261207.md) are retained.
Final editorial verification already passed in focused phases: hero/default
overlay, saved intensity/crop and previews; undarkened original/card images;
chapter image/caption save and preview/reader rendering; responsive presentation;
TypeScript, focused lint and whitespace checks. These results are existing
evidence, not tests repeated during the stop request. Temporary editorial
articles, books, revisions, media records and blobs were removed, and original
data was verified unchanged. Local content remains four original articles,
no books, no media records and no selected featured book.

The final-editorial patch scripts and review artifacts were already moved outside
the checkout to `%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261207/final-editorial/`
(`tooling/`, `verification/` and `archive-manifest.json`). No remaining
`apps/web/private/final-editorial*` files required removal at handoff. Keep the
useful permanent regression test `apps/web/tests/editorial-enhancements.ts` and
the protected evidence archive. No feature changes or tests were performed for
this handoff; production resources and data were untouched.

### Remaining consolidated production release steps

Resume only on the owner's instruction; no automatic work is scheduled. The
following is a plan, not authorization to execute. Use the consolidated release
plan for exact commands, safeguards, inventories and rollback details.

1. Obtain release approval, freeze all intended tracked and untracked release
   files, and record source/migration hashes. Prepare a fresh allowlisted source
   snapshot using the existing release tooling. The earlier external
   `source-preparation/` snapshot predates the final editorial changes and must
   **not** be used as the release candidate. Preserve the qualified rollback ZIP,
   settings, manifest and fresh database recovery/erasure-ledger checkpoint.
2. Perform one consolidated Linux production build and package/checksum the
   immutable standalone artifact through the established workflow, with the
   final production canonical URL and indexing configuration. Exclude local
   credentials, temporary content and verification artifacts; retain existing
   runtime secrets, Azure resources and security settings.
3. During the planned write/worker pause, capture the sample-only export and
   recovery checkpoint, then apply the three pending migrations in order:
   `20261207000000_submission_policy_version`,
   `20261207010000_meeting_maps_url`,
   `20261207020000_book_publishing`. Use the restricted migrator; no seeds,
   resets, fabricated consent or changes to saved meeting locations. The final
   editorial additions introduce **no additional migration**.
4. Apply only the prepared narrow runtime grants in
   `scripts/release/book-runtime-grants.sql`. Execute the approved, guarded
   `scripts/release/remove-approved-sample-book.sql` for book
   `6f0de973-63d0-4f9a-96f2-4dd4566831de` (`simshvidis-gza`, seven chapters).
   Abort if the expected inventory differs; preserve unrelated records and
   shared media. Production cleanup has **not** been performed.
5. Deploy the qualified artifact once through the existing operator OneDeploy
   workflow; inspect authoritative deployment status before any retry. Retain
   the existing remote-build settings and verify packaged/deployed bytes using
   the prepared procedure. Do not redesign the pipeline.
6. Run only the bounded release acceptance checks described in the release plan,
   reusing successful feature evidence and avoiding real-user communications.
   Restore the exact worker/delivery settings after acceptance.
7. If recovery is necessary, use the retained qualified rollback artifact and
   recovery procedure. After new drafts or checkbox-free submissions exist, the
   old application is not a safe unrestricted rollback: keep writes/delivery
   paused and use a compatible fix or reconciled recovery. Preserve and replay
   the independent erasure ledger before serving restored data; do not reverse
   migrations or overwrite production blindly with an old snapshot.

No additional editorial implementation or new configuration requirement remains
for this cycle. The production build, artifact qualification, migrations,
approved sample cleanup, deployment and bounded production acceptance remain
unexecuted and require the owner's release instruction.

## 1. Original assessment and historical remediation

**NO-GO in the present state.** The website and article system work locally, but production security, packaging, privacy operations, infrastructure and collection workflows have open gates. Compilation and a locally functioning page do not close those gates.

Original audit baseline: both TypeScript projects passed; 60 safe unit tests passed (six target historical recommendation helpers); all seven local migrations were applied; a clean isolated production build passed; all 28 existing public routes returned 200 across desktop/tablet/mobile, and 14 additional interaction checks plus the legal-document browser regression passed. Published article delivery was separate from drafts. There were 139 lint errors blocking the configured release workflow. The corporate unit test was stale and unsafe to run against working data. Prior build evidence confirmed private-directory inclusion; the original contaminated artifact was removed and its exact historical membership was no longer recoverable from local manifests. The audit's sanitized bundle still included 71 unnecessary app documentation/test/script paths and emitted five tracing warnings; the prior build emitted eight. See the implementation update below for current F01 evidence.

No launch date was provided. The owner must supply the predetermined date and timezone, staffing coverage and fallback decision. Work below is ordered by dependency, not assigned fictional calendar dates. If mandatory verification cannot finish before that date, move the launch or adopt an explicitly approved reduced scope that satisfies the same safety gates.

The original audit and subsequent local remediation steps had separate authorization boundaries. Manual Azure provisioning and later read-only audits have since been completed. The current task authorizes technical documentation reconciliation only, with changes left uncommitted for review. It does not authorize runtime upgrades, deployment, purchases, external configuration changes, unrelated content rewriting or working-data cleanup.

The owner subsequently **explicitly approved Option A for F04**, including the existing no-meetings notice and server-side submission disablement while preserving administration, integration groundwork and corporate inquiries. That local implementation and its verification are recorded below. No further P0 work is authorized within this implementation step.

### F01 implementation update — 25 November 2026

**Local packaging controls implemented and verified; historical-exposure review remains open.** See [the remediation record](prelaunch-packaging-remediation.md) for exact build/archive checks, backup/restore evidence, runtime and preservation checks, reproduction steps and limitations. The measurements above describe the original audit baseline, not the remediated package.

Private filesystem traversal no longer pulls the workspace into tracing. Production requires private storage outside the release. Build inputs are allowlisted; production builds refuse runtime `.env` files; Docker context and final runtime boundaries are enforced independently. Directory and actual archive gates reject private/configuration/recovery/tooling material and known secret values. The relocated package retains public assets, article administration, shared dependencies and native Prisma support.

Owner/account access is still required to assess historical artifact distribution and any necessary credential rotation. Durable production private storage, migration/access controls and recovery remain F11/F14; no production attestation is implied. The site remains **NO-GO**. This was the stop point for the F01 implementation; the later approved F04 change is recorded below.

### F04 assessment before owner approval — 25 November 2026

**Historical assessment, superseded by the approved implementation below.** At this point F04 awaited an essential owner decision. F01's completed local controls were reviewed without rebuilding or repeating their remediation. Its historical-exposure review and production private-storage decisions remain open.

Source review confirms that `MeetingPanel` still passes enabled preview meetings to `MeetingRegistration`. The `temporaryTest` submission branch waits 350 ms and shows success without calling the API or storing a row. The standalone `/introductory-meeting` page instead fetches SQL availability. A fresh read-only local SQL check found **0 meetings, 0 future open meetings and 0 registrations**. No synthetic meeting was inserted, registration submitted, email sent or Calendar call made.

The existing real-registration backend awaits a SQL transaction before returning `{ ok: true }`. It has per-meeting SQL locking, duplicate protection and capacity/closing-time checks. Authenticated meeting administration exposes stored participants and pending notification/retry status. These are useful foundations for a manual service, but this assessment does **not** re-certify concurrency, notification delivery, privacy approval or production readiness. Production collection remains subject to the existing privacy/mail gates; no flags or credentials were changed.

Both viable choices change visible registration behavior, so neither was implemented under the latest approval requirement:

| Owner choice | Concrete initial-launch behavior | Remaining prerequisites |
| --- | --- | --- |
| **A — Temporarily unavailable registration (recommended with the current empty schedule)** | Remove preview meetings and simulated success from public use. Preserve existing links, URLs, panel/page structure and styles; show the existing truthful no-meetings notice consistently. Disable registration submission on the server as well as withholding the form. Add a contact alternative only if the owner supplies an approved monitored destination. | Owner approval of this visible fallback. Production privacy, hosting/admin/security/recovery and other launch gates still apply. |
| **B — SQL receipt with manual staff handling** | Both panel and standalone page use the same real SQL availability and registration API. Show success only after durable SQL receipt; errors never show success. Staff review stored registrations independently of mail and manually handle joining instructions, invitations, reminders and changes. No Google Calendar automation. | Owner-confirmed future schedules, location/joining instructions and capacity; named primary/deputy and response deadline; approved privacy operations and verified notification/contact channels before enabling collection. No preview schedule is treated as a real commitment. |

For B, the implementation verification must use disposable SQL and synthetic participants: durable receipt/commit failure, retries/duplicates, capacity/closed meetings, delayed/failed notifications, operator reconciliation, origin/body/validation/privacy denials, and panel/standalone consistency. For A, verify disabled API submission, no public preview/form/simulated success, identical fallback across entry points, keyboard/mobile behavior and preservation of approved pages/assets. A new verified source/SQL backup is required before subsequent consequential application/data changes; this assessment made none.

Assessment evidence and verified before-edit documentation copies are outside the repository at `%LOCALAPPDATA%/learnTM/prelaunch/f04-assessment-1795612606047/`. The read-only SQL summary contains counts only. At that assessment stage application/runtime files, working records, media, `.env` and the F01 report were unchanged; the local web server was not restarted and no browser/implementation pass was claimed. F04 remained open pending the owner's choice. See the subsequent implementation results below.

### F04 approved implementation — 25 November 2026

**Locally resolved through approved Option A: public meeting registration is unavailable.** The existing introductory meeting buttons, panel, URLs, styles and no-meetings notice are preserved. Both panel and standalone page show that notice without preview meetings or a registration form. The shared code gate is disabled in every environment; opening an admin meeting or changing environment/privacy flags cannot enable public registration.

The timer-based simulated-success path is removed. The public POST endpoint returns 403 with `MEETING_REGISTRATION_DISABLED` and no success payload before reading the body or calling SQL/mail; availability returns an uncached empty list. Meeting administration, real SQL registration/notification services, schema/migrations and Calendar groundwork remain intact. Corporate inquiries and their independent privacy/security gates are unchanged.

Verified results: fresh encrypted source/SQL/record backups with disk readback; 12 live endpoint cases; development/production-mode handler checks with no body reads or SQL/mail calls; 84 page views across all 28 public routes at 1440/768/390px, including 63 available-panel checks and the reader's existing separate navigation; mobile-menu/focus/Escape/scroll behavior; standalone/no-JavaScript fallback; anonymous admin denial and authenticated meeting editor access; corporate validation and three intercepted form-failure checks; 12 existing article/privacy regressions; the retained disposable-SQL storage/concurrency/duplicate/capacity and mocked notification/retry suite; focused lint, TypeScript and an isolated default-layout production build. No client exceptions were recorded. All 64 public assets, approved content/styles/graphs, unrelated source, schema, working `.env` and database records are unchanged.

See [the F04 remediation report](prelaunch-registration-remediation.md) for exact evidence and the safe re-enablement checklist after the full integration. Local evidence/backups: `%LOCALAPPDATA%/learnTM/prelaunch/f04-1795612828074/`. No deployment, external change, meeting fixture, email or Calendar action was performed. The final release must still pass its production-compatible staging/release checks. F01 historical exposure/private-storage follow-ups and F08/F11/F14 remain open; **launch remains NO-GO**. Stop after F04 before starting the next P0.

### F08 assessment — owner decision required, 25 November 2026

**Next unresolved P0: F08 remains open.** Its underlying problem is unverified production privacy practices, not a warning that can be suppressed. The production collection gate already denies requests when attestations/settings are missing. No approval flags, collection behavior, approved public policy text, F01 controls or F04 unavailable-registration behavior were changed.

The local presence-only check found 0 of 6 privacy attestations true and 0 of 5 required mail/origin settings present. This is not a production-account inspection. A new synthetic security regression verifies 38 negative production corporate handler cases return 503 before reading submitted data, touching SQL or sending mail/network requests. Focused lint and TypeScript pass. These code checks cannot attest provider configuration, legal/processor/Maps review, retention, mailbox ownership or staffed rights/incident handling.

See [the F08 assessment and owner decision record](prelaunch-privacy-assessment.md) for the evidence matrix and concrete choices. **Recommended A:** preserve corporate functionality and keep production collection blocked until owner/qualified-reviewer decisions and actual operational evidence are complete. **Alternative B:** separately approve an honest corporate contact-only/unavailable fallback, including visible wording and any monitored contact destination; baseline hosting/logging/admin/policy/Maps requirements still apply. B was not implemented and would not by itself close F08.

Documentation backups and non-destructive test evidence are outside the repository at `%LOCALAPPDATA%/learnTM/prelaunch/f08-assessment-1795616096697/`. Runtime/content/assets/schema/configuration and the completed F01/F04 reports are unchanged; no working-data mutation, production setting, external service or destructive operation was involved. **Stop at this owner decision before dependent implementation or the next independent P0. Launch remains NO-GO.**

## 2. Launch blockers

### F08 local implementation update — 25 November 2026

The owner approved **Option A: preserve corporate inquiries with manual management**, keep F04 meeting registration disabled, defer Calendar/non-essential automation, and preserve the approved policy/retention commitments and Maps embed. This supersedes the scope-choice stop above and the older generic meeting-launch requirements below. **Locally actionable F08 work is implemented and verified; F08 itself remains OPEN / NO-GO** pending [production configuration and approval evidence](f08-production-approval-checklist.md).

The corporate-only gate no longer requires a sender for disabled meetings; all six privacy attestations, corporate mail prerequisites and HTTPS origin remain enforced. The obsolete email-only corporate test was replaced by a database-free unit test of durable receipt/error semantics and Next's notification scheduling boundary. Disposable SQL and a separate host Next dev server verified real storage/confirmation, duplicate handling, database failure without success, failed/network/invalid-receipt notifications, manual retry, restrictions and erasure. No real mail was sent and the live test server used all six attestations false.

Recovery now retains optional provider receipt IDs in the independent minimal erasure journal, and replay locks records against notification delivery and reconstructs pending external-deletion tasks without acknowledging them. An encrypted native synthetic SQL backup was restored into a separate disposable database, checked with DBCC CHECKDB, and replayed successfully, including a backup predating delivery/erasure. Legacy journals remain readable; historical missing receipt IDs still need manual provider/mailbox reconciliation. No working records were changed.

The F21 representation drift was resolved by matching Prisma's introspected `dateadd(month,(12),sysutcdatetime())` expression. The existing migration chain deploys to a disposable SQL database with an empty schema diff. No migration/reset or SQL default/data change was made to the working database; the 12-month behavior is unchanged.

See [F08 remediation and verification](prelaunch-privacy-remediation.md), [Georgian owner instructions](f08-owner-operations-ka.md), and the [unchecked production approval checklist](f08-production-approval-checklist.md). Verified encrypted backups/evidence: `%LOCALAPPDATA%/learnTM/prelaunch/f08-local-1795617037415/`. F01 historical exposure/private storage, F11/F14 provider recovery/infrastructure, real mail delivery, actual retention, owner/deputy rehearsal, qualified review and Maps remain launch blockers. No approval flag or external service was changed. Stop after this local F08 scope; do not begin another independent P0.

| Audit ID | Blocker | Required exit evidence |
| --- | --- | --- |
| F01 | Local private-file packaging causes remediated; historical exposure review remains open | Local final-package/archive, native runtime and preservation checks passed; owner review of historical artifact distribution and any required rotation still needed |
| F04 | Locally resolved through owner-approved unavailable-registration mode; automation deferred | Existing notice/panel/URLs preserved; simulated success removed; server-disabled submission and regression checks pass. Verify this mode on the eventual staged release before public promotion |
| F08 | Corporate-only local remediation verified; production/owner evidence outstanding | Preserved corporate/manual scope approved. Complete the unchecked production privacy/configuration checklist, real delivery/recovery, staffing rehearsal and qualified/Maps review before attestations. Remains OPEN / NO-GO |
| F11 | Local backup/recovery gaps resolved and verified; production readiness remains OPEN / NO-GO | Reuse article/F01/F08 native restore/replay evidence; complete the unchecked F11 production storage/schedule/key/access/monitoring and actual target SQL/media/ledger recovery checklist |
| F14 | Production runtime, SQL/Blob, HTTPS, secrets and isolation unverified | Exact release works on production-compatible private staging; least privilege, durability, monitoring and owner control established |

P1 items must also close before launch **unless their specific safe workaround is documented, exercised and accepted by the owner**. They cover lint/delivery, corporate verification, admin protection, upload safeguards/public-media policy, notification operations/mail, evidence retention, Maps/legal review, promotion/rollback, basic SEO/indexing, critical usability verification, dependency risk, public placeholders and public API abuse controls. Do not waive them with a generic “pre-existing” label.

### F11 local implementation update — 25 November 2026

The owner subsequently authorized local F11 work, stopping before F14. **Locally actionable backup/recovery work is complete; actual production F11 remains OPEN.** Existing article-system/F01 full native SQL restores, exact all-table comparisons, and F08 encrypted restore/erasure-task replay/retention evidence were reviewed and reused. Current working records match the authenticated existing F08 SQL backup; no unnecessary new working SQL backup or full restore was run.

Local gaps fixed: recent backups must authenticate and use original filename time rather than mtime; encrypted output is read back before atomic publication; verification is read-only and fails empty/stale/corrupt/wrong-key/over-retention sets; missing production erasure storage stops startup; journal data is flushed before success and corrupt retry evidence is rejected. Targeted disposable SQL/Azurite tests cover helper creation/skip/corruption recovery, retention, fresh-process journal read and encrypted synthetic media restoration with byte/hash/content-type/metadata equality. No working data/media, public content/design, F01 packaging, F04 disabled state or F08 attestations were changed.

See [F11 local remediation/evidence](prelaunch-backup-recovery-remediation.md) and [production recovery checklist](f11-production-recovery-checklist.md). Fresh verified encrypted source/record backups and evidence are outside the repository at `%LOCALAPPDATA%/learnTM/prelaunch/f11-local-1795627027180/`; the F08 SQL backup was authenticated and safely reused. Every production requirement remains unchecked: actual durable ledger completeness/private mount, SQL/media consistency, provider retention/scheduling, key custody/recovery, access controls, independent monitoring and owner/deputy target rehearsal/RPO/RTO. Historical F12 evidence still needs ownership/expiry review; nothing was deleted. No positive flag, deployment, provider/account configuration or additional infrastructure was introduced. **Stop here before F14.**

## 3. Minimum safe launch scope

Preserve all approved public texts, visual layouts, images, scientific graphics, URLs, responsive behavior and functionality, including every “რატომ TM?” page. Retain:

- Homepage; introductory article; all six benefits/research destinations; how-to-learn; existing approved articles and visuals.
- The real published book, detail page and reader; corporate/about/FAQ; header/footer/navigation; privacy and terms.
- Private, authenticated article/book administration and previews, with a protected production admin boundary.
- Corporate inquiries with manual management only after their privacy, storage, mail and operator gates pass. Introductory meeting registration remains disabled under F04; re-enablement/Calendar automation is deferred.

Remove simulated meeting success and temporary book samples from the **public launch scope** through a separately approved change; preserve approved real content and established design. Obtain genuine teacher/contact information or approve temporary omission of incomplete slots. Do not create an Ayurveda page without the owner's intended approved content; it is absent from the implemented route inventory.

Two viable launch operating modes:

| Mode | Requirements |
| --- | --- |
| Limited manual registration service | Confirmed schedules; durable real SQL receipt; privacy controls approved; verified mail; named staff monitoring/reconciliation/retry; manually issued invitations/reminders; truthful confirmation |
| Information/contact-only release | Registration/inquiry submission disabled honestly with approved monitored contact alternative; no simulated success; no unnecessary collection. Hosting, packaging, HTTPS, admin, logging, Maps and applicable legal/privacy gates still apply |

The second mode is not achieved by leaving visible forms that fail with 503. Production gates currently require mail/privacy settings for either form API. A reduced mode therefore needs an intentional approved product change and verification.

The owner-approved F04 change now provides a **meeting-specific unavailable mode** with no visible registration form and server-enforced denial. It does not disable or approve corporate inquiries and does not waive their separate launch gates. Restoring meeting collection requires a new authorized integration change and the re-enablement checks in the F04 report.

## 4. Ordered mandatory implementation and verification

### Gate A — Freeze scope and define accountability

Owner + technical lead confirm launch date, canonical host (`learntm.ge` versus a www redirect), launch mode, final public inventory, contact ownership, teacher schedules, privacy operator and deputy. Record approvers for legal/privacy, security, operations and final release. Set acceptance criteria before changes begin. Preserve the existing visual baseline and do not bundle unrelated redesign/editorial work.

**Exit:** agreed scope/date/owners; a documented fallback if any later gate misses the deadline. Complexity S plus owner decisions.

### Gate B — Contain packaging and preserve recovery evidence (F01, F12)

**Local status:** items 3–4 implemented and verified, including a bare-build env-file guard, synthetic contamination regressions, Docker context checks, native runtime checks and exact-archive verification. Item 2 has an enforced production path boundary and verified external local backups/test state; production storage ownership, ACLs and migration remain owner decisions. Items 1 and 5 require the historical artifact/account review; no cloud access, credential rotation or production changes were performed. See [F01 evidence](prelaunch-packaging-remediation.md). Do not mark Gate B or the overall launch checklist complete until that review is recorded.

1. Quarantine any existing contaminated package; do not deploy or republish it. Locate any retained historical CI/upload artifact and inspect its exact manifest privately. The removed local bundle cannot be reconstructed with certainty from a current listing.
2. Establish separate private runtime/evidence/backup storage outside source/build/deploy paths. Inventory retention owners and access permissions without printing contents.
3. Correct tracing boundaries and Docker context exclusions. Keep needed public assets/shared packages/Prisma engines working.
4. Add a final-package gate rejecting private directories, credentials, `.env`, backups, deletion ledgers, audit evidence, local logs and unnecessary tools. Inspect the actual upload/archive, not only source ignore files.
5. Review recipients/access history and rotate any credential actually included or otherwise exposed; document uncertain historical scope without claiming a proven breach.

**Exit:** clean reproducible package, bounded tracing and a recorded historical-exposure assessment. Complexity L; finish before producing a release candidate.

### Gate C — Restore trustworthy delivery checks (F02, F03, F20, F24)

The original 139-error lint remediation, isolated corporate harness and dependency checks were completed locally as recorded in section 8. Preserve those controls and requalify the exact Node 24 release: confirm supported Node/Next/tool versions and tested runtime/images, dependency audit, fixtures and operational instructions. Do not use blanket rule disabling or untested major overrides.

Run TypeScript, shared and safe web unit tests, full lint, an isolated SQL integration suite and a clean production build. DB suites must use a newly provisioned disposable database and media namespace; never a working `.env` database. Explicitly include web tests in the release procedure, since root `test` does not cover them all.

**Exit:** reproducible passing checks, current dependency audit with any narrow exception documented/expiring, corporate fixture isolation proven. Complexity M–L.

### Gate D — Prepare private staging and runtime operations (F11, F14, F15)

**Local F11 status:** targeted backup-tool fixes and synthetic media recovery verified; reuse full SQL/replay evidence as recorded in the F11 report. Azure backup/storage configuration is now inspected, but the [F11 production recovery qualification](f11-production-recovery-checklist.md) remains unchecked. Initial provisioning does not complete Gate D or authorize further F14/external changes.

Initial Azure resources are provisioned; do not repeat provisioning. Follow the current section 8 checkpoint and separately authorize remaining integration. Use the independent Blob privacy ledger plus durable private filesystem storage outside the release for remaining private files. Separate staging/production data and credentials. Runtime SQL privileges must differ from migration privileges; use real certificate verification, not local trust overrides.

Production Blob clients implement managed identity; actual Azure token acquisition and data access remain untested. Current Prisma SQL access instead requires a contained SQL runtime user and a Key Vault-referenced connection secret; direct SQL managed identity is not implemented. Verify Node/OpenSSL/Prisma runtime packaging, startup command, port binding, always-on behavior and private filesystem permissions.

Define health checks and alerts for startup/SQL/Blob errors, failed retention, pending notifications, backup failure, availability and unexpected error spikes. Configure platform/proxy/mail log retention. Back up SQL **and media**, protect keys separately and rehearse a full isolated restore with the current independent erasure ledger retained. Record RPO/RTO and runbooks.

Verify branch/environment protections. Rehearse staged release, migration compatibility, promotion and application rollback with a known-good immutable artifact. Do not use routine database restore as application rollback or overwrite later registrations/editorial changes.

**Exit:** private staging survives restart/deploy/restore and release rollback, has working alerts and preserves erased-record state. Complexity L plus provider time.

### Gate E — Close security and privacy operating decisions (F05–F08, F12–F13, F28)

Protect admin/login/actions with effective shared throttling and MFA/access gateway or equivalent tested boundary. Verify HTTPS-only routing, trusted forwarding headers, Secure/HttpOnly/SameSite cookies, account recovery and revocation. Add upload CSRF/body/rate controls or demonstrate the stated gateway workaround; establish public-media-only editorial handling. Add shared/edge public API abuse limits rather than relying solely on caller-chosen email.

The controller and qualified reviewer approve real policy/practice alignment, processors/regions/transfers, Maps loading, minors/authority checks, collection necessity, rights handling, holds, incidents and retention exceptions. Establish a monitored contact mailbox and rehearsed identity/access/correction/export/restriction/erasure procedure. Assign external-provider/mailbox deletion and historical-evidence retention owners.

Configure backup ≤30-day and operational-log ≤90-day practices as documented, including provider snapshots/versions and actual platform logs. Where a documented lawful exception is needed, approve it explicitly. Set privacy attestation flags only after evidence exists; the flags configure no external control by themselves.

**Exit:** controls demonstrated and operational/legal decisions signed; no unsupported blanket compliance statement. Complexity M–L plus human review.

### Gate F — Make collection truthful and operational (F04, F09, F10, F25)

**F04 initial-launch scope:** completed locally through approved unavailable-registration mode; collection/automation is deferred. Meeting-specific collection steps below are prerequisites for future re-enablement, not a requirement to build automation for this initial fallback. Corporate and other applicable collection/notification gates remain unresolved and independent. See [F04 results and re-enablement](prelaunch-registration-remediation.md).

Disable public previews. Confirm real future meetings, teacher/timezone/location, capacity, registration close time and joining instructions. Verify side-panel and standalone behavior agree. Configure verified senders, Resend credentials, admin mailbox and domain authentication. Exercise an authorized staging registration/inquiry through durable receipt, delayed/failed notification, manual retry and actual inbox receipt. Include duplicate/capacity/closed/full/invalid/spam states. Do not use real visitors as fixtures.

Assign a primary and backup operator. Before launch they must demonstrate:

1. Daily and pre-meeting review of stored registrations and corporate inquiries, independently of notification emails.
2. Reconciliation of pending participant/admin notifications and bounces, with a defined response deadline.
3. Manual invitation and reminder delivery through approved channels; no claim that Calendar did it automatically.
4. Explicit communication of reschedules/cancellations/changed links, because notification timestamps are not automatically reset on meeting edits.
5. Private handling of participant information and retention/rights/external-deletion tasks.

Approve factual contacts/teacher slots and remove or clearly exclude sample books without changing the real reader. If these gates cannot pass, implement the information/contact-only mode agreed at Gate A.

**Exit:** no lost/pretend registrations, no unmonitored inbox, confirmations match actual behavior; operator and deputy sign off. Complexity M.

### Gate G — Finish essential SEO and critical usability (F16–F18)

Wire the verified HTTPS origin to root metadataBase/canonical/social metadata; preserve approved copy. Add/test sitemap and robots behavior. Decide reader canonical policy. Keep staging noindex/private and admin/drafts protected. At approved public promotion inspect the **built and served** global noindex rule: runtime flag changes alone do not establish that generated build headers changed.

Test exact release at desktop/tablet/mobile, including 360px and zoom, keyboard-only navigation, screen reader forms/dialogs/reader, contrast and meaningful graph alternatives. Run staging production performance traces and inspect public-route JS/network requests. Fix failures that block use or safe launch; defer cosmetic and speculative optimization. Confirm social/contact ownership externally.

**Exit:** critical journeys pass on staged release, production URLs/indexing correct, no broken internal links/media/404 handling, measured performance recorded honestly. Complexity M.

### Gate H — Final controlled release decision

Technical lead supplies a checklist/evidence package for the **exact immutable release**, including its hash, artifact scan, tests, migration compatibility, rollback and operator coverage. Owner reviews remaining P1 workarounds individually. Confirm DNS/TLS/mail changes and approved release window. Deployment and external changes require separate explicit authorization; no deployment was performed by the audit.

Immediately after any later authorized promotion, check public homepage/all route types, real availability/disabled-form mode, TLS/headers/cookies, privacy gates, images, canonical/social URLs, robots/sitemap, mail queues and monitoring from outside the host. Roll back the application if critical checks fail while preserving new data and the independent erasure ledger.

**Exit:** signed GO decision, successful external smoke, staffed monitoring window; otherwise NO-GO.

## 5. Owner services, configuration and decisions

| Needed from owner | Concrete decision/evidence |
| --- | --- |
| Launch date and operating mode | Date/time/timezone, manual collection versus information-only fallback, primary/deputy staffing |
| Domain/DNS authority | Ownership, canonical host/www redirect, DNS control, HTTPS certificate/renewal, mail records |
| Hosting/cloud account | Approved budget/provider/region, App Service or equivalent, production/staging separation, account administrators and MFA |
| Database/storage | Azure SQL and Blob ownership/network rules, runtime/migration principals, backup/media recovery, durable private ledger mount |
| Secrets | Managed store and rotation/access owner; database/Blob/auth/mail values supplied securely, never in documents/commits |
| Mail/provider accounts | Resend account, verified corporate sender/domain, applicable SPF/DKIM/DMARC, monitored admin and policy contact inboxes; meeting sender deferred while F04 is disabled |
| Privacy/qualified review | Controller identity, processor agreements/locations/transfers, Maps decision, rights/minor/incident/retention procedures and attestations |
| Meetings | F04 remains disabled for initial launch. Teachers/schedules/location/Calendar/invitations are prerequisites for separately approved future re-enablement, not this launch |
| Public identity/content | Approved contact details and teacher information, sample-book decision, Ayurveda launch expectation and approved source if required |
| Release governance | Repository/environment protections, required reviewers, deploy authority, artifact-access/history evidence and rollback owner |
| Recovery/monitoring | Retention, key custody, RPO/RTO, on-call contacts, alert channels and restore exercise sign-off |

Current workspace verifies local dependencies only. The presence of a workflow filename or account setting name does not prove an external account is configured.

## 6. Final go/no-go checklist

All boxes require evidence or the specific approved safe workaround referenced in the audit.

- [ ] Launch date, canonical host, launch mode and accountable owner/deputies recorded.
- [ ] F01/F04/F08/F11/F14 closed; all other P1 findings closed or individually accepted with tested workaround and expiry.
- [ ] Exact release artifact scanned: no credentials/private files/backups/ledger/logs/evidence/tests/unnecessary tools; historical contaminated-artifact recipients reviewed.
- [ ] F01 owner follow-up: historical artifact distribution/access assessed; any required credential rotation completed through authorized secure channels.
- [ ] F01/F11/F14 owner follow-up: durable production private-storage location, ACLs, migration and independent-ledger/recovery behavior configured and verified outside the release.
- [ ] Frozen-lockfile clean build, TypeScript, lint, safe unit tests, isolated integration/browser tests pass; dependency exceptions justified.
- [ ] SQL migration chain and schema compatibility verified; no reset or seed against working/production content.
- [ ] Production Node/Prisma/OpenSSL startup, SQL, Blob and public media work after restart; local defaults/ports not exposed.
- [ ] Secrets protected; admin MFA/access boundary, login/public API throttling, upload safeguards, cookies and proxy trust verified.
- [ ] Production privacy practices and qualified-review decisions approved before flags are set.
- [ ] Durable independent erasure ledger survives release/restore; SQL/media/key recovery demonstrated; backup/log/evidence retention assigned.
- [ ] No simulated registrations/sample-book read promises/unapproved teacher placeholders remain publicly actionable.
- [ ] Confirmed meetings or honest disabled/contact-only state; all registration entry points agree.
- [ ] Corporate receipt/error/duplicate/pending-retry scenarios verified on actual staging; real mail and monitored contact inboxes tested. Meeting endpoints remain disabled; capacity/invitations belong to future re-enablement.
- [ ] Manual operator/deputy demonstrate corporate reconciliation, retry, contact-date/rights/incident handling and escalation. Meeting invitations/reminders/rescheduling are deferred.
- [ ] All approved routes/content/graphics/URLs preserved; public links/media/404 behavior checked on exact release.
- [ ] Mobile/tablet/desktop, keyboard/screen reader/zoom/contrast and critical form/dialog/reader journeys reviewed.
- [ ] Performance measurements recorded from production-compatible staging; monitoring and error/queue alerts active.
- [ ] Correct HTTPS metadataBase/canonical/social URLs, sitemap/robots, intended public indexing and private noindex rules verified from served responses.
- [ ] DNS/TLS/mail authentication and external destination ownership confirmed.
- [ ] Protected promotion/rollback rehearsed; previous immutable release retained; new data/ledger protected during rollback.
- [ ] Owner explicitly authorizes final release; post-promotion external smoke and staffed monitoring window scheduled.

Any unchecked P0 or unaccepted P1 means **NO-GO**. Passing local tests alone is insufficient.

## 7. Deferred backlog

These items may follow launch once the mandatory gates above are satisfied.

| Project | Deferred scope / acceptance boundary |
| --- | --- |
| Complete meeting automation | Teacher-specific calendar/account model; Google Cloud/Workspace scopes and authorization; secure token lifecycle; schedule synchronization; idempotent Calendar creation; Meet generation and joining instructions; participant invitations; reminders; retries/outbox/observability; cancellation/reschedule reconciliation; timezone/DST behavior; capacity/concurrency; restricted/deleted participant handling; processor/privacy review; recovery and end-to-end staging tests. Existing local test endpoints are not this project |
| Comprehensive SEO | Search Console/analytics decision, Georgian content/URL inventory, full canonical/redirect strategy, structured Article/Book/Organization data, social image strategy, crawl/indexation monitoring, performance-led SEO and approved editorial/keyword work |
| Performance scaling | Catalog query/cache/pagination, larger-book delivery, image budgets, route-level bundle analysis and field CWV optimization based on measurements (F19) |
| Broader CI automation | Full reproducible disposable SQL/media environments, expanded publication/privacy/reader browser gates and scheduled dependency review beyond minimum release checks (F24) |
| Security hardening | Tested fuller CSP/reporting, stricter malformed-ID handling, media decode/dimension limits beyond launch edge safeguards, account/session management improvements; no deferral of an unmitigated P1 |
| Migration hygiene | F21 default-expression representation normalized locally with empty disposable schema diff; no working SQL/reset/migration change. Validate compatibility on the eventual target; broader migration cleanup remains deferred |
| Dev tooling cleanup | Safely exclude production-unneeded Calendar/recovery/test tools and archived fixtures while preserving developer/recovery evidence (F22) |
| Product/content extensions | Owner-approved Ayurveda scope, additional real books/teacher content, further accessibility refinements; no automatic editorial rewrite |

No Calendar automation or SEO rewriting was begun. The preserved-corporate/manual scope is approved and its local F08 tasks are complete. Next, obtain the unchecked production/owner/qualified-review evidence; no external configuration or deployment is authorized by this local completion.

## 8. Azure architecture reconciliation — 30 November 2026

**Local reconciliation and verification are complete; stop for owner review.**
This update supersedes the earlier local-scope stop points for the work explicitly
authorized on `reconcile/azure-sql-blob`. It does not authorize provisioning,
deployment, merge, DNS changes or opening collection. **Public launch remains
NO-GO pending the production evidence below.** The existing Vercel deployment,
Neon database and Vercel Blob objects must be retained.

The branch starts at GitHub `50007db`; the preserved original SQL/Azure source is
`e736c46`. The incomplete PostgreSQL port is replaced by the original SQL Server
schema and seven migrations. Useful migration work retained includes the shared
cloud privacy-backend boundary, hourly cloud maintenance and serialized release
verification. Azure managed identity, an independent Blob erasure manifest,
production admin identity checks, bounded uploads and login throttling are local
adaptations. The workflow verifies releases only; Next and Prisma refuse Vercel
execution. There is no automatic SQL migration or deployment job.
Fresh CI explicitly generates a synthetic verification Prisma client before
checking both TypeScript projects and the database-free suites; it does not rely
on an old local generated client or permit working-database access. GitHub Actions
has not been triggered by this local task; its reviewed run belongs to the later
approved branch publication/release process.

Verified encrypted source/configuration, SQL, media and ledger backups and the
encrypted Git bundle are retained at
`%LOCALAPPDATA%/learnTM/prelaunch/azure-reconcile-1796029922942/`.
Native SQL restore, CHECKSUM/VERIFYONLY, DBCC CHECKDB and exact all-table record
comparisons were exercised on an isolated restore. Backup-key readback was
verified through a separate CurrentUser DPAPI-protected key file. Assign offline
owner/deputy key custody before production; this local Windows custody is not a
cross-machine recovery solution. Review these evidence copies by 30 December
2026; do not discard them before the approved recovery/retention decision.

### Local verification and exceptions

Completed before the final release checks: lint (all 139 original errors resolved
through explicit test-environment globals), both TypeScript projects, shared tests
(12), current application/Azure regressions (61), original artifact-security tests
(10), F08/F11 recovery harnesses and privacy/meeting storage suites. The dependency
audit reports zero known advisories. Browser publishing covers actual uploads,
private previews, drafts, revisions, publication, aliases, unpublication and
anonymous denial. All four original articles pass 12 exact content/geometry and
raster preview comparisons and admin edit/restore; visual-action authentication,
CSRF, Enter-to-save draft behavior and ordinary book editing pass on disposable
data. No real email or Calendar operation is part of this evidence.

The initial wider historical run had 62 tests: 61 passed and one failed in
`tests/article-migration.test.ts` while opening
`article_foundation_restore_1795516921088`, which no longer exists. That Phase 4
test hard-codes its old backup manifest/database and migration-stage publication
contract. Its failure occurred before its actor lookup and does not demonstrate
a current content regression. The historical test is preserved unchanged from
the original SQL checkout. It was not redirected to the working database or
silently marked passing. Current publication/revision and real browser tests use
the fresh verified disposable restore instead. See `unit-integration.log` and
`current-regressions.log` in the evidence directory.

The historical Phase 6 raster comparison retains the original thresholds:
10/255 channel tolerance and at most 50 outlier pixels. Of 93 comparable images,
91 pass; `peace-768.png` has 97 outliers (maximum delta 42) and
`relationships-768.png` has 62 (maximum delta 31). Image dimensions, text, image
geometry and visible SVG geometry match. The sole top-level DOM inventory
difference is Next's internal `next-size-adjust` metadata entry; public title,
description and canonical values were not rewritten. The six meeting/registration
frames are separately excluded only because they predate the explicitly approved
F04 unavailable-registration mode. The two raster failures remain recorded;
neither thresholds nor historical images were replaced. Sparse rasterization
variation is a hypothesis, not a proven root cause or a blanket waiver. The fresh
`e736c46` preservation baseline is an additional comparison, not a replacement
for this historical evidence.

Pixel localization and enlarged diagnostic crops place all 62 relationship
outliers inside the unchanged workplace-chart SVG image. Peace has 66 in the
Middle East chart, 11 in the US quality-of-life chart and 20 outside those image
boxes, including the gold decorative edge shown by its maximum-delta crop.
The crops show edge/glyph raster differences rather than displaced content.
`historical-raster-diagnostics.json`, `historical-raster-localization.json` and
the two `*-historical-crop.png` files retain this evidence. The original and
current lockfiles resolve the same Next/React versions; a framework upgrade was
not established as the cause. Next's local renderer confirms that
`next-size-adjust` is an internal font-size-adjustment marker.

Whole-site verification covers all 28 routes at 1440/768/390px: 84 successful
responses, no overflow or broken images, and 99 page/interaction screenshots.
The strict first comparison reports 97/99 raster passes and 83/84 exact DOM
inventories. Its two raster exceptions are exactly the historical tablet
differences above; the DOM exception is the continuous book reader's transient
page indicator/URL during the automated smooth-scroll sequence. Its screenshot
still matches. These first results are retained without threshold changes.

A controlled follow-up served both original `e736c46` and reconciled source on
the same isolated origin, using the same dependencies/browser/settings. All
three affected cases match **exactly**, including pixels and full DOM/content/
metadata/geometry. The reader follow-up uses instant test-only scrolling and
waits for the settled page indicator. Both source versions also match the older
approved tablet images exactly (zero pixel delta), and both reproduce the same
97/62 outliers against the fresh preservation images. Thus those raster
exceptions reproduce on original source and are not introduced by the
reconciliation; the old browser/painting root cause remains unproven. See
`source-twin-comparison.json` and its immutable original/reconciled captures.
Do not describe the first full-site comparison as an unconditional 99/99 pass.

The Linux production build, its TypeScript stage, 33 static pages, tracing,
standalone dependency closure, directory gate, native Prisma engine load and
exact tar gate passed. The runtime contains **6,095 files / 354,578,847 bytes**.
The private host verifier scanned the actual tar and ZIP source against the real
local secret set without printing values. The App Service ZIP additionally
passed exact membership, CRC/SHA-256 and disk-readback checks. Its Linux smoke
test validates/extracts those ZIP bytes into a fresh disposable volume, rather
than executing source or the Windows dependencies.

The packaged smoke passes all 28 public routes, 404 behavior, production-origin
canonicals and staging noindex headers, native SQL access, real image optimization
(Sharp), positive/negative synthetic admin identity/session boundaries,
corporate POST 503, meeting POST 403, restart and external private-state marker
preservation. Content counts stay 4 articles / 8 revisions. The observed server
peak RSS was 214,296 KiB in this brief sequential smoke; **this is not a B1 load
or Azure SQL Basic qualification**. The long build timing includes a deliberate
pause and is not a performance measurement. The first packaged attempt stopped
on the harness's mistaken `response.status()` call; that reporting typo was
corrected, its failed log retained, and only the unfinished smoke was rerun on
the same immutable artifact with fresh disposable volumes.

The original 10 artifact-security tests, 2 new ZIP security tests and the new
operator pre-authentication guard test pass. Full lint and both TypeScript
projects pass after the final tooling additions; a full unfiltered dependency
audit again reports no advisories and no muted findings. Successful existing
61-regression, 12-shared-test and storage/recovery evidence is reused rather than
unnecessarily rerun.

Evidence includes `native-release.log`, `native-build-input-integrity.json`
(all 373 allowlisted inputs match), `linux-output/directory-report.json`,
`host-archive-secret-verification.json`, `azure-zip-verification.json`,
`linux-runtime-qualified/runtime-report.json` and the separate failed-attempt
log. The tar SHA-256 is
`6327fd67e987dabdd723150c645612703dfc37383f3a99218cd37be8442ec901`;
the ZIP SHA-256 is
`ba9c305b3db141d52aad868c79e95447d416f8563d15aa82398b79e8246b19ce`.

The packaged restart fixture uses an external filesystem marker; it does **not**
certify Azure Blob persistence. Blob manifest concurrency/integrity, private
access and actual SQL erasure/receipt recovery are independently exercised with
local Azurite and disposable SQL. Actual managed-identity tokens, RBAC, Key Vault
references, Easy Auth/MFA/header stripping, Azure retention/freshness/durability,
real Resend delivery, target transfer/recovery and Basic/B1 performance still
require the Azure qualification sequence below. No production privacy
attestation is inferred from local tests.

Final preservation verification after restoring the normal preview confirms all
working SQL tables are exactly unchanged, including **four posts, eight revisions,
one book, seven book pages, one featured-book setting and 23 privacy-audit rows**.
All 64 public assets, 266 protected original application files and seven original
migrations retain their pre-reconciliation bytes. The ignored working `.env`,
filesystem erasure ledger and complete local Blob object inventory are unchanged.
Local SQL media rows and Blob objects were both zero before and after; this says
nothing about remote Neon/Vercel Blob content. F01/F04/F08/F11 supporting documents
remain unchanged; this action plan and README are the authorized report updates.

The normal **host `next dev`** server is running at
`http://localhost:31997`, with SQL Server/Azurite healthy in Docker. Browser
verification checks current homepage/blog/article responses and actual automatic
CSS update **and restoration**, with no client exceptions; a temporary nonvisual
property was removed and the original CSS bytes verified. The initial reload
probe assumed the old WebSocket endpoint; this version uses `/_next/hmr`.

Cleanup removed only the named disposable restore, the task's separate media
container, two owned validation containers and 12 owned test volumes. The normal
SQL/media services, working database and all encrypted backups, source/visual
evidence, exact release archives and reports are retained. The old restore
manifest is evidence of a disposed test database, not a ready-to-run fixture;
future database tests require a fresh guarded restore/manifest.
See `final-preservation.json`, `owned-resource-cleanup.json` and
`normal-dev-verification.json`. GitHub main was rechecked as `50007db`; local main
remains `e736c46`. No push, merge, production deployment, Azure provisioning,
Vercel/Neon deletion, DNS change or real mail delivery occurred.

### Verified Azure checkpoint and decisions - 1 December 2026

This checkpoint supersedes the earlier Germany West Central resource proposal
and unexecuted provisioning instructions. Historical local evidence above remains
unchanged. VERIFIED facts below come from the completed read-only audits; this
documentation task did not repeat them. Owner decisions are distinguished from
implemented controls. Configuration verification is not runtime connectivity.

#### Git, CI and artifact provenance

- **VERIFIED:** branch `reconcile/azure-sql-blob`; audited local HEAD and remote both
  `ad56829ddb502630844745d8d2de7804bff2e48e`; working tree clean at audit. These
  later documentation changes are intentionally uncommitted.
- **VERIFIED:** verification-only [CI run 46492755642](https://github.com/avtokakhiani/transcendental-meditation/actions/runs/46492755642)
  passed for that commit. No unintended deployment was found within GitHub's
  visibility. Complete Vercel and Neon state remains unverified; retain their data.
- **VERIFIED:** all 373 recorded build inputs of the retained Node 22 artifact
  matched audited source, and its ZIP/tar hashes above were recomputed. Its report
  identifies `7c8fe7c`; later changes were README/Vercel guards, not build inputs.
  CI artifact metadata identifies audited HEAD; its archive bytes were not
  independently downloaded/inspected. Do not reuse Node 22 artifacts blindly for
  Node 24. Future releases need exact source/runtime/input/hash provenance.

#### Actual infrastructure - VERIFIED configuration

Subscription **learnTM Production**, ID `f7ff43d5-000b-4081-93bb-e9691743cb95`,
AzureCloud, Enabled; CLI 2.93.0. Resource group **rg-learntm-prod** has Germany
West Central metadata location; **all application workloads are France Central**.
The separate privacy account shares this RG; the old separate-state-RG proposal
is not implemented. Do not repeat completed provisioning.

| Resource | Actual configuration |
| --- | --- |
| Plan / app | `ASP-rglearntmprod-a1de` / `app-learntm-prod`; Linux Basic B1, one instance, app Running; current runtime `NODE\|22-lts` |
| Default hostname | `app-learntm-prod-c8dfhrbhhad6bpha.francecentral-01.azurewebsites.net`; no custom hostname returned |
| SQL server | `sql-learntm-prod.database.windows.net`, Ready, TLS 1.2; Entra administrator configured; Entra-only authentication false |
| SQL database | `learntm`, Online, Basic / 5 DTU / 2 GiB, `SQL_Latin1_General_CP1_CI_AS`, TDE enabled; Local backup redundancy, 7-day PITR retention, no LTR |
| Media / state | `stlearntmmedia/media` and `stlearntmstate/privacy-state`; private containers |
| Both storage accounts | StorageV2, Standard_LRS, Hot, versioning; Blob/container soft delete each 7 days; HTTPS/TLS 1.2; shared-key and anonymous access disabled; no lifecycle policies or access tracking |
| Vault | `kv-learntm-prod`, Standard, RBAC, purge protection, 90-day soft-delete retention |
| Network | `vnet-learntm-prod`, `10.0.0.0/16`; integrated `snet-learntm-app`, `10.0.1.0/26` |

**VERIFIED network/security:** Microsoft.Web/serverFarms subnet delegation and
Microsoft.Sql, Microsoft.Storage and Microsoft.KeyVault service endpoints. SQL
subnet rule Ready plus one temporary operator IP; no `0.0.0.0` Allow Azure services
rule. Storage/vault default-deny ACLs allow the subnet and temporary operator IP;
trusted-service bypass None. Public endpoints are restricted, not private endpoints.
No subnet NSG, route table or NAT attachment was returned. Subnet default outbound
access false does not alone prove App Service egress failure.

App HTTPS-only, HTTP/2 and Always On enabled; main/SCM TLS minimum 1.2, minimum
cipher `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256`; affinity, remote debugging, FTP and
FTP/SCM basic publishing authentication disabled. Main ingress allows the operator
/32 then denies all. SCM inherits main restrictions; its separate Allow-all entry
is not effective while inheritance is enabled. **Qualify independent SCM isolation
before opening public main ingress.** Web configuration reports VNet application
routing enabled; newer properties report applicationTraffic true, allTraffic and
managedIdentity/content-share/image-pull/backup-restore traffic false. Application
routing is not proof of all platform routing; DNS and egress require runtime tests.

**VERIFIED identity/RBAC:** system-assigned principal
`c3220656-6b74-41fd-b636-22a9259b28d9`; Storage Blob Data Contributor scoped to
`stlearntmmedia/blobServices/default/containers/media` and
`stlearntmstate/blobServices/default/containers/privacy-state`; Key Vault Secrets
User scoped to `kv-learntm-prod`. No broader application assignments appeared.
Operator: subscription Owner, vault Secrets Officer, Blob Data Contributor on
both accounts. Group/PIM/MFA coverage was not exhaustively audited. Runtime token
acquisition and application data access are untested.

**BLOCKERS / audit-time limits:** app settings and startup command empty; Easy Auth
disabled; health check unset; active-secret metadata list empty. SQL runtime and
migration users/grants were reported not provisioned; no SQL connection verified
them. Metadata-only lists returned no media, generated `logs/learntm-` or ledger-
prefix objects; no private contents were read. No management/inherited locks found.
Microsoft.Insights NotRegistered prevented diagnostic inspection; no RG metric/
activity alerts or action groups returned. Monitoring/alert delivery remain open.

#### Budget and SQL recovery decisions

**VERIFIED:** subscription budget `learnTM-Monthly-Budget`, USD 30 monthly, enabled
Actual-cost alerts at 75% (USD 22.50) and 100% (USD 30), GreaterThan comparison.
Start `2026-12-01T00:00:00Z`; API expiration `2028-11-30T00:00:00Z`, not the end
of that day. A budget is not a spending cap. Recipient addresses are omitted.
Reported spend USD 0 was a billing snapshot, not an invoice or forecast.

**DECISION:** retain SQL LRS now; reconsider GRS during migration/recovery planning.
Do not upgrade SQL or recreate the database solely for redundancy without explicit
approval. Independent encrypted recovery, key custody and actual restore tests
remain mandatory. Verified vault retention is 90 days, replacing the old seven-day
proposal; vault retention cannot be changed after creation as a routine setting.

#### Blob lifecycle and retention decisions

- Create or enable **no production lifecycle policies**, including disabled review
  policies. No disposable Storage accounts are required/authorized at this stage.
- No automatic deletion of current media or the active ledger
  `privacy-state/erasures/ledger-v1.json`. SQL revisions reference media IDs/current
  bytes, not Azure version IDs; lifecycle cannot evaluate those references.
- Defer media-version expiry to recovery qualification, and ledger-version expiry
  until independent recovery and freshness/checkpoint custody are established.
- Defer log lifecycle rules until effective retention and application pruning are
  qualified. Version age starts at creation, not becoming noncurrent; soft delete
  and asynchronous execution extend physical retention.
- Candidate **30-day backups and 90-day logs are not final production-policy
  approvals**. Code implements 30-day local backups and 90-day journal/log pruning,
  not complete cloud historical expiry. No Blob backup lifecycle rule until an
  actual independent backup implementation/namespace exists.
- Preserve versioning, seven-day Blob/container soft delete, Hot tier and disabled
  access tracking. Bounded historical retention and demonstrated expiry remain
  mandatory before collection; deferral does not approve indefinite history.

#### Resource lock decision - 1 December planning baseline

Plan resource-level **CanNotDelete** only (the three scoped locks were later
implemented in the 3 December mandatory-acceptance checkpoint below):

| Resource | Planned lock | Timing |
| --- | --- | --- |
| `stlearntmmedia` | `protect-stlearntmmedia` | After initial scoped RBAC cleanup |
| `stlearntmstate` | `protect-stlearntmstate` | After scoped RBAC cleanup, before production ledger transfer |
| `kv-learntm-prod` | `protect-kv-learntm-prod` | After secret-access boundary/RBAC decisions, before production secret creation |

Defer SQL server/database, App Service, plan and VNet locks until their migration,
deployment and network workflows are stable. No blanket RG/subscription locks or
redundant SQL server/database locks without operational justification. ARM locks
do not prevent data-plane deletion; inherited locks may block scoped RBAC or
diagnostic-setting removal. Plan temporary-access cleanup and controlled unlock/
relock. Disposable resources must remain outside locked production parent scopes.

#### Local Node 24 qualification - 1 December 2026

The separate documentation-only checkpoint is local commit `9558ff2`, after
reviewing all six intended documents and passing whitespace/security checks.
Git's original 301 additions/94 deletions and the interface's 825/618 were
reconciled: the latter counts were reproduced by comparing raw CRLF action-plan
lines while normalizing the other documents. The interface implementation itself
was not inspected. The reviewed commit includes restored cost/S0 constraints and
a repaired Markdown table; its final statistics are 307 additions/94 deletions.
No push occurred. Runtime changes described below remain uncommitted.

Baseline: Windows Node 22.23.3/npm 10.9.9, pnpm 10.15.0, engine `>=22`, unpinned
`node:22-bookworm-slim` build/runner images and CI `22.x`, without a runtime pin
file. The previous Node 22 release and encrypted recovery evidence remain intact.
The original host installation and development server were preserved.

Local target: official portable Windows **Node 24.23.0/npm 11.21.3**, pnpm
**10.15.0**, and Linux x64 Debian Bookworm Node **24.23.0**, pinned to image digest
`sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f`.
The portable Windows archive matched its official SHA-256. `.node-version`, the
root engine (`>=24.23.0 <25`), Docker base/runner, CI and build-input provenance
now agree. CI still has read-only repository permissions and no deployment or
migration job; it has not been run remotely for this uncommitted patch.

| Changed files | Purpose |
| --- | --- |
| `.node-version`, `package.json`, `Dockerfile`, `.github/workflows/deploy-web.yml` | Exact Node target, bounded engine, digest-pinned build/runner and verification-only CI |
| `pnpm-lock.yaml` (with root override) | Only resolved version change: cross-spawn security patch |
| `scripts/release/prepare-build.mjs`, `start-dev.ps1` | Preserve the runtime pin in build inputs; align the missing-pnpm help text without replacing host tools |
| `scripts/release/assemble-artifact.mjs`, `runtime-dependencies.mjs`, `verify-native-runtime.mjs` | Complete Sharp/native-data dependency closure and enforce offline native verification |
| `scripts/release/artifact-security.test.mjs` | Strengthen the existing dependency-closure regression with a subpath-only native-data package |
| `README.md`, this action plan | Requirements, qualification evidence, remaining gates and rollback |

Compatibility review used current primary documentation:

| Dependency | Review and qualification boundary |
| --- | --- |
| Next 16.4.6 | [Minimum Node 20.9](https://nextjs.org/docs/app/getting-started/installation); webpack production build retained |
| Prisma/client 6.19.3 | [v6 requirements](https://www.prisma.io/docs/orm/v6/reference/system-requirements) do not explicitly certify this exact release on Node 24; native default-target Windows and Debian OpenSSL 3 tests provide empirical evidence, not a vendor certification |
| Sharp 0.35.5 | [Node-API/native prerequisites](https://sharp.pixelplumbing.com/install/) permit Node 24 and Bookworm x64; verify the actual packaged native binary and resized image |
| Azure identity 4.14.1 / Blob 12.34.0 | Installed engines require Node >=22; [Azure support policy](https://github.com/Azure/azure-sdk-for-js/blob/main/SUPPORT.md) covers supported LTS runtimes; local fixtures cannot prove Azure managed identity or RBAC |
| bcryptjs 3.0.3 / google-auth-library 11.3.4 | bcrypt is pure JS; Google auth engine >=22 and [active/maintenance Node support](https://github.com/googleapis/google-auth-library-nodejs#supported-nodejs-versions) admit 24; no real Google/mail calls made |
| pnpm 10.15 / TS 5.9.3 / ESLint 9.39.5 / tsx 4.23.15 / Vitest 4.1.12 / Playwright 1.65.1 | Existing versions retained; installation, checks and browser harnesses exercised under Node 24 |

The only resolved dependency version change is `cross-spawn` **7.0.6 -> 7.1.0**
through a narrow override. The [maintainer advisory](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-ghv9-86vm-4v8m)
describes Windows batch-argument injection in the development toolchain. The
final lockfile audit reports zero advisories. No framework, Prisma, SDK, schema,
application source or content was changed. Existing test thresholds were preserved.

A stricter offline Sharp probe exposed a pre-existing standalone packaging gap:
the traced native files existed, but packaged module/library resolution was
incomplete. The retained Node 22 artifact has the identical Sharp inventory and
reproduced both missing-module and libvips loading failures under Linux Node
22.23.3. This supersedes any inference that its prior HTTP-only image smoke check
proved native Sharp loading. Assembly now materializes Sharp's complete dependency
closure, including native data packages with subpath-only exports. The first fix
correctly failed on the libvips package's missing root export; the resolver now
locates metadata through Node lookup paths while preserving root-containment
checks. The existing nested-dependency test gained assertions for that case and
all 12 packaging/security tests passed. The native release gate now actually
loads Sharp, resizes a synthetic JPEG offline and verifies dimensions and format,
in addition to the existing isolated Prisma check.

| Node 24 check | Result |
| --- | --- |
| Frozen lockfile installation, Prisma generation, both-project TypeScript, lint | Passed |
| Current application/unit regressions | 59/59 passed |
| Disposable SQL article revisions/public delivery/Azure privacy recovery | 3/3 passed |
| Shared tests / artifact-security and ZIP tests | 12/12 + 12/12 passed; total **86/86**, zero final failures |
| Seed, meeting storage, privacy storage, F08, F11 SQL harnesses | All five passed against disposable fixtures |
| Publishing, visual preview, book compatibility, disabled meetings browser harnesses | All four passed; publishing used baseline webpack mode |
| Default Turbopack HMR | Passed; isolated CSS restored, no client exceptions |
| Disabled meetings browser scope | 84 views/28 public routes, 12 endpoint cases, no-JavaScript fallback and admin boundaries passed |

Initial setup failures were retained and investigated: the recovery test correctly
rejected identical source/restore fixture names; seed lacked `tsx` in the isolated
harness PATH; F08/F11 paths were escaped twice; a task-only diagnostic file caused
a later lint failure. Corrected external harness/configuration reruns passed.
The initial HMR probe edited before client hydration; waiting for the connection
passed without extending its timeout. One publishing attempt failed local SQL
initialization under Docker load; SQL stayed healthy without restart/OOM.
Turbopack publishing also timed out on link/figure rendering. **Node 22.23.3
reproduced the exact post-upload figure timeout at test line 91 on the same
fixture**, so this is an existing development-mode limitation, not evidence of
a newly introduced Node 24 failure. The complete unchanged suite passed with
Node 24/webpack. No timeout, assertion or acceptance threshold was weakened.
The historical `article-migration.test.ts` still references a retired phase-4
fixture; its existing baseline exception was retained rather than using working
data to rerun it.

Evidence is outside Git at
`%LOCALAPPDATA%/learnTM/prelaunch/node24-1796130250049`: baseline,
`runtime-provenance.json` (374 allowlisted input hashes),
`qualification-summary.json`, raw attempt logs and corrected rerun reports.
The isolated database was restored from the retained encrypted backup with
CHECKSUM/DBCC and exact all-table equality. Tests used separate SQL databases,
an isolated Azurite container and private directories, with mail disabled and
false launch attestations. Preservation comparison confirms original SQL rows,
blob bytes, ledger/backups and `.env` unchanged; original localhost:31997 still
returns 200 under Node 22.23.3.

Fresh Linux x64 standalone qualification **passed** on Node 24.23.0, glibc 2.36,
system OpenSSL 3.0.22 (Node's bundled OpenSSL 3.5.9), Sharp 0.35.5/libvips 8.18.7
and Prisma 6.19.3's Debian OpenSSL 3 native engine. The fresh Node 24 webpack
build was reused from its verified cache for the packaging-only fix, never from
the Node 22 release. Provenance matches all 373 copied build inputs plus the
packaging controls; the 374th recorded input is `.node-version`, independently
enforced through the exact Docker base rather than copied into that image.

The release contains **6,244 files / 431,721,297 uncompressed bytes**. Directory,
USTAR and ZIP scanning passed with no private paths, known local secrets,
symlinks or sensitive-content findings. Tar and directory inventories agree;
the ZIP's UTF-8 paths, exact bytes, CRCs and SHA-256 were checked again before
extracting it into a new runtime volume. Repacking the same immutable release
produced an identical ZIP. This establishes deterministic archive packaging,
not an independently byte-identical Next rebuild: Next build IDs and floating
apt package repositories remain reproducibility limits. Preserve this exact
artifact and its evidence; requalify a newly rebuilt artifact.

| Artifact | Bytes | SHA-256 |
| --- | ---: | --- |
| `artifacts/web-release.zip` | 216299091 | `31d802b3548370f5799f0ed0b097e2957ad61a60dcdc78662a50edd90f4a6814` |
| `artifacts/web-release.tar.gz` | 211834919 | `4e992ad6f0aa0df37d872ede30865d2b6bdd0617a0b6781b734e8788ef154eb5` |

`node apps/web/server.js` from the exact ZIP passed: all **28 public routes**,
canonical origin, public noindex headers, 404 behavior, anonymous admin denial,
synthetic authenticated admin access and missing-identity denial, a decoded
**640 px JPEG** through Next image optimization, corporate POST 503, disabled
meeting POST 403, SQL connectivity to the disposable restore, preserved four
posts/eight revisions and fresh-process restart with the external state marker
intact. Three existing privacy filesystem tests also passed in Linux production
mode with no network, including journal retries, corruption rejection and
symlink/private-path checks. Those are additional platform executions of existing
tests, not three extra unique tests in the 86 count. The observed server RSS is
diagnostic only and does not qualify B1 or Basic under load.

Node 24 media/Azurite and Azure privacy-store/recovery regressions passed against
isolated local fixtures. The Linux production smoke uses the filesystem privacy
adapter; it does not bypass the production managed-identity requirement to use an
emulator connection string. Actual Azure Blob/ledger managed identity, RBAC,
network and fail-closed recovery behavior remain cloud qualification gates.
The task-only SQL restore, Azurite container, labeled runtime/state volumes and
temporary credential-bearing fixture configuration were removed; final
preservation comparison passed again. Previous Node 22 ZIP
and tar hashes still match their recorded values.

Recommendation: the exact local Node 24 combination is qualified for review;
**do not switch Azure yet**. Prisma v6's explicit vendor-matrix gap requires an
accepted support decision, and Azure's actual Node patch/native environment,
SQL grants/credentials, identity/RBAC, network, privacy-state recovery,
authentication ingress, Basic load envelope and launch gates remain open. The
artifact uses `https://www.learntm.ge`; a temporary origin requires a separate
build, matching runtime `SITE_URL` and verification. It is a qualification
artifact, not a final deployment-approved release. No Azure runtime/resources,
Vercel/Neon, DNS or production data were changed; no deployment, push or merge.

Rollback: keep the original Node 22 host and retained Node 22 artifacts, including
their newly identified Sharp limitation. To revert the runtime target, review
the diff against `9558ff2`, restore the former engine/Docker/CI pins and startup
message, remove the new `.node-version` and its build-input reference, and use an
isolated Node 22 workspace. Retain the `cross-spawn` security fix and Sharp
packaging/native-gate fixes; generate and verify that combination's frozen
lockfile/artifact before deploying it. Do not promote the old artifact with its
known native-resolution gap. No SQL or storage rollback is needed for these
configuration changes. Do not reset the branch, discard unrelated work or remove
the documentation checkpoint. Azure remains on Node 22, so there is no cloud
runtime change to reverse.

LRS and one application instance remain the economical starting point, without
zone/region disaster protection or deployment-slot assumptions. S0 is a fallback
only after Basic qualification and a revised cost decision. Do not add chargeable
private endpoints, NAT, higher tiers, long-term retention, paid monitoring or an
always-on second environment without an explicit cost decision.

#### Production stack qualification completed - 2 December 2026

This supersedes the older Node 24 section's Prisma 6 support gap, retained tool
versions and local browser/OS blockers. The approved implementation started from
checkpoint `8bd4bdc`; all local qualification blockers are resolved. Production
integration and launch approval remain **NO-GO**. The owner authorized final diff
review, this action-plan reconciliation, and commit/push to the existing
`reconcile/azure-sql-blob` branch only; no merge, deployment, data migration or
Azure change is authorized by that step.

Exact qualified versions: Node **24.23.0**, pnpm **12.25.1**, Prisma CLI/Client/
`@prisma/adapter-mssql` **7.10.1**, mssql **12.8.3**, Tedious **20.4.4**, Sharp
**0.35.6**, ESLint **10.16.0**, `@eslint/js` **10.0.1** and typescript-eslint
**8.74.0**. The separately approved security overrides are minimatch **11.0.8**
and fast-xml-parser **5.12.1**. Next **16.4.6**, React **19.3.1**, TypeScript
**5.9.3**, Azure SDKs and all other qualified direct versions remain unchanged.
The 24-hour release-age policy, restrictive dependency build approvals,
cross-spawn protection and lint rules are preserved.

Prisma uses an explicit ignored generated-client directory, compatible CLI
configuration and a shared SQL Server adapter initializer. Contained SQL-user
authentication remains the approved architecture; SQL managed identity is not
enabled. The adapter explicitly enforces pool **max 5 / min 0**, 15-second
connection/acquisition timeouts, 30-second request/idle timeouts, encryption and
certificate validation (the existing self-signed exception is local-only).
Runtime and migration credentials remain separate production prerequisites.
All seven historical migrations and database models/defaults are unchanged;
the disposable migration-chain verification produced an empty schema diff.
The generator/configuration changes require no new DDL or original-data migration.

Qualification evidence was reused rather than repeating successful checks:

- Frozen installation/security checks, TypeScript, lint, 91 automated regressions
  and five disposable SQL harnesses passed, including raw SQL, locking/isolation,
  concurrency, rollback, timeout/error behavior and privacy/recovery gates.
- The unchanged publishing and disabled-registration browser suites passed after
  qualification-environment correction. Forced Webpack development exhausted the
  same 1 GB V8 heap under which normal Next development completed both suites;
  SQL probes and actual upload/media retrieval passed. No application regression
  was identified; the exact internal Webpack defect was not separately diagnosed.
  A guarded repository-source launcher on port 31998 avoids copied development
  dependencies and competing preview/build memory use. No UI behavior, assertion,
  timeout or acceptance threshold was weakened. Earlier successful visual/book
  and responsive evidence remains applicable.
- Fresh Linux standalone packaging/native Sharp and Prisma adapter resources,
  archive gates, 28 public routes, admin denial/allow boundaries, blocked
  collection, restart and persistence passed. All 376 app build inputs and all
  13,665 packaged files are byte-identical to the qualified standalone bundle.
- The patched Docker runtime passed actual default-command/non-root startup,
  SQL-backed routes, Sharp optimization, payload integrity and export/load
  verification. Its 91-package inventory changes only six packages: the four PAM
  packages to **1.5.2-6+deb12u3**, libzstd1 to **1.5.4+dfsg2-5+deb12u1**, and
  zlib1g to **1:1.2.13.dfsg-1+deb12u1**. Existing TLS package versions and the
  Node image digest remain pinned. These close the requested revision gaps;
  other recorded upstream open/ignored issues remain, so this is no zero-CVE claim.
- Original SQL rows, media bytes, privacy ledger, existing backups and `.env`
  match the saved baseline. Disposable SQL/Blob/container/volume fixtures and
  fixture environment files were removed. Rollback archives/images are retained.
  Normal host Next development is restored at `http://localhost:31997` under
  isolated Node 24, HTTP 200 with noindex/nofollow; global Node 22 and PATH remain
  unchanged. No seeds or original-data restoration were performed.

Evidence lives outside the repository under
`%LOCALAPPDATA%/learnTM/prelaunch/stack7-20261202/` (initial implementation,
`qualification-summary.json`, versions, SQL/schema and successful test evidence)
and `stack7-blockers-20261202/` (final `qualification-summary.json`,
`changed-files.json`, `blocker-only-changes.json`, preservation/cleanup reports
and `artifacts/checksums.json`). The final 71-file implementation manifest records
the pre-commit source hashes; this action-plan update adds one documentation file.
Raw logs, fixture values, generated clients and archives must remain outside Git.

| Qualified artifact | Reference | SHA-256 |
| --- | --- | --- |
| Azure App Service standalone ZIP (unchanged) | `stack7-20261202/artifacts/web-release.zip` | `9ec63292bc0467e8a40eb212d81a133ef71cf7234e3cbe0c10ac21cd05d0883d` |
| Standalone TAR (unchanged) | `stack7-20261202/artifacts/web-release.tar.gz` | `067eb1d01aaa6f233c1b32c81ff4da732ac17c1032e854cb3278ac3bbdc6364a` |
| Patched Docker image export | `stack7-blockers-20261202/artifacts/learntm-runtime-osfix.tar` | `8846f0d70c80404adf15acc90451b00bf46ca462e0f98601b97d8be5b92da1e3` |

Docker tag `learntm-stack7-runtime-osfix:20261202` has image/index digest
`sha256:6b7c402a3951eb16b47f297d0207975f1b8f3ed9067a017b2caa8a31f0bb2f37`;
the platform manifest digest is recorded in the hash manifest. This image includes
the patched Debian OS. The Azure ZIP contains no Debian OS packages and does
**not** patch Microsoft-managed App Service. Actual Azure OS/Node patch level,
SQL/TLS/network access, real Blob managed identity, Entra ingress, recovery and
Basic load qualification remain unverified cloud gates. The production-origin ZIP
still needs the separately approved temporary-origin build/staging sequence below.

CI remains verification-only: install, client generation, safe checks, isolated
build, packaging/native/archive gates and artifact upload; no deployment or
migration step, Azure login or production credentials. Both root and app Vercel
configurations retain `deploymentEnabled["reconcile/azure-sql-blob"] = false`.
Public indexing and collection restrictions remain unchanged.

Rollback: retain checkpoint `8bd4bdc`, its pinned toolchain and prior Node 24
archives, plus the qualified pre-OS-patch and patched images. Preserve subsequent
work before selecting a rollback checkout; reinstall its frozen dependency graph
and regenerate its client in isolation. Reverting code/runtime does not require
restoring original SQL, media or privacy data. Do not discard current erasure
history or overwrite original data with a fixture or stale backup.

#### Azure runtime, SQL import and authentication checkpoint - 3 December 2026

The stack upgrade is committed as `8fce2ee65aedd956976553d889e02aaa78bec83b`
on `reconcile/azure-sql-blob`; GitHub verification-only CI passed. This supersedes
the earlier pending runtime/transfer steps, without closing the remaining launch
gates. The operations below completed on 2 December UTC / 2 December Asia/Tbilisi.

- **Azure runtime complete:** `app-learntm-prod` changed only from
  `NODE|22-lts` to `NODE|24-lts`. Saved configuration verified; resource Running
  and enabled. Compared networking, security/access restrictions and system
  identity were unchanged. No code deployment or secrets configuration occurred.
  Evidence: `azure-node24-runtime-20261202/verification.json`, `before.json` and
  `after.json`. Selecting Node 24 LTS does not establish Microsoft's exact Node
  patch or managed OS security revisions; the patched Docker image remains
  distinct from the Azure standalone ZIP above.
- **Production SQL import complete:** the existing empty `learntm` database on
  `sql-learntm-prod.database.windows.net` received one successful Entra/MFA
  SqlPackage **170.6.60.2** BACPAC import in **308,709 ms**. A consistent isolated
  source copy, fresh encrypted SQL/media/privacy recovery backups, artifact
  integrity and unchanged source were verified before execution. All **15
  tables, 52 records and seven historical migration entries/checksums** match,
  including IDs, full-precision timestamps, article revisions and book/page
  relationships. Collation `SQL_Latin1_General_CP1_CI_AS`, constraints and schema
  semantics match; only three expected automatically generated constraint names
  differ. Target remains Online, Basic / 5 DTU / 2 GiB, LRS. Original local data
  was preserved; temporary plaintext staging was removed. No Blob transfer,
  application deployment or custom SQL-user provisioning occurred.
  Evidence: `azure-sql-capture-1796237773764/preparation-report.json`,
  `source-inventory.json`, `artifact-checksums.json` and encrypted recovery
  artifacts; `azure-sql-import-1796238453732/import-report.json`,
  `source-comparison.json`, `import.log`, `model-security.json` and
  `imported-records-and-schema.enc`. Encrypted `learntm.bacpac.enc` SHA-256:
  `d43a200a5adebc14632817cf885beef8aff42b6a20db5e5cfc21ead68687b37d`.
- **SQL authentication locally qualified:** current Prisma 7 and separate
  contained users `learntm_runtime` / `learntm_migrator` passed on a disposable
  isolated restored copy. Runtime: **26 positive and 27 negative checks**, covering
  publishing, books, authentication, metadata, privacy, locking and rollback;
  unauthorized DDL/admin operations and migration-history access are denied.
  Runtime grants are explicit per table/column, with no automatic future-table
  access. Migrator: a disposable CLI migration and no-pending rerun passed;
  **11 negative checks** denied administrative/cross-schema operations. Its role
  needs only CONNECT, CREATE TABLE and ALTER/REFERENCES/SELECT/INSERT/UPDATE/DELETE
  on `dbo`; no `db_owner`, `db_ddladmin`, server or backup rights. Historical
  migrations/checksums were preserved. Production uses
  `pnpm --filter @tm/web prisma:deploy`, never `migrate dev` or a runtime identity.
  Runtime `migrate deploy` returning P3005 with hidden history is expected:
  never baseline or resolve history to bypass that denial. No extra grants were
  needed. Disposable container/volume, test credentials and plaintext staging
  were removed; original SQL/media/privacy state was untouched.
  Evidence: `sql-auth-qualification-1796239539681/qualification-report.json`,
  `runtime-results.json`, `migrator-negative-results.json`, migration logs,
  `state.json`, `grants.sql`, `provision-production.sql`,
  `credential-custody-procedure.txt` and `reviewed-artifacts.json`.
  Reviewed provisioning SQL SHA-256:
  `d2ca9ac2c3ae060a6feab45adc055885b02bb5f49ebdf1e8665261e0723bbcb7`.

All evidence paths above are relative to `%LOCALAPPDATA%/learnTM/prelaunch/`;
protected records, logs, credentials and artifacts remain outside Git.

**Next prerequisite: credential custody.** Confirm the owner/deputy's approved
encrypted operator credential store and recovery procedure, inaccessible to the
application identity. Its encryption key must be independent of
`PRIVACY_BACKUP_KEY` and every app-readable secret. Production passwords have not
been generated, and production SQL users, roles, grants and secrets have not been
created. After custody confirmation, obtain explicit production provisioning
approval and use the reviewed guarded SQL with independently generated passwords
bound in memory through the authorized Entra/MFA operator session. Keep credentials
out of source, logs, command arguments and chat.

The runtime URL's future destination is Key Vault `kv-learntm-prod`, secret
`learntm-runtime-database-url`; configure the App Service `DATABASE_URL` reference
only under separate approval. Never place migration credentials in this vault,
including historical secret versions: the app identity currently has vault-wide
Key Vault Secrets User access. Keep migration credentials in operator-only
encrypted custody. Actual Azure contained-user login/TLS/permission readback and
Key Vault reference resolution remain unqualified. This documentation update
authorizes no provisioning, deployment, migration or Azure changes.

**End-of-day handoff:** the host development console received graceful Ctrl+C;
port 31997 is no longer listening and no Node/SqlPackage qualification processes
remain. Persistent `tm-sqlserver` and `tm-azurite` containers remain running;
no database, container or volume was stopped or deleted. Existing recovery
artifacts and original data/media/privacy state are retained. Resume local
development when needed with
`powershell -ExecutionPolicy Bypass -File .\start-dev.ps1`; do not seed or reset.
This handoff changes documentation only, with no additional tests, Azure changes,
commit or push. Resume planning at credential-custody confirmation, then await
explicit approval for production SQL provisioning.

#### Hybrid SQL authentication implemented - 3 December 2026

This supersedes the preceding password-based runtime proposal and pending
credential-custody/provisioning steps. The owner approved Managed Identity runtime,
contained-user migrations and a separate Standard operator vault, then confirmed
owner-only custody and Microsoft-account recovery through independently
recoverable Gmail. Email security-code receipt was verified by the owner; this is
an owner-confirmed recovery arrangement, not an exercised end-to-end recovery drill.

- Runtime configuration now accepts the explicit
  `authentication=ActiveDirectoryManagedIdentity` mode and supplies the MSSQL
  driver with `azure-active-directory-msi-app-service`, without a client ID or SQL
  password. App Service refuses SQL-password authentication. Host development
  retains its original contained-user URL and local-only certificate exception.
  TLS validation, UTC, pool max 5/min 0, and 15-second connection/acquisition /
  30-second request/idle timeouts are unchanged. No dependencies were upgraded.
- Production SQL runtime principal **`app-learntm-prod-runtime`** uses EXTERNAL
  authentication, mapped by `FROM EXTERNAL PROVIDER WITH OBJECT_ID` to the existing
  App Service system-assigned identity object
  `c3220656-6b74-41fd-b636-22a9259b28d9`. Azure requires this alias to begin with
  the Entra display name; the initially proposed `learntm_runtime` alias was
  rejected without creating principals. The verified stored SID corresponds to
  that identity's client ID `621d620a-7773-4ba5-ad43-46e203c9f2bd`.
  Membership is exclusively the previously qualified `learntm_runtime_role`.
- Contained SQL user **`learntm_migrator`** and `learntm_migration_role` are
  provisioned. Both roles' actual SQL grants exactly match the qualified grants;
  no grant option or additional administrative permissions were introduced.
  Actual migration-user sign-in over validated TLS passed; CREATE TABLE / dbo
  ALTER permissions are present, while CONTROL, ALTER ANY USER, db_owner and
  db_ddladmin are absent. Runtime effective-permission readbacks passed and its
  attempted migration-history SELECT was denied with SQL error 229. All seven
  historical migrations remain applied; no migration command was run.
- **`kv-learntm-ops`** is provisioned in `rg-learntm-prod`, Germany West Central,
  Standard SKU, Azure RBAC enabled, soft delete **90 days**, purge protection
  enabled. Data-plane networking is default Deny, bypass None, only operator
  public IPv4 `37.232.98.230/32` allowed, with no VNet rules. The public endpoint
  is enabled with that firewall restriction; no private endpoint was created.
  Only owner object `81ad63c4-7629-4c19-a156-c60888a8b471` has the explicit
  vault-scoped Key Vault Secrets Officer role. The same owner is the only
  inherited role holder. Application identity has no inherited/direct vault
  role or group membership and no allowed application subnet/network route.
  These are configuration/RBAC findings; an actual app-identity denial request
  has not been executed from App Service.
- A new 256-bit random migration password was stored in operator vault secret
  **`learntm-migrator-password`**, and securely read back **before** SQL provisioning.
  Its value was held only in short-lived operator process memory and Key Vault:
  no plaintext file, CLI value argument, app setting, repository or log custody.
  No runtime SQL password or runtime database-URL secret was generated. The
  previous proposed `kv-learntm-prod/learntm-runtime-database-url` is unnecessary.
  Migration credentials must never be copied into the application-readable vault.
- Provisioning uncovered the imported Azure target's **READ_ONLY** database
  option (SQL error 3906). The original isolated capture copy was read-only,
  consistent with import carrying this setting. Before provisioning, the target
  alone was set **READ_WRITE WITH NO_WAIT**, with no forced transaction rollback.
  It remains Online, Basic / 5 DTU / 2 GiB, LRS. An external-user alias validation
  error (37535) was then corrected as above. Failed creation transactions left
  no principals; the existing custodied password was reused, not regenerated.
  No application data, tables, schema definitions or historical migration files
  were modified by this work.

Evidence: `%LOCALAPPDATA%/learnTM/prelaunch/hybrid-sql-auth-20261203/` contains
`provisioning-state.json` (successful final authentication/grant verification and
recorded corrections), `provision-hybrid.sql`, `vault-create-request.json`,
`vault-created.json`, `vault-owner-role.json`, `vault-access-verified.json`,
`vault-final.json`, `database-readonly-blocker.json`, `local-development.json`,
`implementation-report.json` and `operator-custody-procedure.txt`. Final hybrid
provisioning SQL SHA-256:
`2017f37a67cb380fb9cef3dae4fae0a661ad3040f71cd3a62408851b69c9873a`.
Secret values and tokens are not recorded. Earlier successful qualification and import evidence
remain applicable; no broad audits, data comparisons or migration rehearsals
were repeated. Five targeted SQL-configuration tests, application TypeScript and
lint for changed code/tests passed. Normal host Next development was started
using the existing launcher; final HTTP status is recorded in local evidence.

**Remaining authentication work:** under later deployment approval, set the
passwordless `DATABASE_URL` documented in README (no setting changed now), build
and verify a new release containing this change, and qualify actual App Service
Managed Identity sign-in, connection replacement/token renewal past token expiry,
restart, TLS and unchanged pool limits. Previous release ZIPs remain rollback
artifacts and do not contain this implementation. No app deployment, App Service
configuration change, CI migration, production migration or commit/push occurred.
Future approved migrations retrieve the operator-vault password into a clean
operator process's ephemeral SQL-user URL and use `prisma:deploy`; Prisma CLI does
not inherit runtime Entra support. If the operator IP changes, separately approve
an exact vault allowlist update. Maintain independent account recovery and review
vault role inheritance before adding other subscription administrators.

#### Pre-deployment application integration configured - 3 December 2026

The owner authorized the remaining application integration, including the four
existing uncommitted files, then explicitly confirmed that local SQL/media/privacy
are authoritative and no additional Neon, Vercel Blob or other external erasure
history requires reconciliation. This is an owner attestation, not a new remote
store audit. The owner also approved the necessary single-tenant Entra application
registration and enterprise application; no additional hosting/storage resource
was introduced.

- Reused private containers **`stlearntmmedia/media`** and
  **`stlearntmstate/privacy-state`**, existing App Service subnet/network rules,
  container-scoped application Storage Blob Data Contributor assignments and
  existing application Key Vault Secrets User assignment. No shared storage key,
  connection string, network expansion, lifecycle policy or new container was
  required. The authoritative local media inventory has **zero objects**; nothing
  needed transfer. Original local storage is unchanged.
- Imported the verified local privacy ledger through the existing excluded
  operator provisioner implementation using explicit Azure CLI credentials and
  conditional create. All **zero entries** match; no source entry was removed or
  rewritten. The production manifest is `erasures/ledger-v1.json`, store ID
  **`db3e00d9-0d56-4c55-9add-5fce3d58a061`**, generation **0**, integrity SHA-256
  `44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a`.
  Independent identity/checkpoint evidence is retained in the protected operator
  evidence directory outside SQL/media/release backups. Existing encrypted SQL,
  media and privacy recovery artifacts remain retained; full Azure recovery and
  ongoing checkpoint-freshness qualification remain open.
- Created **`learntm-auth-secret`** and **`learntm-easyauth-client-secret`** in
  existing `kv-learntm-prod`. Values were generated/handled in operator memory and
  stored directly over authenticated HTTPS, never placed in source, plaintext
  files, logs or CLI value arguments. Both App Service Key Vault references read
  back as **Resolved**, using its system-assigned identity. The operator-only
  migration credential remains exclusively in `kv-learntm-ops`; no runtime SQL
  password, storage key, mail credential or local privacy-backup key was added to
  application secrets.
- App Service settings now select the passwordless SQL URL documented in README,
  media/state accounts and containers, ledger identity/minimum generation,
  `PRIVACY_LOCAL_BACKUPS=false`, and durable private directory
  **`/home/learntm-private`**, outside `/home/site/wwwroot`. App Service persistent
  storage is enabled. `SITE_URL` is the protected temporary origin
  **`https://app-learntm-prod-c8dfhrbhhad6bpha.francecentral-01.azurewebsites.net`**;
  a later staging build must use this identical origin. Saved startup command is
  `node apps/web/server.js`; remote Oryx/build automation is disabled and
  `WEBSITE_RUN_FROM_PACKAGE` remains unset. All privacy attestations remain
  **false**, mail remains unconfigured, meetings remain source-disabled and
  public indexing remains disabled. No production application package is deployed.
- Easy Auth V2 is enabled with single-tenant issuer
  `https://login.microsoftonline.com/7cfc7d08-958d-4739-b686-164688cb7d17/v2.0`.
  Registration **`learntm-prod-admin`**, application ID
  **`9f2b279d-2e40-45d9-8b02-54d1c4e4dd85`**, has only the temporary-origin
  `/.auth/login/aad/callback` redirect. Enterprise application assignment is
  required, with exactly the owner object
  **`81ad63c4-7629-4c19-a156-c60888a8b471`** assigned. Easy Auth additionally
  allowlists that identity, requires HTTPS and preserves anonymous public reading.
  The existing application login remains a second boundary; it is not replaced
  by Entra authentication. Client-secret expiry is **1 June 2027**; rotate its
  registration credential and Key Vault version before expiry.
- The owner confirmed **Security defaults is enabled** in Entra Admin Center.
  The current delegated Graph token could not read MFA policies; no tenant policy
  was modified and Azure CLI MFA is not treated as proof of application MFA.
  **`AZURE_ADMIN_AUTH_VERIFIED=false` remains intentional** until the final live
  administrative sign-in proves effective MFA, owner access, trusted headers and
  bypass denial. Existing imported admin credential review/rotation remains part
  of that secure final sign-in preparation.

Saved configuration was compared with the pre-change snapshot: Node 24 runtime,
TLS/FTPS settings, main/SCM access restrictions, VNet routing and system identity
are unchanged; App Service resource status is Running. This is control-plane
configuration evidence, not evidence that the undeployed application runs.
Read-only `/.auth/login/aad` and `/.auth/me` HTTP probes timed out; neither
redirect behavior nor spoofed-header handling is claimed verified. Resolve and
qualify those endpoints with the actual release during deployment qualification.
Two directly affected existing checks passed (production shared-key refusal /
state separation, and admin tenant/owner/fail-closed boundary). Earlier five SQL
configuration tests, TypeScript, lint, SQL permissions and migration evidence were
reused. No completed broad suite, build, migration or infrastructure audit was
repeated. The existing four-file change set remains uncommitted; README and this
plan now include the integration configuration. CI/deployment suppression is
unchanged; no deployment, DNS change, public indexing, commit or push occurred.

Evidence: `%LOCALAPPDATA%/learnTM/prelaunch/app-integration-20261203/` contains
`platform-state.json`, `desired-settings.json` (references/non-secret settings),
`desired-auth.json`, before/after web/auth snapshots, `ledger-checkpoint.json`,
`media-integration.json`, `keyvault-reference-status.json`,
`configuration-verification.json`, `boundary-verification.json` and final
`integration-report.json`. These are
protected operator evidence; secret values/tokens are not recorded. Completed
configuration does not close the separate deployment, recovery, privacy or launch
gates listed below.

#### Restricted staging deployment qualification - 3 December 2026

The four reviewed integration files were committed and pushed to
`reconcile/azure-sql-blob` as **`99e5f16d6153825943ae20f26f3dd003a8badd03`**.
[Verification-only CI passed](https://github.com/avtokakhiani/transcendental-meditation/actions/runs/47080367696).
The workflow has no deployment or migration step; Vercel deployment suppression
for this branch remains enabled. No merge, DNS change or public-ingress change
was performed.

The fresh Linux standalone ZIP was deployed through extracted ZIP OneDeploy to
the existing App Service. Restricted staging URL:
**https://app-learntm-prod-c8dfhrbhhad6bpha.francecentral-01.azurewebsites.net**.
Deployment **`8c35f880-9d9c-4028-a17f-e7625e969317`** completed successfully;
server-side deployment took approximately **265 seconds**. Startup warm-up passed.
The exact build used the already qualified patched Docker base and Node 24.23.0;
no dependencies, SQL schema or historical migrations changed.

Protected evidence directory (outside Git):
`%LOCALAPPDATA%/learnTM/prelaunch/staging-deployment-20261203/`.
Release: `artifacts/web-release.zip`, **173,280,941 bytes**, SHA-256
**`0fac4e10028f0eeafb014d92cddeeb82ad1b42b80c0c639a6a6ae5c7cab2f465`**.
`artifacts/release.manifest.json`, `artifact-verification.json` and
`live-payload.json` record archive verification and **13,665 deployed files with
zero hash mismatches**, including modules relocated by Azure's packaging optimizer.
The standalone ZIP carries application files and native dependencies, **not Debian
OS packages**. The patched Docker build image does not establish the security
revision of Azure's managed host/container OS; Microsoft must maintain that layer.

Completed targeted live evidence:

- `http-checks.json`: all **28 public routes** returned 200 with noindex,
  staging-origin canonical metadata where declared, successful Sharp optimization,
  blocked corporate collection/meetings, and denied anonymous/forged administrator
  requests. Its final profile-endpoint assertion failed because `/.auth/me` is
  unavailable with the original disabled token store; preceding successful checks
  remain valid and were not repeated.
- `live-probe.json`: actual system-assigned identity authenticated as
  `app-learntm-prod-runtime`; existing published SQL records were readable and
  migration-history access was denied. Pool max 5/min 0, validated TLS and existing
  timeouts were preserved. Fresh pool connection and physical connection
  replacement after the 30-second idle timeout passed.
- The same report records private media/privacy container access, synthetic
  PUT/GET/DELETE with active fixtures removed, and the authoritative ledger's
  unchanged store ID, generation **0**, **0 entries** and SHA-256
  `44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a`.
  Synthetic Blob versions may remain under the existing seven-day recovery policy.
- `unapproved-identity.json`: Entra denied the application's Managed Identity a
  token for the owner-only administrator application (`AADSTS501051`).
- `auth-continuation.json`: with the owner-approved temporary token store enabled,
  a forged identity header created no platform session (401), and an unsigned
  bearer token granted no administrator access (307 to application login).
  AllowAnonymous intentionally preserves public reading; this redirect is not
  evidence of successful administrator authentication. Initial diagnostic
  expectations of 200 for the disabled profile endpoint and 401/403 for the
  application redirect were harness assumptions, not application regressions.
- `owner-signin.json`: the owner reached the Azure application login in a regular
  browser and reviewed the latest Entra sign-in record. Status was **Success**;
  application and owner object ID matched. It showed **Single-factor
  authentication**, with **MFA requirement satisfied by claim in the token** and
  no new authentication events. Record this as accepted existing MFA evidence,
  not a freshly prompted challenge. [Microsoft documents this distinction](https://learn.microsoft.com/en-us/entra/identity/authentication/howto-mfa-reporting).
  The temporary automated Edge browser disconnected after callback/profile 200;
  no crash event or explicit helper close request was found. Its cause remains
  unresolved; the regular-browser return worked. Console self-XSS protection was
  preserved, with no bypass or token export.
- `token-store-restored.json`: the approved temporary token store was restored to
  **disabled**. `boundaries-verification.json` confirms the original identity,
  networking, TLS, ingress restrictions and Easy Auth baseline were preserved.
  Anonymous SCM file access was denied with 401 (`scm-boundary.json`).
- Controlled restart initially encountered Azure **VNETFailure** at **11:01:06
  UTC**, before automatic recovery; no network setting was changed. Container
  warm-up passed in **43 seconds**, and site startup completed at **11:03:49 UTC**.
  The initial request during that recovery timed out (`restart-http-cold-start.json`).
  After readiness, root/article/book-page checks passed (`restart-http.json`),
  and the unchanged persistent ledger was readable (`restart-check.json`).

Actual main application Node is **24.22.3**, distinct from SCM's runtime.
`node-runtime-review.json` records compatible installed dependency engine ranges,
no application use of 24.23.0's new APIs, and successful affected runtime checks.
However, the [December 2 official security pre-announcement](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases)
announces HIGH-severity Node 24 fixes on or shortly after **9 December 2026**,
without disclosing application applicability. Both 24.22.3 and 24.23.0 precede
those fixes. The owner's conditional approval of a lower production minimum
therefore remains unresolved: do not assert absence of relevant vulnerabilities.
Retain declared minimum/local/build Node **24.23.0**, Azure managed Node 24 LTS,
restricted staging and unchanged dependencies; do not bundle Node or introduce a
custom container. Reassess the security release and Azure availability before
production acceptance.

**Open acceptance gates:** keep `AZURE_ADMIN_AUTH_VERIFIED=false`. The owner approved
a temporary restricted verification window, with restoration to false afterward,
and separately approved a narrowly scoped existing-administrator password reset.
The reset completed successfully (`admin-reset-result.json`): only the existing
account's `passwordHash` and `updatedAt` changed, with ID, active state, role and
editorial relationships preserved. The generated password is held solely in the
existing owner-only **`kv-learntm-ops/learntm-admin-password`**, inaccessible to the
application identity; no plaintext credential entered Git, chat, local files or
logs. No SQL user, schema, grant or historical migration was changed. Normal
successful application login updates `lastLoginAt` and the normal `updatedAt`
metadata. These deliberate production authentication changes must be preserved
when reconciling later local changes or restoring an older capture.

The owner-approved temporary flag window ran from **15:25 to 15:39 Asia/Tbilisi**;
**`AZURE_ADMIN_AUTH_VERIFIED=false` is restored**. The temporary local restoration
watchdog was stopped after confirmed restoration. `admin-window-checks.json` and
`admin-media-boundary.json` record denied anonymous/forged page and upload-API
requests and cross-origin Server Action rejection (Next's expected 500 before
action execution), without real credentials. `admin-browser-checks.json` records
successful owner application login and the existing posts list; cookie
**HttpOnly/Secure/SameSite=Lax/Path=/**; and denial of `/admin/posts` after Easy
Auth sign-out while the application cookie remained. The owner then deleted the
application cookie. No editorial content was created or edited.

`token-store-cleanup.json` and the final metadata-only inspection confirm the
single encrypted token-cache file created during temporary verification was
removed without reading its contents. Two empty owned browser temporary
directories were removed. `cleanup-report.json` records removal of **28** finished
private helper/report/log files from the App Service. Persistent application
state, SQL/media/privacy data and all recovery artifacts were preserved, apart
from the explicitly approved administrator credential/normal login metadata.
`final-http.json` confirms root 200/noindex and administrator denial after the
final restoration; both application Key Vault references remain **Resolved**.

Natural post-expiry SQL token renewal is **not yet observed**. A single bounded,
read-only qualification process (**main-container PID 1957**) is running outside
the release in `/home/learntm-qualification/`. `renewal-observation.json` confirms
actual Node **24.22.3**, final administrator flag false, and initial Managed
Identity SQL connection. Its token expires **4 December 2026 at 15:41:55
Asia/Tbilisi**; automatic pool reconnection/token replacement is scheduled for
**15:42:55** (11:42:55 UTC), followed by process exit. Fresh pre-expiry acquisition
does not prove renewal. Only `observe-renewal.mjs`, `sql-config.mjs`,
`renewal-launch.json` and `renewal-observation.json` remain for this observation;
no Azure resource was created. On resume, fetch the result with the protected
local `scm-transfer.mjs` helper and clean up these four files after terminal
evidence is retained. Do not rerun completed qualification. An App Service
recycle can interrupt this temporary process; a waiting report alone is not a
pass. No application restart is planned while this observation runs.

Final administrator acceptance still needs review of the documented boundary
evidence and any required external-negative checks: no second human identity,
foreign-tenant token or non-allowlisted external source was available for a live
attempt. Owner-only assignment/issuer/ingress configuration, denied application
identity and anonymous/forged-request evidence are recorded separately from those
unexercised cases. Keep the flag false until final acceptance. The remaining
launch/privacy/recovery gates below remain applicable; this restricted deployment
does not authorize production promotion.

#### Mandatory acceptance progress - 3 December 2026

This checkpoint supersedes blanket "all items unchecked" statements in the older
F08/F11 checklists. Evidence is scoped to the current restricted deployment;
public launch remains **NO-GO**. No application restart, deployment, DNS change,
ingress relaxation, indexing change, dependency upgrade or verification-flag
change was made. The natural-expiry observer remains undisturbed.

Protected evidence: `%LOCALAPPDATA%/learnTM/prelaunch/launch-acceptance-20261203/`.
Reuse the previous staging release, CI, browser, SQL permissions, media and
restart evidence; do not rerun successful qualification.

**Recovery completed for the current data set.** The owner approved initial
**24-hour RPO / 24-hour RTO**, the existing budget recipient for operational
alerts, and one temporary Basic/LRS PITR database. Azure restored
`learntm-pitr-qualification-20261203` from **12:02:17 UTC**. The copied runtime
and migrator users were removed from the disposable database; the application
was never pointed at it. Exact schema/full-precision data comparison, DBCC
CHECKDB/CHECKCONSTRAINTS and a fresh-process Prisma 7.10.1 reader passed.
Recovery verification finished in approximately **11 minutes**, with a requested
recovery point two minutes before the restore request. These are exercise
measurements, not a regional-disaster or continuous-service SLA.

The current production/recovered inventory is **15 tables, 53 records and seven
migration entries**. The increase from the imported 52 records is one ordinary
`privacy_audit` administration-view entry at **11:34:19 UTC**, during the prior
owner verification window; its creation matches the existing privacy-page access
logging code. All captured records were preserved. The approved administrator
password reset/login metadata and this additional audit must survive any later
local-to-production reconciliation. Production was read only for this exercise.
The temporary database was deleted and its absence verified; `learntm` remains
Online, Basic/LRS. See `pitr-attempt.json`, `pitr-first-check.json`,
`pitr-verification.json`, `recovered-reader.json`, `audit-delta.json` and
`pitr-cleanup.json`. An initial hard-coded 52-row harness assertion was corrected
to compare the current source with the restored copy; it was not a recovery
data mismatch.

There are **zero active uploaded media objects**, so there were no production
media bytes to recover; prior successful synthetic byte/metadata recovery is
reused. The independently current ledger remains store
`db3e00d9-0d56-4c55-9add-5fce3d58a061`, generation **0**, **0 erasures**.
Its encrypted checkpoint was authenticated before the recovered reader ran;
empty replay requires no mutations. Existing nonempty erasure/receipt replay
tests are reused; no new synthetic personal records were introduced.

The **existing**, unrotated LTMB1 backup key is now held in owner-only
`kv-learntm-ops/learntm-recovery-backup-key`. Vault readback authenticated the
retained encrypted BACPAC without writing plaintext. App identity has no operator
vault role; no key was copied into the application vault/settings/release.
The previously confirmed independent Microsoft/Gmail account-recovery arrangement
is reused; this is not a newly exercised lost-device/deputy drill. Existing DPAPI
custody and all older recovery artifacts remain retained. Fresh protected files:

| Artifact | SHA-256 |
| --- | --- |
| `current-recovered-records.enc` | `fd9ccbadc2a7889afe4548e3efd8a0aefa30dcbade599a42958802005ca1f4f3` |
| `current-independent-ledger.enc` | `d38029b02d082b12316c2fd9e64c425692a23294ba2894f6abb3f26de0667ffe` |

The ledger envelope's byte checksum is distinct from its embedded entries
checksum (`44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a`).
Retain key versions while their associated archives remain recoverable.

**Resource locks completed.** Removed the two temporary account-wide operator
Blob Data Contributor assignments. The owner now has container-scoped **Storage
Blob Data Reader** on `media` and `privacy-state` for routine independent review;
recovery writes require deliberate temporary elevation. App container-scoped
Contributor permissions and operational vault roles are preserved. Verified
resource-scoped **CanNotDelete** locks:

| Resource | Lock |
| --- | --- |
| `stlearntmmedia` | `protect-stlearntmmedia` |
| `stlearntmstate` | `protect-stlearntmstate` |
| `kv-learntm-prod` | `protect-kv-learntm-prod` |

SQL, App Service/plan and VNet locks remain deferred. No subscription/RG lock or
additional operator-vault lock was introduced. These locks protect ARM resources,
not Blob bytes, SQL rows or vault secret values. Scoped role/diagnostic removal
may require controlled unlock/relock. See `locks-and-cleanup.json` and
`owner-readonly-operations.json`. For an approved maintenance operation, use
`az lock delete --ids <exact lock resource ID>`, perform only the reviewed child
change, then recreate the same lock with
`az lock create --name <same lock name> --lock-type CanNotDelete --resource <same resource ID>`
and verify using `az lock list --resource <same resource ID>`.
[Microsoft documents the control-plane scope and child-resource limitations](https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources).

**Platform monitoring and email delivery verified; dependency health pending.** Registered
the required Microsoft.Insights provider. Created only the existing-recipient
action group `learntm-ops-owner`, six single-series metric alerts and three
activity alerts; no workspace, monitoring agent, automation service or new compute:

- HTTP 5xx total > 0 over 5 minutes.
- SQL average DTU > 85% over 15 minutes; SQL storage > 85% over 5 minutes.
- Plan average CPU or memory > 85%, each independently over 15 minutes.
- SQL native availability below 100% over 5 minutes.
- Platform Resource Health degraded/unavailable/unknown for app, SQL and plan.
- Azure Service Health incident/security notifications, independent of the app.
- SQL recovery-policy changes or production database deletion notifications.

All rules are enabled with the owner action group and no automatic restart,
scaling or remediation. Six metric alerts may incur small recurring Azure
Monitor charges; the budget was not changed. These rules do not establish
independent HTTP availability, late-backup, private-ledger or retention-job
failure coverage. Both REST and CLI notification tests returned **"There are no
valid receivers in the request"** despite the saved receiver being Enabled.
The owner's initial Portal test also failed with receiver status Unknown. Current
[Microsoft documentation](https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/action-groups)
requires OTP verification for new email receivers before alert/test delivery;
Enabled is not verification evidence. The owner completed email verification;
the subsequent Portal static-threshold test returned **Success**, and both the
action-group confirmation and sample metric-alert emails were received. The
recipient and other settings were unchanged. This resolves the notification
blocker: the missing receiver verification was the cause, rather than an
established Azure test-service outage. Do not repeat this successful check.
The subscription Service Health event query returned no reported incidents;
that does not rule out an unreported notification-service problem. The inspected
Action Group API exposes Enabled but no usable OTP-verification result.
Do not repeat identical failing tests or create a replacement action group.
See `monitoring.json`, `automated-monitoring.json` and
`notification-investigation.json`.

The owner explicitly **cannot commit to daily manual infrastructure checks**;
no such commitment is accepted. Owner-only incident response, the 24-hour RPO/RTO
objectives and protected-evidence review on 30 December are confirmed. Platform
alerts automate the supported availability/capacity/policy/incident conditions.
Native metrics do not prove an application HTTP response with no incoming
traffic, private-ledger validity or the latest recoverable SQL PITR timestamp.
At that checkpoint there was no technical health endpoint or configured Health
Check; `/health` is a public content page, not a diagnostic endpoint. The minimal
local `/api/health` preparation is recorded below; it is not deployed yet.

Minimal follow-up after the observer: deploy the prepared read-only, bounded
health endpoint checking SQL and private Blob/ledger identity/integrity/checkpoint,
with only generic healthy/unhealthy responses and no-store HTTP responses. An
active collection/retention-maintenance heartbeat is deferred with collection;
it is not a public-reading dependency. Use the
existing App Service's native Health Check plus a metric alert, preserving ingress
and secret isolation; no separate monitoring compute is necessary for this first
step. [Health Check configuration restarts the app](https://learn.microsoft.com/en-us/azure/app-service/monitor-instances-health-check),
so it must not be enabled during the observer. Native health monitoring supports
this single instance; it is not independent end-to-end internet/DNS monitoring.
SQL backup policy/availability monitoring and today's fresh PITR exercise do not
prove future backup-age freshness. Exact automated latest-PITR-age evidence is
not provided by the inspected native metrics. Microsoft's
[`sys.dm_database_backups` permission requirements](https://learn.microsoft.com/en-us/sql/relational-databases/system-dynamic-management-objects/sys-dm-database-backups-azure-sql-database)
explain the remaining boundary: Basic requires the server/Entra administrator or
`##MS_ServerStateReader##` server role to read backup metadata. Do not grant that
role to the application/migrator, store the interactive owner's credentials in a
job, or change schema merely to bypass this boundary. The owner decision below
selects provider-managed backup monitoring plus periodic controlled recovery
evidence rather than a separate privileged monitoring arrangement.
No new daily PITR database/export job or daily operator
checklist is implied. New administrative monitoring resources/roles are not
silently authorized by the runtime health-endpoint recommendation.
The owner explicitly **accepted provider-managed backup monitoring** using the
configured provider/availability/policy alerts, today's restore/fresh-backup
evidence and the **30 December 2026 recovery review**, with the disclosed absence
of independent backup-age polling. This is the accepted initial-launch monitoring
arrangement; a separate privileged backup monitor is not a public-launch blocker.
Do not create a new monitoring identity, broaden runtime grants or introduce a
daily manual review requirement. Preserve this limitation for review on that date.
Read-only backup metadata through the existing Entra owner session confirmed
retained full/differential/log backups and a latest log finish at **12:25:56 UTC**
on 3 December (`backup-metadata.json`, captured at 12:30 UTC). This establishes
current freshness, not an unattended monitoring service. Qualified runtime and
migration permissions are unchanged.

**External boundaries.** SCM-container egress **4.251.150.124** received an actual
main-site **403** with Azure's forbidden-IP header. This closes the main-site
non-allowlisted-source attempt without opening ingress. Azure main/SCM containers
received SCM authentication denial (401); this is not independent SCM ingress
proof. The owner then completed Microsoft MFA over mobile data and **reached the
Kudu Dashboard**: the inherited SCM policy did not enforce the expected external
boundary. The owner authorized a narrowly scoped correction. Only the three
SCM-specific web settings were changed: explicit allow for existing operator IP
`37.232.98.230/32`, deny all others/default Deny, and inheritance disabled. Main
ingress and every unrelated web setting were compared unchanged. Authenticated
operator SCM VFS access still passes. The observer's PID **1957**, process start
ticks and instance ID are identical before/after; no app restart occurred.
The server normalized the deny-rule description; its IP/action/priority match.
The owner then completed the fresh authenticated mobile-data retest: **HTTP 403
Forbidden; Kudu blocked**. Independent SCM ingress verification is **passed**;
do not repeat it. The platform-internal reason inherited policy failed is not established;
do not label it a proven Microsoft defect. See `scm-before.json`, `scm-after.json`,
`scm-correction.json` and `observer-before-scm.json`/`observer-after-scm.json`.
The previously failing main-container-to-SCM request now receives **403** with
forbidden source **4.251.150.124** (`external-main-after-scm.json`), rather than
the previous 401. This is new live ingress-denial evidence after the correction;
the separate authenticated mobile-browser evidence above completes that boundary.
Existing owner/MFA,
unassigned Managed Identity token refusal, forged identity/unsigned-token,
cookie-only and anonymous denial evidence is reused. A Microsoft-signed ARM
token also obtained no administrator page (307 to login while the gate was
closed); this does not replace an authenticated wrong-tenant test. The owner has
no second Microsoft account; no extra account, guest or identity resource was
created. Do not describe an unperformed second-human/foreign-tenant sign-in as
passed. See `external-source-result.json`, `external-main.json` and
`signed-negative.json`.

**Retention boundaries retained.** SQL seven-day PITR is now supported by an
actual restore. Both Blob accounts retain versioning and seven-day Blob/container
soft delete; no lifecycle rule, historical deletion or disposable Storage
account was created. Current state contains the authoritative ledger plus normal
maintenance logs, not just the ledger. Existing application pruning is 90 days
for operational/audit records; it does not expire retained Blob versions. Azure
Activity Log has [90-day provider retention](https://learn.microsoft.com/en-us/azure/azure-monitor/platform/activity-log);
application HTTP logging/diagnostic
exports remain disabled. Platform/container/deployment-log effective retention
and an alert on failed private maintenance remain unqualified. No 90-day physical
cloud-expiry claim or privacy-log attestation is made. Protected historical
exports/evidence remain due for the existing **30 December 2026** owner review;
this is a review date, not automatic deletion approval. Collection-specific
bounded version/mailbox/provider expiry remains mandatory before collection,
not grounds to create speculative lifecycle policies now.

#### Shortest public-reading launch path - 3 December 2026

This checkpoint supersedes the previous five-gate list and older blanket F08/F11
launch checklist. The owner explicitly directs initial public browsing while
meetings, corporate inquiries, participant mail and other unfinished collection
remain unavailable. Preserve their implementation. Keep
`AZURE_ADMIN_AUTH_VERIFIED=false`, all six privacy attestations false, meetings
source-disabled, mail unconfigured and indexing disabled. Public reading does
not require enabling administrator editing.

**Owner decisions resolved in one consolidated request.** The owner confirms
Avtandil Kakhiani, `info@learntm.ge` and `+995 511 30 89 39` are correct; the phone
is active. Keep all published details unchanged. The owner will configure the
mailbox separately before active promotion; mailbox activation is not a launch
gate and no temporary contact text is requested. The owner confirms no local
release ZIP/build folder has knowingly been uploaded, shared or distributed
off the computer. Close F01's outstanding distribution decision on that explicit
attestation plus already qualified packaging controls. This does not recover
the unavailable old manifest or assert forensic proof of no exposure; no
unrelated credential rotation is justified by this evidence.

**Maps retained as approved.** No iframe, automatic loading, layout or contact
details changed. Existing privacy-notice section 10 already describes automatic
Google Maps loading, possible IP/technical-data disclosure and Google's cookies
or similar technologies; sections 7-8 describe providers/international processing.
The notice accurately describes this integration. Google documents its
[cookie purposes](https://policies.google.com/technologies/cookies) and
[privacy practices](https://policies.google.com/privacy).
Owner approval is not visitor consent. The current Georgian
[Personal Data Protection Law](https://www.matsne.gov.ge/en/document/view/5827307),
articles 5, 24 and 37, requires a justified lawful basis, transparency and lawful
international transfers; consent is one basis, not a universal requirement for
every embed. This check does not legally establish legitimate interests or
transfer safeguards merely because a notice exists. Where consent is the
applicable basis, obtain it before processing. Nonessential cookies/storage
also require prior consent where applicable law requires it. Google's
[EU user consent policy](https://www.google.com/about/company/user-consent-policy/)
is conditional on product/agreement applicability and covers EEA/UK/Swiss users.
No blanket Georgian map-consent requirement is established by this targeted
check; no blanket exemption is claimed either. A notice or owner approval alone
cannot satisfy any applicable visitor-consent requirement. No advertising or
analytics was added, and no speculative consent-platform project is introduced.

**Minimal local implementation, not a deployed release:**

- Corporate page respects the existing production privacy gate: when blocked,
  show an unavailable notice rather than inviting visitors to complete a form
  the qualified API rejects before reading personal data. The form and normal
  local development remain available. This static page is determined at build;
  later collection activation needs a reviewed rebuild, not changing flags alone.
- New `/api/health` performs only `SELECT 1`, private media-container properties
  and existing ledger-reader identity/checksum/minimum-generation checks. It
  never provisions storage, initializes/prunes a ledger or writes SQL. Generic
  200/503 JSON exposes no diagnostic details. Responses are no-store; a five-second
  in-process cache/coalescing and ten-second response deadline bound probe load.
  Timed-out SDK operations stay coalesced until settlement. Existing TLS,
  identity, driver timeouts, pooling and permissions are unchanged.
- Three focused dependency-health tests were added to the verification-only CI
  allowlist; no dependency, deployment, migration or Vercel change.
- Directly affected verification: **3/3 new tests passed**, web TypeScript and
  changed-file ESLint passed. Running host development served the updated
  corporate collection-state markup (HTTP 200), and `/api/health` returned
  HTTP 200, `{"status":"ok"}`, `Cache-Control: no-store, max-age=0`.
  Production-mode UI/build and live Azure health are not claimed yet.

New preparation evidence (owner/SYSTEM-only, outside Git):
`%LOCALAPPDATA%/learnTM/prelaunch/readonly-launch-20261203/preparation-report.json`.
It references reused qualification evidence and hashes the seven prepared files.
The local `.env` and all seven historical migration hashes match the captured
source inventory. No SQL/media/privacy write, Azure change or new artifact was
performed. `git diff --check` passed. The deployed ZIP remains unchanged at
SHA-256 `0fac4e10028f0eeafb014d92cddeeb82ad1b42b80c0c639a6a6ae5c7cab2f465`;
new local source is not represented as deployed or production-qualified.

**Only remaining public-launch gates, in completion order:**

1. **Existing runtime acceptance.** After **4 December, 15:42:55 Asia/Tbilisi**,
   retrieve terminal evidence from the existing natural token-renewal observer,
   then remove only its four owned files. It is still waiting, not passed.
   As clarified after this checkpoint, post-expiry observation is additional
   confirmation, not an absolute technical launch prerequisite: live Managed
   Identity authentication and pool reconnection already passed, while renewal
   itself remains unobserved. An explicitly accepted deferral can separate that
   residual risk from promotion; no such acceptance or observer interruption is
   inferred here. The existing observer remains running in Azure independently
   of the owner's computer, which can be shut down normally.
   Resolve the already identified managed Node 24 security/minimum decision
   using the announced **9 December** security-release evidence and actual App
   Service patch availability. Do not restart/duplicate the observer, bundle
   Node, introduce containers or speculatively upgrade dependencies.
2. **One final affected release/monitoring window after the observer.** Review
   the small uncommitted delta and obtain release authorization. Build one Linux
   standalone ZIP for the approved production origin, with matching build/runtime
   `SITE_URL`. Reuse the qualified build environment and completed route/browser/
   SQL/recovery evidence. Check only changed collection UI, health response and
   failure behavior, origin/canonical metadata, packaging integrity and startup.
   Retain ZIP/manifest hashes and rollback artifact. Deploy under restricted
   ingress; enable native App Service Health Check on `/api/health` and its
   unhealthy-instance metric alert through the existing verified action group.
   That configuration restarts the app: never do it during the observer. Confirm
   the platform probe reaches the route with current Easy Auth/ingress, without
   broadening access. Reuse verified email receipt. This automates application,
   SQL/private Blob/ledger failure detection without another monitoring service.
3. **Explicit controlled promotion approval.** Confirm apex/www routing and the
   maintenance/rollback window in one concrete promotion request. Check only
   material content changes since capture; reconcile any new local content
   deliberately, preserving production admin credential/login metadata, the
   legitimate privacy-audit addition and ledger. Do not reimport/overwrite SQL.
   Verify domain ownership, TLS/redirect configuration and current DNS for the
   proposed cutover. Only after explicit owner approval change necessary main
   ingress/DNS; preserve independent SCM owner-IP restrictions. Keep noindex and
   all collection/admin gates. Perform one external HTTPS/read-only smoke check
   and confirm native health/alert coverage. A separate external uptime service
   is useful follow-up, not a prerequisite for this initial launch.

No further owner decision is needed for completed recovery, notification,
retention or lock arrangements. The next essential request is the single
concrete promotion authorization after runtime and final release evidence are
ready; no DNS/public-ingress approval is assumed now.

**Deferred until the feature is enabled:** production editor upload/cleanup
qualification, final administrator re-enablement acceptance and the historical
ten-readers-plus-one-editor/30-minute workload scenario. They are not required
for public reading with administration closed. Reuse anonymous/forged-header/
token/cookie-only denials and owner/MFA evidence; the unavailable second-human/
foreign-tenant interactive test remains explicitly unperformed, not passed.
Do not create accounts or weaken gates to complete it.

Collection-specific prerequisites remain: sender/DNS/mail delivery, corporate
receipt/retry/rights and external deletion operations, all six privacy
attestations, nonempty ledger replay/receipt reconciliation and bounded personal
data/version/export/mailbox retention. Meetings, Calendar and invitations need
separate approval and qualification. Active collection-maintenance failure and
freshness monitoring belongs to that future enablement.

**Accepted baseline, not unresolved launch work:** actual PITR within 24-hour
RPO/RTO, authoritative ledger recovery, owner-only custody/account recovery,
verified notification receipt, independent SCM 403, scoped CanNotDelete locks,
seven-day SQL PITR, Blob versioning/seven-day soft delete, provider-managed backup
monitoring with disclosed absence of independent backup-age polling, owner
incident response and **30 December 2026** recovery/retention review. No daily
manual review is accepted. Retain encrypted recovery evidence until review,
not automatic deletion. Do not enable request-log exports, analytics or new
collection. Physical Blob-version/log-expiry limitations remain recorded above,
without falsely setting privacy attestations. A platform-wide retention project
is deferred; any concrete incident or new processing needs its own response.

**Optional:** GRS/larger tiers without measured need, deputy accounts, slots/new
Storage, broad locks, external uptime services, analytics, SEO/indexing and
speculative lifecycle policies. The Azure standalone ZIP contains no Debian OS;
the patched Docker image's package scan does not establish Azure-managed OS
patch status. Azure-managed OS/Node patch delivery remains a provider assumption.

No successful historical tests/audits were repeated. The preparation task left
these changes uncommitted. The owner subsequently authorized review, commit and
push of the seven files to `reconcile/azure-sql-blob`, followed by verification-only
CI. This authorization permits no Azure change, deployment, application restart,
DNS/ingress change or interruption of the observer. Previous details
remain in Git checkpoint `01fc8b77beb3529dfe9f91ecc53214583ea8c7dc`.
Public promotion remains **NO-GO** until the three concrete gates above pass;
disabled-feature and optional checklists do not add blanket gates to this scope.

#### Runtime acceptance retrieval - 4 December 2026

Resume checkpoint is committed/pushed `deb4c35`; its verification-only GitHub
CI passed. No completed local qualification, recovery or infrastructure audit
was repeated in this retrieval task.

**Natural renewal observation interrupted, not passed or failed.** Authenticated
SCM retrieval returned the same `waiting-for-natural-expiry` report, without a
terminal result. Current instance inspection found no observer PID 1957 in that
execution context. The sole current ARM instance is
`9b805bec49cd6e108f8318510d3911b0c2515c3babab3c5c5f0255584fb6168e`, different
from the previously recorded observer instance. Existing platform logs record
the replacement running at **09:22:50 UTC / 13:22:50 Tbilisi**, and the old
container terminating at **09:23:18 UTC / 13:23:18 Tbilisi**, before the token's
**11:41:55 UTC / 15:41:55 Tbilisi** expiry and scheduled post-expiry check.
Thus there is no completed natural-renewal result to accept. The cause/actor of
the instance replacement is not established; do not attribute it to the owner's
computer shutdown or claim a SQL/token-renewal failure. Do not restart the
observation or repeat successful authentication/pool checks. Retain the four
remote evidence files for now. No still-running original observer needs to be
protected from a subsequent approved release/Health Check restart.

**Managed runtime retained; security acceptance remains conditional.** The site
is Running, configured `NODE|24-lts` with Always On. The replacement's existing
startup log explicitly reports `NODE-24.22.3`. SCM's own `node` is 24.7.0 and
must not be mistaken for the main application runtime. Reuse the established
production dependency-engine/API compatibility and live checks; no dependency
upgrade or bundled runtime is needed. Official sources checked today:

- [24.22.3 release notes](https://nodejs.org/en/blog/release/v24.22.3) identify it
  as a security release. The [current release index](https://nodejs.org/dist/index.json)
  still lists 24.23.0 as the latest Node 24 release, marked non-security.
- [24.23.0 release notes](https://nodejs.org/en/blog/release/v24.23.0) do not supply
  the still-future December fixes; switching to it would not close that question.
- The [official December advisory](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases)
  still announces HIGH-severity Node 24 fixes on or shortly after **9 December**,
  without disclosing issue details/application applicability. The previous
  conditional approval cannot become an unconditional no-relevant-vulnerability
  assertion on this evidence.
- [Microsoft's patching guidance](https://learn.microsoft.com/en-us/azure/app-service/overview-patch-os-runtime)
  describes managed runtime servicing, but does not prove this instance has a
  future fix. Verify the actual main runtime after the relevant managed patch
  becomes available; a patched Docker build image is not that evidence.

**Next step:** final production-origin release preparation/affected qualification
and Health Check activation can proceed in an explicitly approved deployment
window **under existing restricted ingress**; the interrupted observation adds
no new 24-hour waiting gate. It remains recorded as incomplete, not silently
waived or passed. Public promotion still requires explicit ingress/DNS approval
and either disclosed-security/actual-managed-patch acceptance or explicit owner
acceptance of the temporary undisclosed security risk. Do not bundle Node,
introduce infrastructure, lower the declared minimum, or repeat completed tests
to bypass that decision. No release, restart, setting or data change was made.

Protected result and filtered evidence:
`%LOCALAPPDATA%/learnTM/prelaunch/runtime-acceptance-20261204/runtime-acceptance-report.json`.
This documentation update is left uncommitted; no further commit/push was
authorized by the retrieval request.

#### Final restricted release authorized - 4 December 2026

The owner now authorizes review/commit/push to `reconcile/azure-sql-blob`, final
production-origin artifact qualification and deployment under unchanged restricted
ingress, and native Health Check activation. Accept the completed managed Node 24
compatibility evidence and close the interrupted natural-renewal observation as
**incomplete/accepted without repetition**, not as a renewal pass. Retain its
downloaded evidence, then remove only its four owned remote files. No further
24-hour observation or repeat authentication/recovery suite is required.

Use the existing production canonical origin **`https://www.learntm.ge`** at build
and runtime. Keep managed `NODE|24-lts`, noindex, false administrator/privacy
verification gates, deferred collection/mail, existing networking/identity/TLS and
independent SCM restrictions. This authorizes necessary release/health restarts,
not public ingress, DNS, custom-domain activation or deferred features. Prepare
exact domain/TLS/DNS promotion commands for separate approval. The December Node
security decision remains open; functional compatibility acceptance is not a
claim that undisclosed vulnerabilities are irrelevant. Append actual affected
qualification, deployment and Health Check results below when complete.

#### Final production-origin restricted release - qualified and deployed 4 December 2026

This is the current checkpoint. It supersedes earlier pending release/monitoring
items. Public ingress, DNS and indexing remain unchanged; this is not public
promotion. The interrupted natural token-renewal observation is **closed as
accepted incomplete**, with no replacement observation. Its evidence was retained
and its four owned remote files removed. Existing Managed Identity/pool and
runtime compatibility evidence is accepted and was not rerun.

**Release provenance.** Reviewed/pushed documentation checkpoint **`f23fd67`**;
[verification-only CI passed](https://github.com/avtokakhiani/transcendental-meditation/actions/runs/47343227023).
Application source is unchanged from the seven-file `deb4c35` implementation.
One fresh allowlisted Linux build used the qualified patched OS base, Node
**24.23.0**, unchanged locked dependencies and production origin
**`https://www.learntm.ge`**. Build, native Sharp processing, Prisma compiler/
adapter loading and private-file/content/archive gates passed.

| Retained artifact | Value |
| --- | --- |
| Azure standalone ZIP | `final-release-20261204/web-release.zip` |
| ZIP bytes / expected files | **173,290,775 / 13,670** |
| ZIP SHA-256 | `41e37fdfed09a15e8d7cfc9845b6b3008cad5c37f26cec31d876e96ed8b4b27c` |
| External manifest SHA-256 | `74729d9f66a1d511f58619dc5b2eb6177e16abcbd32d33cf55497041ab8cc146` |
| Final OneDeploy ID | `37009169-dca0-4a12-8655-9ecfd5bcbc95` |
| Prior rollback ZIP SHA-256, preserved | `0fac4e10028f0eeafb014d92cddeeb82ad1b42b80c0c639a6a6ae5c7cab2f465` |

All artifact/evidence paths in this checkpoint are under owner/SYSTEM-only
`%LOCALAPPDATA%/learnTM/prelaunch/`. No ZIP, credential, SQL/media snapshot or
temporary fixture was added to Git. The standalone ZIP contains **no Debian OS**.
The Docker image used to build/export it is not an Azure custom runtime image;
its package-security evidence does not establish Azure-managed OS patch status.

**Delivery incidents resolved without application/dependency changes.** An initial
ZIP upload was interrupted by an SCM recycle, leaving an unexpired Kudu lease.
App/SCM restarts alone did not release that directory lease. Its archived metadata
identified this task's operation; its original process was gone and the PID had
been reused by a newer SCM host. Guarded cleanup removed only the verified lease
file and now-empty deployment-lock directory, never persistent application data.
The subsequent OneDeploy completed successfully.

The exact-byte gate then found that incremental rsync, including `--clean true`,
retained **128** old `.next` files with matching lengths/fixed timestamps. A
manifest-verified **checksum sync** from that deployment's staging corrected only
those release files. Full verification accounted for **all 13,670 file hashes**,
including **2,794 root dependencies** inside OneDeploy's optimized
`node_modules.tar.zst`; no unresolved mismatch remains. Health Check activation
then restarted the app to load the corrected build. This delivery requirement
is recorded in [the promotion/runbook](prelaunch-production-promotion.md).

**Affected verification passed.** Root, blog, books, corporate page and new health
endpoint returned 200 with noindex. Corporate canonical URL uses the production
origin; its unavailable notice is visible at **1440 px and 390 px**, with no form,
horizontal overflow or client errors. Anonymous administrator access remains a
307 denial; corporate submission remains 503. A single additional post-Health-
Check-restart corporate-page smoke passed, reusing the completed browser checks.
No publishing, SQL data/schema comparison, migration, recovery, mail or unrelated
historical test suite was repeated; no synthetic production record was created.

**Native monitoring active and verified.** Saved Health Check path is
**`/api/health`**. Its internal probes validate SQL connectivity, private media
container access and authoritative ledger identity/integrity/checkpoint. Actual
native samples at **14:38 and 14:43 UTC** reported healthy value **100**, after
the final main-container startup. Metric API queries use supported five-minute
granularity. `learntm-dependency-health` is enabled, minimum **<100 over five
minutes**, evaluated each minute, routed to the existing verified
`learntm-ops-owner` group. Prior successful notification delivery is reused.
This adds one necessary alert rule, no compute/identity/workspace. Defaults retain
ten failed pings before unhealthy status and single-instance replacement behavior;
there is no failover replica or independent internet/DNS uptime monitor.

**Security boundaries preserved.** Saved web settings differ only in
`healthCheckPath`; app settings differ only in `SITE_URL`. All other settings,
main/independent-SCM IP restrictions, Easy Auth/token-store configuration,
identity, TLS and networking compare unchanged. Both application Key Vault
references are Resolved. Administrator verification and all six privacy gates
remain false; meetings/mail/collection and indexing stay disabled. Local `.env`
and all seven historical migration hashes match retained evidence; existing
SQL/media/privacy state, source data, encrypted recovery and rollback artifacts
were preserved. No SQL migration, user/grant or secret operation was performed.

**Actual main runtime remains managed Node 24.22.3**, confirmed by the final
platform startup log at **14:37:48 UTC / 18:37:48 Tbilisi**, not SCM's Node version.
Functional compatibility is accepted. The undisclosed HIGH-severity fixes
announced for **9 December** still prevent unconditional public security
acceptance; retain managed Node 24 LTS and local/build 24.23.0. Do not bundle Node,
introduce custom containers or upgrade dependencies to bypass this decision.

**Only remaining public-promotion requirements:** resolve that Node security
decision (disclosed fixes/actual managed patch acceptance, or explicit temporary
risk acceptance), then obtain explicit owner approval and execute the exact
[domain/TLS/DNS/main-ingress steps](prelaunch-production-promotion.md). Those steps
are prepared, not applied. Keep noindex and disabled-feature/admin gates during
that promotion. No mailbox, collection/email, editor benchmark, optional service
tier, backup-monitor identity or additional infrastructure project is a new
public-reading blocker.

Detailed results and incident/repair evidence are retained in
`%LOCALAPPDATA%/learnTM/prelaunch/final-release-20261204/`; the consolidated
`qualification-report.json` references the reused evidence and exact artifacts.
Three owned remote manifest/diagnostic files were archived locally and removed
after verification; the incomplete unused CI-artifact download was removed.
The temporary Docker export container is gone. Platform-managed deployment
staging, persistent databases/containers/volumes and existing recovery artifacts
were not deleted. Final DNS reads still show the original Vercel A/CNAME targets.
`git diff --check` passed before committing the final documentation.

#### Public promotion approved - 4 December 2026

The owner explicitly accepts the temporary unresolved risk of the announced
9 December Node security release and authorizes public domain/TLS/DNS/ingress,
indexing and the previously qualified owner-only administrator access. Retain
Azure managed Node 24 LTS and the completed compatibility/renewal disposition.
This supersedes the earlier requirement to keep administration and indexing
disabled during domain promotion; it does not enable collection or mail.

Mandatory follow-up: review the official December security disclosures when
published on or after 9 December, assess application relevance, and verify the
actual **main-container** runtime patch, rather than SCM or the configured stack
label. Record the response to any applicable issue and Azure servicing delay.
This is a dated follow-up, not a claim that a background review is scheduled.

Promotion is in progress. The existing Entra registration now also contains the
exact apex/www `/.auth/login/aad/callback` URIs; the original Azure-host callback
is preserved. Administrator verification remains false pending final-domain
acceptance. Existing DNS provider access is not available to the agent; the owner
was asked to add the two documented ownership TXT records before binding domains.
No DNS traffic or main ingress change has yet been made.

Indexing requires a small release correction: separate `PUBLIC_INDEXING_ENABLED`
from privacy collection approval, permit indexing only on the two public domains,
and retain noindex on administration/APIs and the Azure default hostname. Add
host-aware robots/sitemap routes listing public landing pages only. All six
privacy flags, deferred registration/email and existing security boundaries stay
unchanged. Protected promotion evidence is retained under
`%LOCALAPPDATA%/learnTM/prelaunch/public-promotion-20261204/`.

**Progress:** authoritative ownership TXT records were verified and apex/www
bindings saved. The owner changed apex A to `20.43.43.44` and www CNAME to the
existing Azure hostname with TTL 300, preserving mail and other records; both
traffic answers were independently verified at `ns1.ge`. Managed TLS issuance is
pending; main/SCM ingress remain restricted and administrator verification false.

The indexing release passed targeted lint, Linux build/TypeScript, packaging,
known-private-value and archive checks, and isolated host-specific header/robots/
sitemap verification. Initial isolated failures were harness issues: production
startup correctly rejected missing private-state configuration, and Node fetch
ignored a synthetic Host override. The corrected routing-only harness uses raw
HTTP Host requests and build-phase startup isolation, without a database or
fixtures; it does not replace actual production startup/dependency verification.
No application workaround or privacy check was removed.

New ZIP: **173,317,159 bytes / 13,679 files**, SHA-256
`0a2cf257c2ce929059566f67f767bbb7904394d02d6f0b2cf14d732ca6c71f14`.
External manifest SHA-256:
`1ea024189bd9872ca3014b184da886dac36efff932b85bf343b561066499086e`.
OneDeploy **`73e83102-4ead-48f5-baf2-5c9906eb4554`** completed at
15:41:04 UTC. Manifest verification accounted for all 13,679 files, including
2,794 optimized root dependencies. The required checksum sync corrected 157
stale `.next` files; no mismatch remains. Loading the corrected release and
final-domain acceptance follow TLS setup. All six privacy flags remain false;
only the separate runtime indexing setting has been added so far. The previous
qualified ZIP and all existing data/recovery evidence are preserved.

#### Public promotion completed - 4 December 2026

**Current result: LIVE, with no unresolved public-launch blocker.** Main ingress
opened at **18:22:03 UTC / 22:22:03 Tbilisi** after final-domain acceptance.
Both `learntm.ge` and `www.learntm.ge` serve trusted HTTPS from the existing App
Service. The final-domain operator check passed root, blog, books, corporate
availability notice, canonical origin, HTTPS redirect, robots, 14 public landing
page sitemap entries, live dependency health and anonymous administrator denial.
Deferred corporate collection still returns **503**. No collection feature,
email workflow, dependency, SQL schema or migration was changed.

**TLS:** both already-requested managed certificates issued; none was duplicated.
Issuer is GeoTrust TLS RSA CA G1, expiry **4 June 2027 23:59:59 UTC**. Apex
thumbprint `AABCED353AC8E60849093D94B7FC5053692752C8`; www thumbprint
`F774C32997DC381FECD4BAB9B503F996E7973293`. The installed CLI's bind command
failed with `NoneType` before changing the bindings. The documented scoped
hostname-binding API attached the existing certificates with `SniEnabled`;
App Service SSL state and subsequent trusted live HTTPS verified both bindings.
An initial live wildcard-certificate result cleared after frontend propagation;
certificate validation was never bypassed and ingress stayed closed until pass.

**Public and administrative boundaries:** only main-site IP rules/default changed
to Allow. SCM remains **independent default Deny**, with its existing owner-IP
rules identical. All other web settings, Easy Auth policy, HTTPS, identity and
VNet compare unchanged. `PUBLIC_INDEXING_ENABLED=true` permits the two public
domains; administrator/API responses and the Azure default hostname retain
noindex. `AZURE_ADMIN_AUTH_VERIFIED=true` enables the previously qualified owner
boundary. The final-domain Entra redirect matches the tenant, application and
registered callback. The owner then confirmed successful final-domain login and
the existing administrator posts list. Prior MFA/cookie/session qualification is
reused; no credentials, codes, session cookies or raw OAuth state were recorded.

**Final external acceptance passed** at **18:24:28 UTC** from the existing Azure
SCM container's public outbound path, previously proven outside the owner's
main-site allowlist. Both domains and robots returned **200** with `index, follow`;
dependency health returned **200**, anonymous administrator access **307** with
noindex, and deferred collection **503**. No credentials or spoofed headers were
sent. The generic web-fetch tool again returned no HTTP result; that limitation
was not treated as a site failure or accepted as proof of reachability. The
explicit Azure outbound result and actual owner login establish the recorded
acceptance. No additional test account, compute or monitoring service was created.

The deployed ZIP, manifest and OneDeploy ID remain those in the preceding
checkpoint; no redeployment, DNS re-verification, broad qualification, migration
or security audit was repeated during completion. This five-file promotion
commit versions the exact three application source changes plus these two
documents. Its final Git/verification-only CI references and detailed evidence
are recorded in the protected `public-promotion-20261204` report. Vercel branch
deployment suppression and CI's absence of deployment/migration remain intact.

**Remaining maintenance:** review the announced Node fixes when disclosed on or
after **9 December**, verify the actual Azure main-container patch, and act on
applicable issues/servicing delay under the owner's temporary risk acceptance.
Retain the **30 December** recovery/retention review. Disabled collection features
require their own later approval and qualification; they are not launch blockers.

## Hero-image release acceptance — 4–5 December 2026

The approved hero-loading fix is deployed from application commit `9894033` on
`reconcile/azure-sql-blob`; verification-only CI **47407703283** passed. No
dependencies, Azure configuration, SQL schema/data, media/ledger contents or
security boundaries changed. Vercel branch suppression remains intact.

The qualified standalone ZIP is **189,832,394 bytes / 13,768 files**, SHA-256
`098f83fe2791b42e3ba26776f05f72629c631dd6ab37ed98c33bfafab00d1830`.
OneDeploy **bbd6efef-6d1a-4358-8e94-6edeaf93fa02** succeeded. Full deployed-file
verification corrected 72 stale Next files through the established checksum-sync
procedure before restart. Replacement-container readiness was confirmed after
Azure's overlapping warm-up, then actual production hero navigation was measured.

First-use mobile Stress/Health/Peace readiness improved **10.78 → 0.64 s**,
**3.02 → 0.73 s**, and **3.03 → 0.39 s**. Home payload fell 32.2%, and the desktop
health fallback fell from 4.14 MB to the intended 0.36 MB WebP. Cached returns
reuse images without another request. Some already-warm desktop samples were
slower; timings include variable, unchanged route/RSC work. All measured heroes
use High priority and immutable caching, with preserved geometry and responsive
selection. No further optimization is included or required by this release.

See [hero-image-loading.md](hero-image-loading.md) for the complete before/after
table, limitations, artifact/manifest hashes and deployment transition details.
Protected evidence is in `%LOCALAPPDATA%/learnTM/prelaunch/hero-loading-20261204`,
including its `release` subdirectory. Previous production rollback ZIP and all
recovery evidence remain retained. Existing December security and recovery review
dates and deferred-feature gates remain unchanged.

## Administrator direct-login correction — 5 December 2026

Read-only investigation confirmed that the active `admin` account's production
bcrypt hash matches the enabled, unchanged operator-vault password. No password
or hash value was recorded. All 28 App Service settings and the saved web/Easy
Auth configurations are unchanged from before the hero deployment; that release
changed no authentication source. Protected comparison evidence is retained in
`%LOCALAPPDATA%/learnTM/prelaunch/admin-login-20261205`.

The owner opened the application login directly. An anonymous production GET
returned HTTP 200 with the password form, although the password action rejects
requests without a validated Entra principal **before** checking the password
and reports the same generic invalid-credentials error. The configured Microsoft
session expires after eight hours, independently of the seven-day application
session. The failed request's cookies/headers were not captured, so its precise
session state cannot be reconstructed; the direct-entry defect is reproduced
without submitting credentials or changing production data.

The local correction starts Microsoft sign-in before rendering the production
password form when the verified administrator gate is enabled and no platform
principal exists. Malformed/unapproved identities and disabled or incomplete
gate configuration remain denied. Local development retains direct login.
Password verification, throttling, session lifetime, TLS, identity allowlists and
production data are unchanged. Targeted server-component tests cover direct
entry, expired-session return, identity denial, disabled gate, approved owner,
existing application session and local development. The correction was deployed
with the coordinated session update below; production recovery artifacts remain
retained.

Verification passed: all four targeted server-component tests, TypeScript,
targeted ESLint and `git diff --check`. A real headless Edge visit to the running
host development server returned HTTP 200 and displayed both login fields without
Microsoft redirection; no login was submitted. The bundled Playwright browser
was unavailable, so installed Edge was used without installing anything. The
host development server and existing SQL/Azurite services remain running.

### Coordinated session update — approved 5 December

The owner approved releasing the redirect correction together with a modest,
fixed session extension. New application sessions last **14 days** instead of
seven, with the same signed expiry, HttpOnly, Secure, SameSite=Lax and Path=/
attributes. Reads do not slide or extend expiry. The corresponding approved
App Service change is limited to `login.cookieExpiration`, retaining `FixedTime`
and changing `08:00:00` to `14.00:00:00`. All other authentication properties,
owner restrictions, MFA/security defaults, token-store state and secrets remain
unchanged. Existing sessions are not retroactively extended.

Application cookies persist across ordinary browser restarts. Easy Auth does
not expose a separate persistent-browser-cookie switch in its V2 configuration;
closing a browser or clearing cookies can still initiate a Microsoft redirect.
Existing Microsoft SSO may complete that redirect without credential entry;
Microsoft retains control of MFA/reauthentication requirements. This release
does not force persistent Microsoft login, weaken tenant policies, add an
offline token store, or promise fourteen days without Microsoft interaction.
Application password entry is required on its fixed fourteen-day expiry, explicit
application logout or cookie loss; Microsoft session renewal alone retains a
still-valid application session. The existing application logout deletes
`tm_session`; Microsoft sign-out remains a separate platform operation.

Six focused tests pass, covering entry routing plus exact session expiry,
persistent-cookie attributes, unchanged platform gating and application logout.
TypeScript and targeted lint pass. The verification-only workflow now includes
these isolated tests; deployment/migration remain absent and Vercel suppression
is unchanged. The production release and owner-browser acceptance passed as
described below.

Vendor references: [App Service V2 cookie expiration](https://learn.microsoft.com/en-us/azure/templates/microsoft.web/sites/config-authsettingsv2),
[Microsoft browser-session cookies](https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-web-browser-cookies),
and [App Service sign-in/sign-out](https://learn.microsoft.com/en-us/azure/app-service/configure-authentication-customize-sign-in-out).

### Deployment verification — 5 December 2026

Application commits `273d991` and `3c3cf3f` are pushed to
`reconcile/azure-sql-blob`. Verification-only CI [47506468755](https://github.com/avtokakhiani/transcendental-meditation/actions/runs/47506468755)
passed for the exact released source `3c3cf3fa709fb9f4ae57982edf3b17566a3cd83f`.
The fresh build required a narrow `Route` annotation for Azure's fixed `/.auth`
endpoint, which is outside Next's generated application-route list. No route
validation or lint rules were disabled.

The fresh Linux standalone ZIP is **189,831,146 bytes / 13,768 files**, SHA-256
`ecc06a0b8e9c8dd004426a12d8644a5760d2b1cb74c2164d96ca7fc40e93b346`;
manifest SHA-256
`3b03d8fae3876ca9eddcbbacd05276be65aee5251f937c61e95a691d3ee66748`.
ZIP integrity, allowlisted contents and known-private-value checks passed.
The packaged administrator entry, retry, approved-owner form and negative gate
checks passed in a disposable network-isolated container without database access.
Existing successful qualifications were reused; no dependency upgrades, schema
changes or migrations were performed.

OneDeploy `98fa6090-39bb-47a9-8fcd-e1e46b48caeb` completed successfully at
**10:17:00 UTC**. The existing checksum synchronization corrected **118** stale
Next files, then verified all **13,768** files, including **2,794** optimized root
dependency entries. Only qualified `.next` files were synchronized. The approved
Easy Auth lifetime was saved and read back as `14.00:00:00`; all other auth
properties and all 28 application settings match their snapshots. The web
configuration's mirrored auth lifetime was accounted for explicitly; networking,
SCM restrictions, identity, TLS, managed Node 24 LTS and Health Check are unchanged.

After the controlled restart, Azure recorded the site started at **10:23:43 UTC**.
Three consecutive requests confirmed the new login redirect, and at **10:24:43
UTC** live `/admin` entry reached Microsoft sign-in, the expired-session return
restarted that flow, and dependency health returned **200**. Automated production
checks submitted no credentials or writes. Owner-browser acceptance **passed**:
login displayed the posts list; application logout returned to the password
form; signing back in succeeded; `tm_session` expires on **19 December** and has
HttpOnly, Secure, SameSite=Lax and Path=/; closing and reopening the browser
restored `/admin` directly to the posts list without Microsoft authentication or
the application password. This verifies the observed owner's browser behavior,
not a guarantee for every browser or future Microsoft policy decision. No
fourteen-day natural-expiry observation is claimed.

Protected evidence and the qualified artifact are retained in
`%LOCALAPPDATA%/learnTM/prelaunch/admin-session-release-20261205`. The previous
hero release ZIP (SHA-256
`098f83fe2791b42e3ba26776f05f72629c631dd6ab37ed98c33bfafab00d1830`)
and the pre-change eight-hour auth snapshot remain available for controlled
rollback. Rollback needs no password reset or data restore. Export/test containers
were removed, and the completed upload's stalled CLI client was stopped only
after authoritative deployment and full file verification. Persistent services,
local data, media/privacy state and recovery artifacts were preserved.

### Meeting registration / Workspace implementation — 5 December 2026

The owner approved local implementation of the existing meeting flows with
**avtokakhiani@tmgeorgia.ge** as sender/organizer. This supersedes deferral of
implementation, **not** the disabled public-registration decision. No deployment,
public registration enablement, Azure setting/resource/secret change, production
SQL migration, dependency upgrade, commit or push was performed.

Implemented: offline owner-bound OAuth with encrypted local refresh-token custody;
automatic token refresh; one deterministic organizer event/shared Meet conference
per online meeting; separate in-person Calendar/address/Maps behavior; explicit
meeting end times and Asia/Tbilisi scheduling; transactional unique SQL
confirmation/reminder jobs; bounded certain-failure retries and quarantine of
ambiguous sends; 24-hour reminders with late-registration/stale-reminder
suppression; editable four-template and website-message approval gates; private
queue reconciliation; privacy restriction/erasure/recovery integration; narrowly
allowlisted Linux WebJob packaging. Existing unrelated collection gates remain.

The new additive migration `20261205000000_meeting_workspace` was first qualified
on an isolated captured SQL copy, then applied **locally only**. Prisma schema
diff is empty. Original 52 rows (including seven historical migration records)
and the seven historical migration files are unchanged; the new migration adds
one history record. Original meetings/registrations and new jobs remain empty.
The protected fresh encrypted native SQL backup is restore/decrypt verified,
SHA-256 `ce635b2c5e03fac19780f54bbda6ac27687b89027f958417efc8b275a62f6eda`.
Temporary SQL databases/plaintext backup staging were removed; media/privacy
state and persistent SQL/Azurite services/volumes were preserved.

Affected local SQL delivery/concurrency/retry/reminder and privacy recovery tests,
offline OAuth/refresh security tests, in-person Calendar/cancellation, disabled
registration, WebJob loopback launcher, isolated Azurite receipts, packaging
security, TypeScript/targeted lint and actual local browser checks passed.
Automated Google calls were mocked; no real meeting/event/email was created.
The host development site is available at `http://localhost:31997` with HMR;
`/admin/workspace` exposes the local operator consent flow. Public registration
still returns 403 before reading data and the disabled worker returns 404.

The owner confirmed Gmail API enabled and only Gmail-send scope added in existing
project `learntm-calendar-test-515611`, retaining the existing client/callback.
The owner completed consent as the exact organizer with no Google policy error.
At **17:21 Asia/Tbilisi on 5 December**, a fresh local client loaded the encrypted
grant, refreshed access, verified the account/scopes and completed a read-only
Calendar request (response restricted to its resource kind). No email or event
was created. Evidence: `google-offline-live.json` in the protected directory.
This verifies local consent/refresh, not production publishing eligibility or
actual Gmail sending; those remain separately gated.
The subsequent consolidated request supplied and approved Georgian wording for
all meeting/corporate emails and website success states. That wording is now
implemented; visual presentation and controlled live testing still await approval.
Worker and both delivery flags remain false, and both public forms remain disabled.

Linux Node scheduled WebJobs are documented as supported; readback confirms
managed Node 24 and Always On. The required Kudu-agent setting is absent, and
SCM enumeration from the current source returned 403. **Live scheduled execution
is not verified.** Preserve existing ingress; do not rely on the proposed job
until later approved configuration and execution qualification.

Exact remaining work for this feature (not blockers to the already public site):

1. Local consent and fresh-client read-only refresh **passed**. Before production,
   confirm eligible Google audience/publishing status;
   External/Testing grants are not durable production authorization.
2. Wording is approved and implemented. Obtain owner approval of the local visual
   previews and controlled live test. Keep email delivery/public collection disabled.
3. After separate deployment approval, operator-provision Google runtime secret
   references in existing `kv-learntm-prod`; preserve `kv-learntm-ops` isolation.
   Apply the additive production migration and only the documented new-object
   runtime DML grant. No schema-wide or administrative grants.
4. Qualify the scheduled job/loopback path, appropriate queue failure monitoring,
   controlled real confirmation/reminder delivery, and feature-specific processor/
   mailbox retention/deletion readiness. Reuse prior completed evidence.
5. Only after the preceding gates and explicit approval, release/enable public
   registration. Preserve all deferred unrelated collection features.

Implementation details, proposed settings/SQL, targeted evidence and rollback:
[meeting-workspace-integration.md](meeting-workspace-integration.md). Protected
evidence and encrypted backups:
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-workspace-20261205/`.

### Consolidated meeting/corporate completion — 5 December 2026

The owner's final Georgian templates and website messages are implemented with
responsive HTML/plain-text email layouts. The final owner refinements remove the
logo, display the configured meeting duration, and add 20px before online join buttons. All
automated senders/Calendar organization and corporate owner notifications use
`avtokakhiani@tmgeorgia.ge`; the general website contact remains `info@learntm.ge`.
Corporate confirmations/owner notices share the SQL delivery queue with
independent receipts, rolling ten-minute deduplication across bucket boundaries,
safe retries/quarantine and privacy erasure/
replay. Meetings retain one event/shared Meet, default editable 60-minute duration,
Tbilisi/UTC handling and a midnight-safe 24-hour reminder cutoff. New admin pages
are Georgian; inquiry management reuses existing privacy controls. Google scopes
and the completed consent/refresh evidence are unchanged and were not repeated.

New migration `20261205010000_corporate_workspace` qualified on a recovered copy
and locally: empty schema diff, original 53 pre-existing records/eight prior local
history entries unchanged, now nine local migrations. Original seven migration
files and production SQL are untouched. Fresh protected backup SHA-256:
`2aa95e793b58a2daed43c7a267fbfa5161e7b71a5621f105d85090857068828d`.
Temporary SQL databases/plaintext staging were removed; no fixture was inserted
into the original database. Affected unit/SQL/privacy/browser and preview-release
exclusion checks passed. Evidence:
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-corporate-20261205/`.

**Owner review:** `http://localhost:31997/admin/integration-review` contains all
six email previews, both registration success states, empty panel and corporate
form/success; it links the Georgian meeting, Workspace and inquiry admin pages.
This is a temporary local/admin-only route, explicitly blocked from release
preparation. Remove its directory after review before release/CI preparation.

**Current stop:** both public collection gates, worker and both delivery flags
remain disabled. No live email/event, Azure change, deployment, commit or push.
Next: owner approval of visual previews and controlled live test. Before eventual
production: eligible durable Google consent; reviewed existing-vault references,
migrations/new-object grant; actual scheduled WebJob/loopback proof and feature
privacy/mailbox/failure-monitoring readiness. No new project/client/resource is
approved or necessary for local review. See the integration report for exact
settings, evidence and rollback; previous successful qualifications are reused.

### Controlled live meeting/corporate acceptance — 5 December 2026

Owner approved the final email previews and restricted real integration testing.
Between 22:20 and 22:21 Tbilisi, all six Gmail sends were accepted and durably marked
`sent` with one attempt each, using only `avtokakhiani@tmgeorgia.ge` as sender,
organizer and recipient. Two temporary synthetic organizer events are present on
6 December: online 22:55–23:55 with one shared Meet link, in-person 23:05–00:05
(next day), Asia/Tbilisi. Repeated service calls retained IDs and sent no duplicates.
The actual reminder delivery function ran with its existing controlled test clock
at each unmodified 24-hour due time; no scheduling rule or system clock changed.

Approved templates and pre-existing records in affected local tables are unchanged.
Existing unit/SQL/privacy/responsive/OAuth qualification was reused, not rerun.
All public forms and automatic delivery remain disabled; no production changes.
Evidence: `meeting-corporate-20261205/controlled-live-manifest.json` and
`controlled-live.log` under the protected prelaunch directory. See the integration
report for scope, exact times and simulated timestamp explanation.

**Next:** owner confirms receipt/native Gmail appearance, links and Calendar event
contents; then cancel the two recorded events and erase only the synthetic records
through existing supported mechanisms. Fixtures are retained pending that response.
Provider acceptance is verified; inbox/native-client acceptance and cleanup remain
pending. Production prerequisites from the preceding section remain unchanged.

**Gmail owner review refinements (5 December):** added the requested email-compatible
20px gaps for in-person Maps links and administrator additional information;
omitted the displayed year in four meeting emails; separated all five recipient
signatures with 12px spacing and a plain-text blank line. Owner confirms Calendar
times are correct after setting its display timezone to Tbilisi; no scheduling
defect or change. Updated local previews retained. No further live sends/events,
activation or production changes; existing fixture cleanup awaits acceptance.

### Production-readiness preparation after owner acceptance — 5 December 2026

All final templates/visual refinements and local live results are owner-approved;
year-free dates are final. Completed cleanup of only the live run's two Google
events, two synthetic local meetings, two registrations, one inquiry and six
queue rows. Original affected-table fingerprints and existing ledger hashes are
unchanged; erasure audit/receipts and qualification evidence retained. Test email
messages were not deleted. Removed/privately archived the temporary integration
preview; permanent admin pages and approved templates are unchanged.

**New concrete prerequisite:** cleanup exposed the historical meeting status CHECK
constraint excluding `cancelled`, which the application cancellation branch uses.
The first attempt changed nothing; exact owner/marker/ETag-checked Calendar deletes
and fixture-only erasure completed safely. Prepare/qualify a new additive constraint
correction before feature activation; do not rewrite historical migrations or alter
production now. Cleanup records: `controlled-live-cleanup.json` and
`controlled-live-cleanup-complete.json/.log`, protected meeting-corporate evidence.

**Next essential owner action:** in existing project learntm-calendar-test-515611,
report Organization (IAM & Admin → Settings) and User type / Publishing status
(Google Auth Platform → Audience). The narrow existing grant cannot read these
Cloud-management settings. Existing project/client can be reused: Internal if
owned by the organizer's Workspace organization; otherwise External → In production,
using the limited, sole-organizer OAuth audience. No new project/client required
on present evidence. Exact conditional console steps, official sources and proposed
existing-vault Key Vault references are in the integration report's final section.

After selecting durable audience/status, obtain fresh owner-only offline consent
through the existing protected local flow; do not promote the Testing-issued grant
by assumption. Renewal and production secret provisioning have not occurred.
Preserve the minimal scopes and sole sender/organizer avtokakhiani@tmgeorgia.ge.
Production, both public gates and all worker/delivery flags remain unchanged and
disabled. Reviewed SQL migrations/grants, WebJob proof, privacy/monitoring readiness
and explicit deployment/activation approval remain pending; no deployment or commit.

**OAuth owner follow-up:** confirmed No organization, External/Testing, organizer
only (1/100); Internal disabled. Existing Publish app is blocked on Branding.
Next: complete/save existing Branding fields and public website/policy/terms URLs,
resolve any specific domain/field validation, then publish the same External app
to In production. Exact values and official sources are in the integration report.
No new project/client, scopes or Workspace-wide trust changes are needed. Fresh
offline consent remains a subsequent owner provisioning step; no configuration
change or reauthorization has yet occurred.

### Production OAuth publication and final change preparation — 5 December 2026

Owner confirms the existing External OAuth app is now In production, authorized
domain learntm.ge, with a verification-required banner. No project, client or scopes
were added. Organizer-only consent follows Google's limited-audience exception;
the banner does not by itself establish an authorization block. Sole organizer/
sender remains avtokakhiani@tmgeorgia.ge; approved scopes unchanged.

Fresh offline consent requested through the existing protected local flow. The
previous Testing grant was moved intact to an encrypted owner-private backup
outside the repository, exposing the existing authorization form without changing
its UI or security checks. Current state: awaiting owner completion; do not claim
new grant custody or production provisioning until the callback succeeds.

Removed the now-unused derived email PNG and obsolete attachment branch. Approved
template file hash unchanged. Final change-set review currently covers 71 files:
no new private values/credential patterns, recovery/generated/live fixture files,
preview route or unrelated dependencies; seven historical migrations unchanged.
Existing example local database placeholder is unchanged from HEAD; synthetic
credential-rejection strings in existing security tests are not real credentials.
CI remains verification-only; Vercel branch deployment suppression remains intact.
No application test suites, live email tests or Calendar qualification repeated.

Remaining production tasks, in execution order:
1. Finish this fresh offline consent and validate protected persisted grant/account/
   scopes. Preserve encrypted recovery custody; never commit/upload the grant.
2. Correct the discovered meeting cancellation status constraint with a reviewed,
   targeted additive migration and directly affected isolated qualification.
   Preserve all seven historical migrations and approved schema/data behavior.
3. On separate production approval, provision this existing client's secret and
   fresh refresh token in kv-learntm-prod and configure App Service references;
   retain operator migration credentials in kv-learntm-ops and all access boundaries.
4. Through the operator migration workflow apply the reviewed meeting/corporate
   additions and cancellation correction, then only necessary new-object runtime
   DML grants. No application identity migration/DDL permissions.
5. Confirm feature-specific Google processor/privacy disclosures and retention/
   erasure operation; qualify owner failure/heartbeat visibility using existing
   monitoring. Do not reopen unrelated infrastructure audits.
6. Build/release the reviewed changes and qualify the existing Linux WebJob:
   required Kudu-agent setting, existing Always On, authenticated loopback execution,
   scheduler timing and recovery. These remain unverified production prerequisites.
7. Controlled production acceptance with public gates closed, then explicit owner
   approval for independent meeting/corporate public activation and automatic delivery.

For today: keep Azure unchanged, both public source gates false, all worker/delivery
flags false. Prepare the reviewed changes for commit/push; do not deploy or enable
features. Production consent and commit preparation status will be finalized after
owner completion; earlier successful qualification/evidence is reused.

### Final local checkpoint — 5 December 2026, 23:25 Tbilisi

**Complete:** owner published the same External Google OAuth app to In production
and completed fresh offline consent for avtokakhiani@tmgeorgia.ge under the
limited-audience exception. The verification banner did not block authorization.
A fresh client loaded the newly encrypted persisted grant and successfully
refreshed access; token scopes and verified tmgeorgia.ge account match the approved
configuration. Only token refresh, token-info and userinfo calls were made.
No Gmail send or Calendar call occurred during this final verification.
The old Testing grant remains encrypted in owner-private recovery custody;
no credential/token/private authorization file is in the Git change set.

**Cleanup confirmed:** recorded Calendar deletion results are preserved; current
counts for all live-test IDs are zero (2 meetings, 2 registrations, 1 inquiry,
6 deliveries removed). Original affected-table fingerprints match the cleanup
checkpoint. The temporary preview directory and obsolete derived logo asset are
absent; preview sources/screenshots and minimal erasure receipts remain protected
outside the repository. Final messages/date-without-year/dynamic duration unchanged.

Authoritative final evidence, all outside Git:
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-corporate-20261205/`
`final-checkpoint-verification.json/.log`, `production-consent-state.json`,
`controlled-live-cleanup-complete.json`, `commit-preparation-review.json`.
Existing unit, SQL, privacy, responsive and live-email/Calendar qualification was
reused; no completed qualification suite was rerun. Final diff/credential/artifact
review and directly affected static checks accompany commit preparation.

**Exact remaining production work (no Azure/deployment/activation today):**
1. Implement a new additive migration correcting the meeting status CHECK to
   support the existing `cancelled` application branch; qualify only cancellation
   and directly affected paths on isolated SQL. Preserve historical migrations.
2. Provision the existing OAuth client secret and freshly authorized refresh token
   into existing kv-learntm-prod using protected owner provisioning, then configure
   App Service Key Vault references and matching client ID. Keep migration secrets
   operator-only in kv-learntm-ops; preserve all existing identity/network boundaries.
3. Apply the two reviewed meeting/corporate migrations plus the cancellation fix
   through the operator migration identity, with recovery checkpoint and empty
   unexpected schema diff; grant runtime DML only on new required objects.
4. Complete feature-specific Google processing/privacy disclosures, mailbox and
   erasure/retention arrangements, plus queue failure and scheduler-heartbeat owner
   notification using existing monitoring where practical. Reuse existing audits.
5. On separate release approval, build/qualify the affected standalone release,
   deploy under existing controls and prove the Linux scheduled WebJob/loopback
   execution, required Kudu-agent configuration and existing Always On behavior.
6. Complete controlled production acceptance while public gates stay closed;
   activate meeting/corporate forms and corresponding automatic delivery only with
   explicit approval. No repeated local live test is necessary for its own sake.

Current worker and both delivery flags remain false; both public source gates
remain false. CI is verification-only; Vercel deployment suppression remains intact.
No production resource/data/configuration change or migration was performed.
The authorization grant and evidence are persisted; no local observer, automatic
worker or unfinished integration operation requires the computer to remain on.

### Remaining production preparation — 6 December 2026

Resumed `87f0b7d` on `reconcile/azure-sql-blob`; previous OAuth authorization,
local qualification, live mail/Calendar acceptance and cleanup are reused.

- **Cancellation prerequisite prepared/qualified:** forward migration
  `20261206000000_meeting_cancellation` adds `cancelled` to the existing trusted
  status CHECK without changing rows/defaults/historical migration SQL. Focused
  disposable-SQL verification passed; no working or production migration applied.
- **Secret/settings preparation complete, not applied:** operator-only
  `apps/web/scripts/workspace-production.ts` verifies accepted encrypted-grant
  custody and prepares existing-vault references with every activation/privacy
  gate false. Read-only Azure evidence confirms Always On, independent SCM deny,
  `/api/health` and the existing enabled owner dependency-health alert. No Google
  call, secret provisioning, Azure setting change or access expansion.
- **Essential monitoring prepared/qualified:** separate additive singleton
  `20261206010000_meeting_worker_health` plus disabled-aware health probe detects
  stopped workers even with an empty queue and persistent/manual-attention work.
  Focused SQL checks, TypeScript and targeted lint passed; running host dev health
  returned 200. Existing transient retries and ambiguous-send quarantine remain.
  Runtime grants are prepared in `scripts/release/workspace-runtime-grants.sql`:
  queue object DML and heartbeat SELECT/INSERT/UPDATE only, using the existing
  database-owner operator after approved migrations. Runtime gets no DDL/history
  access, migration password or operator-vault access.
- **Owner operation clarified:** sole operator, no deputy; best-effort response
  aiming within 24 hours, not a guaranteed SLA. Privacy requests follow statutory
  deadlines. No daily manual infrastructure review. A formal external reviewer
  and a deputy are not established blanket legal/provider prerequisites.
- **CDPA incorporation resolved on confirmed direct-purchase facts:** owner
  confirms direct Google Business Starter, active since 10 April 2026, Flexible
  plan, seven licenses, TM Georgia (tmgeorgia.org), next bill 1 January 2027. The
  standard direct agreement incorporates CDPA through URL Terms and its processing
  clause. Google says separate opt-in is unnecessary where already incorporated.
  Not accepted remains displayed; no agreement/settings were changed. Owner also
  explicitly confirms existing professional account permission includes TM
  teaching/outreach, prospective-student communications, learnTM.ge transactional
  emails and meeting scheduling. Do not require a redundant signature, support
  inquiry, extra scoped-use approval or green dialog status. No blanket legal
  approval or processor attestation is implied. Exact clause references, owner
  evidence and scope distinction are in the integration report.

The existing production sequence continues: finish source/release preparation;
resolve the remaining narrow disclosure, transfer and mailbox-operation gaps;
obtain explicit production-change approval; provision existing-vault references,
apply reviewed additive migrations/narrow grants, deploy and prove actual Linux
WebJob/loopback/heartbeat behavior with public gates closed. Controlled production
acceptance and independent activation still require explicit approval. Do not
repeat completed audits, authorization or local real-mail/Calendar tests.

**Closed-gate release candidate prepared and retained:** isolated Linux Node 24 /
Next build, TypeScript, page generation, directory boundaries, runtime dependency
closure, network-disabled native checks and actual Azure ZIP checks passed.
The retained ZIP has **13,796 files**, SHA-256
`c649f1e5b8d00b26d97d4f9eebac5d9c9fa7c7c32002288327d15046473ec167`.
Host disk readback, manifest verification, known-local-credential scan and reviewed
source/context matching passed. No current grant/secret was sent to the builder;
the credential scan read local values only in the final operator process and
logged/stored no values. No completed OAuth, local mail/Calendar or application
qualification suite was repeated. The inert export container was removed; host
development and persistent SQL/Azurite data/media are preserved.

Protected evidence/candidate:
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-production-20261206/`
`web-release.zip`, `release.manifest.json`, `release-candidate.json`,
`azure-package-verification.json`, `reviewed-migrations.json`,
`google-processing-terms.json`, `workspace-preparation.json`, `linux-build.log`.
The candidate includes reviewed working-tree changes on `87f0b7d`; it is not
represented as a committed-only artifact. No commit/push/deployment was performed.
Actual Azure WebJob/loopback/heartbeat behavior remains unproved until approved
production execution; artifact checks do not close that prerequisite.

The last deployed qualified admin-session ZIP remains the code rollback artifact:
`admin-session-release-20261205/web-release.zip`, SHA-256
`ecc06a0b8e9c8dd004426a12d8644a5760d2b1cb74c2164d96ca7fc40e93b346`.
For any later approved deployment, capture its actual pre-change settings/recovery
point first. Code rollback leaves additive tables/columns/data intact and keeps
worker/delivery/public gates closed; never restore local qualification SQL over
production or remove new production receipts to roll back code. Follow the
existing deployment manifest/checksum invariant for either artifact.

No policy text, mailbox-retention setting, privacy attestation, production
data/resource/configuration, public gate or automatic delivery changed.

#### Proportionate privacy implementation — 6 December 2026

The owner authorized implementation of [the proportionate approach](meeting-workspace-integration.md#three-remaining-privacy-items--proportionate-approach-6-december-2026).
Local policy now contains only the three authorized Georgian additions; all
original policy paragraphs, contacts and periods are preserved exactly. Both forms
have the separate unchecked choice and existing telephone alternative. Public
source gates remain false, independently of worker/delivery/privacy flags.
Article 37(2)(d) permits qualifying informed written/electronic consent without
the permit required for 37(2)(b). The regulator treats consent as an exception
and prefers contractual safeguards; the narrow per-request route must
therefore provide genuine choice, specific risk disclosure, retained evidence
and effective withdrawal. A generic policy checkbox is insufficient. Do not
require a contractual-route permit as well merely because that route exists.
No permit or blanket consent approval is asserted. Settled agreement/account-use
findings remain settled.

Implemented public-schema and storage-service consent enforcement, server-issued
timestamp/version and optional withdrawal time on the existing records. Legacy
rows receive no consent backfill. Worker/manual-retry guards suppress missing or
withdrawn consent. Existing privacy controls now withdraw consent durably through
the independent ledger, preserve lawful holds and suppress replayed delivery;
actual erasure supersedes withdrawal. Sent-job RFC Message-IDs survive SQL erasure
and appear in protected manual-deletion tasks. Pending tasks use the existing
health/owner-alert route when the worker is enabled. Twelve-month periods,
manual deletion, independent recovery boundaries and the sole operator remain.
No new services, mailbox scopes,
outside reviewer, deputy, fixed 24-hour SLA or new approval ceremony. Advance
warning intervals and historical Calendar cleanup are not independent gates.

Focused verification passed: three new unit tests; disposable SQL migration over
existing synthetic data, consent/delivery/withdrawal/hold/replay/task-attention
checks; filesystem and existing Azurite ledger behavior; native browser checkbox
and running local policy/phone alternatives; TypeScript and changed-file lint.
Local-only additive migrations preserved existing meeting/contact counts, with
no seeds. Existing fixtures were adapted to the explicit consent contract, not
used to repeat old qualification suites. OAuth/live mail/Calendar/security/recovery
evidence is reused. Original eleven migration bytes and prior qualified ZIP are
preserved. No production setting/data, mailbox rule or attestation changed.

Append `20261206020000_workspace_consent` after the four pending reviewed
migrations. Existing table permissions cover its nullable columns; the narrow
runtime-grant script checks that this migration is present. No new principal or
permission scope. Follow the documented compatible-reader rollback boundary
once withdrawal markers exist; never strip privacy truth for an old release.

Separate changed release is qualified at
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-consent-20261206/`.
`affected-qualification.json` and `reviewed-migrations.json` record the affected
checks, five pending migrations and unchanged prior evidence. ZIP SHA-256:
`92ab9f80930c7a5b0dcade6c3b1a283fc8e81328cb4bec7ff3747b711f715ced`;
13,796 files, 365,201,595 uncompressed bytes, 190,007,343 ZIP bytes. Linux
build/static pages, artifact boundaries/closure/native runtime, ZIP integrity,
host readback, known-credential scan and reviewed source/context matching passed.
The original qualified ZIP remains retained; the inert export container was
removed. No production WebJob/secret-resolution proof is claimed.

Remaining owner action: explicit approval for the prepared production secret/
settings provisioning, five migrations, runtime grants and deployment. After that
approval, verify actual runtime Key Vault resolution, SQL access, scheduler/
heartbeat and existing owner-monitoring wiring with collection/delivery closed.
Do not repeat mail/Calendar integration tests or invent a new privacy approval
process. Public activation still requires established runtime readiness and an
explicitly authorized activation scope; no production action has occurred.

### Approved production deployment — 6 December 2026

The owner explicitly approved the prepared Workspace secrets/App Service settings,
all five additive migrations, narrow runtime grants and qualified release
deployment. This checkpoint supersedes the preceding statements that those
production operations are pending. Public collection and automatic delivery are
still not authorized.

Executed against the existing production resources, with protected evidence in
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-deployment-20261206/`:

- Captured encrypted pre-change settings, web/auth/identity configuration, the
  prior completed deployment, Azure SQL recovery availability, original seven
  migration entries/checksums, table counts and independent ledger checkpoint.
- Provisioned the two reviewed Workspace secrets in `kv-learntm-prod`; merged
  only the prepared settings. Azure reports both Workspace references and the
  existing authentication references **Resolved**. No OAuth authorization or
  provider delivery/Calendar tests were repeated.
- Applied the five reviewed migrations through `learntm_migrator`, then the
  reviewed runtime grant script through the existing Entra database owner.
  All twelve history entries succeeded; original checksums and existing row
  counts were preserved. Production schema diff is empty. Runtime permission
  and DDL/history-denial assertions passed.
- OneDeploy **`fa83733b-8a50-4f01-94f4-8eaf24c285b5`** completed successfully
  at **14:08:37 UTC**. Deployed ZIP SHA-256 remains
  **`92ab9f80930c7a5b0dcade6c3b1a283fc8e81328cb4bec7ff3747b711f715ced`**.
  The existing manifest/checksum procedure corrected 143 retained Next files;
  all **13,796 files**, including **2,794 optimized root dependencies**, matched
  the qualified manifest. No rebuild or new candidate was substituted.
- Restarted after manifest verification. Azure recorded the new site started
  at **14:14:31 UTC**; the old process was subsequently stopped. Final-domain
  health/SQL checks passed; the published Workspace disclosure and existing
  telephone alternative are present. Both public submission routes return
  **403** with their disabled codes; unauthenticated worker requests return 404.
- The existing singleton minute WebJob is registered and has an actual
  successful scheduled execution. Always On is enabled and the Kudu agent is
  enabled. The initial worker-disabled launcher exits without provider calls.
  Existing dependency monitoring reports healthy metrics and routes to the
  enabled owner action group; no notification test was repeated.

The prepared initial settings intentionally leave the worker and all six privacy
readiness flags false, alongside both delivery flags and local authorization.
Consequently authenticated application-worker execution and the SQL heartbeat
have **not** been established: the heartbeat table is empty by design, and the
disabled launcher does not call loopback. Scheduler-only configuration approval
has been requested to finish that specific verification while keeping both public
source gates and automatic delivery closed. This is an existing code/configuration
constraint, not a new legal-review requirement or permission to activate forms.

The prior deployed ZIP and encrypted baseline remain retained. Additive schema
and existing production data must remain in place during application rollback;
the documented compatible-reader restriction still applies once any withdrawal
marker exists. Never replace the independent ledger with an old SQL snapshot.

### Approved scheduler-only verification completed — 6 December 2026

The owner explicitly approved scheduler/readiness configuration for verification,
with public forms, Google authorization and automatic delivery kept disabled.
At **14:40:07 UTC**, enabled only `MEETING_WORKER_ENABLED` and the six existing
privacy readiness flags. The encrypted pre-scheduler settings are retained in
the existing protected deployment directory. All other settings, web/auth
configuration, managed identity and authoritative ledger checkpoint are unchanged.
These flags record the approved scoped readiness state, not an external legal
review or permission to activate collection.

Two consecutive actual singleton minute executions succeeded:

| Scheduled execution | Healthy SQL heartbeat (UTC) |
| --- | --- |
| `202612061445006948` | `2026-12-06T14:45:04.488Z` |
| `202612061446001416` | `2026-12-06T14:46:02.579Z` |

Each heartbeat falls within its successful WebJob execution interval. This proves
the executable launcher, real minute scheduling, authenticated loopback and
runtime SQL heartbeat write, with freshness across consecutive runs. No synthetic
record, email, OAuth authorization or Calendar test was introduced. The scheduler
is left enabled in this approved non-delivering configuration.

After the change, production health (including active heartbeat checks) passes;
Workspace/authentication secret references remain Resolved; both public routes
return their disabled **403** responses and unauthenticated internal requests
return **404**. `GOOGLE_WORKSPACE_ENABLED`, `MEETING_DELIVERY_ENABLED` and
`CORPORATE_DELIVERY_ENABLED` remain false; both public source gates remain false.
Existing owner monitoring remains in place. Protected evidence:
`scheduler-settings-execution.json`, `scheduler-boundary-verification.json`,
`scheduler-heartbeat-verification.json`, and the final public/runtime checks in
`meeting-deployment-20261206/`.

The deployment and scheduler verification blockers are closed. The remaining
owner action is **separate explicit approval for public-form and delivery
activation**. Activation must still use the reviewed source-gate change/release
and settings sequence; environment flags alone cannot open the public forms.

### Final owner-approved activation completed - 6 December 2026

This checkpoint supersedes the pending activation status above. The owner
explicitly approved Workspace authorization, both public forms and automatic
confirmations, reminders and administrator notifications.

- The corrected qualified ZIP is
  `a09c532fdfe9962c0f78d6f8331d0fabdd6bb55b1d00342499c8a9ac3eacb040`;
  OneDeploy `94ac9da0-a04b-4f15-95b4-316fb6a17fe3` completed successfully.
  All **13,796 files** match its qualified manifest after the existing checksum
  procedure corrected 121 retained Next files. The deployment client's failure
  exit was not retried: successful authoritative SCM status and payload evidence
  establish completion. No rebuild, redeployment or restart was repeated when
  resuming the interrupted final acceptance.
- The narrow origin correction uses configured production `SITE_URL` for both
  public submission guards behind Azure's proxy. Foreign origins remain denied;
  forwarded headers do not establish trust. Only the affected guards were
  qualified; all completed privacy, delivery and Calendar evidence is reused.
- The three final activation settings were enabled at **18:20:20 UTC**.
  Actual settings read at **18:57:46 UTC** confirm Workspace, both delivery flags,
  the worker and all six existing readiness flags are true. All four Key Vault
  references are Resolved. Existing web/auth/identity boundaries, Always On,
  owner monitoring and independent privacy ledger protections remain preserved.
- Both canonical-origin submission routes reach validation (**400** for empty
  input); foreign-origin requests return **403**. Production health is **200**.
  Actual production browser acceptance confirms the corporate form, required
  unchecked separate consent and telephone alternative. The meeting page and
  meeting-list API are available, with **zero upcoming meetings**: registration
  is enabled, but no selectable meeting form appears until the owner publishes
  an eligible meeting through the existing administrator workflow.
- Production organizer OAuth remains inaccessible (**404** for its supported
  POST method); an unauthenticated internal worker POST remains **404**. The
  interrupted check's GET returned **405** because this OAuth route is POST-only;
  correcting the acceptance method required no application change.
- Fresh actual singleton minute executions `202612061859001279` and
  `202612061900000368` succeeded. Healthy SQL heartbeats at
  `2026-12-06T18:59:02.535Z` and `2026-12-06T19:00:00.695Z` fall inside those
  execution intervals. This confirms active authenticated loopback and runtime
  SQL writes with automatic delivery enabled. No manual trigger, valid test
  submission, synthetic record, OAuth authorization or provider test was added.

No deployment or activation blocker remains. Automatic delivery is enabled for
eligible consented records; existing retries and owner alerts remain in use.
Existing production data, approved templates, twelve-month retention and manual
mailbox deletion safeguards are preserved. The five reviewed migrations and
runtime permissions were already applied and were not repeated. Retain the
compatible consent-qualified rollback release and encrypted settings; never
restore an old SQL snapshot over the independent privacy ledger.

Final protected evidence: `current-activation-state.json`,
`public-activation-verification.json`, `active-scheduler-verification.json` and
`activation-boundary-verification.json` in the existing private
`meeting-activation-origin-20261206/` deployment directory. Production runs in
Azure independently of the operator computer; it is safe to shut down the
computer after the intended repository changes are pushed and synchronized.
