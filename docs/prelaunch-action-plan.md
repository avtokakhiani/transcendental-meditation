# learnTM.ge minimum safe launch action plan

Prepared 25 November 2026, Asia/Tbilisi. Read with [the complete audit](prelaunch-readiness-audit.md), especially its evidence labels and final measurements.

Latest documentation update: **9 December 2026**, Asia/Tbilisi. The latest deployed
production checkpoint is the **8 December approved post-release UI/content release** (build
`RwiIH5yQQU5D75-6ZvQGu`, source baseline `e02e459`): **public site and approved Workspace intake/delivery LIVE**,
with final health **200**, a healthy worker and an empty delivery queue.
This is the fully accepted production checkpoint; the preceding release was the
**8 December consolidated release** (`e02e459`), following the original
**6 December 2026** baseline (`507aef2`)
at **https://www.learntm.ge**; apex HTTPS also serves the site. The final public
promotion checkpoint below governs current status. Domain/TLS, public main-site
ingress, public-domain indexing, live dependencies and final-domain owner-only
administrator access passed. Independent SCM default-Deny restrictions, identity,
networking, credential isolation, privacy safeguards and monitoring are preserved.
The qualified Node 24 / Prisma 7 stack, SQL import, recovery and infrastructure
evidence is reused; those audits and migrations were not repeated.

The interrupted natural token observation is closed as **accepted incomplete**,
not a renewal pass. The owner explicitly accepts the temporary unresolved risk
of the announced December Node security release while retaining Azure managed
Node 24 LTS. Review disclosures on or after **9 December** and verify Azure's
actual main-container patch level; that follow-up is not an unresolved launch
approval or an automatically scheduled background job.

At that production checkpoint, meeting registration, corporate intake, automatic
Workspace delivery and the singleton worker were activated with the existing
privacy readiness settings. The 7 December release-preparation read-only check
confirmed the active configuration and resolved secret references; it changed no
production settings. See the final 6 December activation checkpoint below and
the [consolidated release plan](consolidated-release-20261207.md) for current status.
Public indexing has a separate control. Historical collection/editor checklists and earlier NO-GO
snapshots below are not current blanket public-reading gates. Recovery evidence
remains protected through its **30 December 2026** review.

## Consolidated origin, teachers and text release preparation — 9 December 2026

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
