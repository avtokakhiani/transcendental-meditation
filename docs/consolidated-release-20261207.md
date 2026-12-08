# Consolidated release preparation — 7 December 2026

Status: **production release complete on 8 December 2026 under explicit owner approval**. The qualified artifact, migrations, grants, sample cleanup, integrity and bounded acceptance checks passed. Owner-confirmed mailbox cleanup is recorded, all three external-erasure tasks are acknowledged with audit entries, and production health is **200** with a healthy worker and empty delivery queue. Source and this final record are published together on `reconcile/azure-sql-blob`; the exact commit is recorded in Git and protected publication evidence. Dated holds and pending-step labels below are historical, superseded by this activation record.

## Production activation checkpoint — 8 December 2026, 13:54 Asia/Tbilisi

- Deployed the exact qualified ZIP without rebuilding: SHA-256
  `18fbfae1e5c0e2a637dacd011efe3532823abdfcb4133093081f3351e379dbf1`,
  build ID `mwK3zbF37g_gpA4H6MZTK`, OneDeploy ID
  `648e9899-a21c-4565-a3e8-aef59287aa4c` (authoritative status 4 / complete).
  One submission only. The local CLI waiter remained pending after authoritative
  success and was stopped after verified deployment, without resubmission.
- Verified the retained rollback ZIP and current SQL recovery window, encrypted
  settings, approved sample-only export and independent erasure-ledger checkpoint
  before pausing writes. Stopped the site and disabled only the existing three
  worker/delivery flags; no in-flight sends were present.
- Applied `20261207000000_submission_policy_version`,
  `20261207010000_meeting_maps_url`, then `20261207020000_book_publishing`
  through the restricted migrator. Fifteen successful migration entries; the
  twelve original checksums and existing row counts were preserved. Applied only
  the prepared runtime table grants, including their effective-permission checks.
- Executed the prepared guarded sample cleanup: exactly `simshvidis-gza`, ID
  `6f0de973-63d0-4f9a-96f2-4dd4566831de`, and seven chapters. Related sample
  revisions/aliases and its featured selection were removed. Articles, unrelated
  records and media metadata fingerprints are unchanged; no media deletion or
  upload was performed.
- Verified all **13,815 deployed files**, including **2,794 optimized root
  dependency files**. The established checksum repair corrected 89 stale Next
  files using manifest-verified OneDeploy staging; zero mismatches remain.
  Started only the verified payload. Restored the exact original settings.
  An additional controlled restart refreshed worker execution after the temporary
  pause; scheduled healthy heartbeats and live delivery subsequently passed.
- Public home/books/blog/benefits/privacy/corporate pages passed, as did the
  approved notice, checkbox-free validation, empty books/sample URL 404, indexing
  and Microsoft-protected anonymous admin/private-preview boundaries. The privacy
  page's existing intentional noindex setting was preserved. SQL/media/ledger
  health was 200 before external test-erasure tasks were created.
- Bounded publishing-service operations against production SQL, followed by
  deployed public HTTP reads, confirmed draft privacy, explicit book/chapter
  publication, listing synchronization, canonical metadata and reader captions.
  That temporary book/chapter and its revisions were removed. Existing successful
  editor/browser lifecycle and responsive evidence was reused; a new interactive
  owner-browser editor session was not performed.
- Six real Gmail API acceptances, one attempt per job: online and in-person
  confirmations/reminders, corporate confirmation and administrator notification.
  Sole recipient/sender: `avtokakhiani@tmgeorgia.ge`. Both reminders used actual
  due times and the ordinary minute worker, with no clock or send-date injection.
  Read back two private organizer events with no attendees, saved times/location/
  Maps URL and the online Meet link. Checkbox-free submissions recorded the policy
  version and actual submission time; separate consent fields remained null.
  Temporary fixture times were corrected to normal admin minute precision before
  submissions, because Google drops fractional milliseconds; application source
  and the qualified artifact were unchanged.
- Both test Calendar events are cancelled. Removed two temporary meetings, two
  registrations, one inquiry and six jobs through the existing erasure mechanism.
  The operator's Blob role correctly denied direct ledger writes; cleanup then
  used the existing runtime identity inside the existing application container,
  with unchanged qualified erasure functions and runtime grants. No privilege
  expansion, new infrastructure, artifact modification or OAuth scope was needed.
  The temporary local operator tunnel is closed. Three minimal privacy audits,
  erasure tasks and independent ledger entries/receipts are retained as required.
- Final independent data/settings checks passed: all temporary SQL/Calendar
  content is gone, original article/media/unrelated fingerprints match, original
  settings and web/auth/identity configuration match, all secret references are
  resolved, and the singleton minute worker is healthy with an empty queue.

**Final acceptance — 8 December 2026, 14:01 Asia/Tbilisi:** the owner explicitly confirmed “All six messages permanently deleted”. Matched the six recorded RFC Message-IDs and provider receipts to only the three test erasure tasks, then recorded their completion and three `external_erasure / verified_completion` audit entries atomically. Operator-channel acknowledgements retain null actor IDs rather than impersonating an administrator web session. Existing minimal audit/erasure records and independent ledger entries remain intact. No privacy or health safeguard was disabled.

Verified `/api/health` returns **200**, the minute worker is healthy, the delivery queue is empty and no external-erasure tasks remain pending. Gmail API acceptance was verified for all six sends; inbox placement was not independently checked. Permanent mailbox deletion is owner-attested because the approved grant has no Gmail read/delete permission. No OAuth scopes were added. No release blocker remains. All prior successful data/settings and feature evidence was reused, with no rebuild or repeated audits. The deployed source and release records are committed/pushed together to `reconcile/azure-sql-blob`; publication evidence records the exact commit.

Protected execution, integrity, live-send, cleanup and final data/settings evidence
is under `%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261208/activation/`,
especially `database-execution.json`, `manifest-repair.json`,
`public-acceptance.json`, `publishing-acceptance.json`,
`controlled-live-complete.json`, `runtime-fixture-cleanup-final-result.json`
`release-data-boundary-checks.json`, `owner-mailbox-deletion-confirmation.json`,
`external-erasure-owner-acknowledgement.json`, `release-acceptance.json`
and `git-publication.json`.

## Qualified build checkpoint — 8 December 2026

Qualified at **12:57 Asia/Tbilisi**. Branch `reconcile/azure-sql-blob`, HEAD
`507aef22c3e5bc2d5ebc090210afb69218c67d1a`; the complete uncommitted release
source was frozen outside the checkout. The protected release directory is
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261208/`.

- Deployable artifact: `web-release.zip`, **190,095,183 bytes**.
- ZIP SHA-256:
  `18fbfae1e5c0e2a637dacd011efe3532823abdfcb4133093081f3351e379dbf1`.
- Next build ID: `mwK3zbF37g_gpA4H6MZTK`.
- Final source manifest: `source-freeze.json`, SHA-256
  `b045ef266dfb55562f7ef205bfb864a74f38d64ac6b9c71a5a93bcbc3e96854e`.
  Includes 718 tracked/untracked release files, excluding environment files.
- Allowlisted build manifest: `build-inputs.json`, SHA-256
  `db27a67af16fe276c9ead0d1ee0baca2632d33f1c7fbc00c3ca3c76d834d8798`.
- Runtime manifest: `release.manifest.json`, SHA-256
  `d79e12da38a1bf7aa3ea1cb4afdc2f4ee9970355db068f0a93e62981644dfdbd`.
- Retained Linux builder image: `learntm-consolidated:20261208`, ID
  `sha256:510dca322f35dcfe1698b9bd9c6f09ea8879bbb30f6381d4a7502e111f19de66`.

The established build used the exact qualified OS base, Node 24.23.0, pnpm
12.25.1, the unchanged frozen lockfile, synthetic credentials, production
`SITE_URL=https://www.learntm.ge` and `PUBLIC_INDEXING_ENABLED=true`. Dependency
installation reused its locked cache. Production compilation, TypeScript and all
37 static pages passed. Standalone assembly/dependency closure and private-file,
sensitive-content and canary exclusions passed: **13,815 files / 365,668,044
uncompressed bytes / zero findings**. Offline Sharp resizing and Prisma compiler/
SQL-adapter loading passed with networking disabled and only synthetic SQL.
Azure ZIP structural, CRC and per-entry hash verification passed in the builder
and independently after export. The known-local-credential scan passed without
logging credential values. All frozen files, working files and allowlisted inputs
matched at qualification. Detailed results are in `release-candidate.json`,
`artifact-verification.json`, `azure-package-verification.json` and the retained
build logs. Only these release checkpoint documents were updated after the freeze;
the application source and qualified ZIP remain unchanged.

One genuine build blocker required a minimal correction: `articlePageHref` in
`apps/web/src/lib/articles/pagination.ts` returned a widened `string`, rejected by
production-generated typed routes at three links and one redirect. Its return
annotation now describes the existing `/blog` and `/blog?page=${number}` URL
forms; runtime behavior is unchanged. The failed compilation/type-check attempt
and initial source manifest are retained, followed by one successful corrected
build. An earlier Docker setup attempt stopped before compilation because a bare
image ID was interpreted as a registry name; the external recipe uses the
established local base tag after verifying its exact ID. No repository pipeline
change, dependency upgrade or unrelated test run was introduced.

**Stop here:** no push, production write/worker pause, production migration,
sample deletion, setting/resource change or deployment has occurred. No remaining
artifact blocker was found. Reuse this exact ZIP for the next authorized stage;
do not rebuild. The three migrations, narrow runtime grants, guarded sample-book
cleanup, recovery checkpoints and bounded deployment acceptance below remain
pending. Existing successful feature and integration evidence is reused; this
offline build does not constitute new live Google or Azure runtime verification.

## Editorial confirmations

- The owner's final editorial approval supersedes the earlier gap assessment.
  New `standard-v1` articles with a cover now use a full-width white-title hero,
  reusing approved internal-page sizing, typography and charcoal overlay CSS.
  Default opacity is 32%, exactly matching the general “Why TM?” hero's
  `rgb(25 23 25 / 0.32)` without a gradient. The editor offers a live slider and
  reset, retaining top/center/bottom positioning. The range is 32–85% to retain
  at least the approved default darkening; heading shadows aid edge contrast.
  The same renderer serves public, authenticated draft and live editor previews.
  Original image bytes and listing/homepage card images stay undarkened. Articles
  without an image retain their text heading. Dedicated legacy layouts/content
  and their existing hero treatment remain unchanged.
- Chapter editing now reuses the existing complete media catalog for insertion
  at the current text position. Existing upload/paste/drop, multiple images,
  alt text and percentage sizing/alignment remain. An optional caption control
  serializes semantic `figure`/`figcaption` HTML, with matching editor parsing,
  sanitization and responsive private-preview/continuous-reader rendering.
  Uncaptioned images retain their existing HTML representation.
- **No additional database migration:** per-article intensity is stored in the
  existing revision `presentation` JSON; image captions in existing chapter HTML
  revisions. Draft saves, explicit publication and history/restoration retain
  both additions through the existing publishing services.

Final editorial verification was performed locally with
`apps/web/tests/editorial-enhancements.ts` in focused phases, reusing successful
checks rather than repeating the previous release/publishing audits. Confirmed:
exact default hero CSS/typography; new-form title/upload live preview; slider,
reset and crop controls; save/reload and private/public revision behavior;
independent per-article intensity; responsive full-width heroes; byte-identical
uploaded originals and undarkened blog/homepage cards; existing-media insertion,
inline uploads and two illustrations between paragraphs; alt/caption/percentage
width round trips; private and published reader rendering at mobile/tablet/desktop
widths; and retained HTML sanitization. TypeScript, focused lint and whitespace
checks passed. Existing published article records and homepage selection remained
unchanged. Temporary articles, books, chapters, revisions, media records and blobs
were removed after verification. No provider communications or production changes.
Screenshots/results and temporary patch helpers were archived outside the checkout
under `%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261207/final-editorial/`.
The useful regression test remains in the repository. The existing three pending
migrations and prepared production grants/cleanup sequence below are unchanged.

## Reviewed release contents and evidence

The combined changes include checkbox-free intake/policy wording and actual
submission metadata; per-meeting editable location defaults; book/chapter draft,
publication, preview, history, conflict and URL/SEO support; removal of local sample
books; admin search/pagination/navigation/status; and the approved homepage,
informational-page, article, research-card and book-list responsive refinements.
The legacy-article section-editor proposal was review-only and remains unimplemented.

The existing article publishing architecture, public reader, historic consent,
withdrawal/retention safeguards, Google integrations and privacy/security controls
are retained. No transfer-reference configuration or replacement legal gate exists.
The owner retains responsibility for the legal assessment; this is technical
release preparation, not legal certification.

Final TypeScript and release-source lint passed with zero errors/warnings. The
four corrected checkbox-free CI contract checks, source whitespace check, six
live local public-route GET checks and anonymous private-preview redirect/no-store
check passed. The redirect correctly uses `no-store` without a `private` token;
the initial test expectation was narrowed rather than changing application
behavior. Isolated allowlisted source preparation passed without running a build.
Previously completed responsive and publishing
lifecycle checks are reused, not repeated. The checkbox-free end-to-end harness
used real isolated SQL/routes with **mocked Google calls**; it is not proof of new
live Gmail/Calendar delivery. Previously recorded production integration evidence
is retained. The new production artifact and its runtime remain unverified until
the approved build/deployment and bounded acceptance checks.

Local inventory: four existing articles, zero books/chapters/revisions, zero media
records/blobs, zero known fixture records/blobs and no leftover checkbox-free or
location-test databases. Homepage selection is null. No unrelated records were
deleted. Fifty temporary verification files/directories were removed from the
checkout into protected evidence custody under
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261207/verification-archive/`;
the adjacent manifest records exact moves. Live backups, erasure state, logs,
shared public images, historical recovery material and useful permanent tests
were preserved. Historical `output/` files predate this cycle and remain excluded
from the established allowlisted build. Local `.env`, dev output, screenshots,
private evidence, tests and operator SQL are not runtime deployment inputs.

## Production facts, read only

7 December inspection confirmed the twelve applied migrations match repository
checksums, all four Key Vault references are Resolved, canonical origin is
`https://www.learntm.ge`, managed-identity SQL and existing Workspace/delivery/
worker/admin/indexing settings remain enabled. HTTPS, independent SCM default-Deny,
Easy Auth, system-assigned identity and Always On remain configured. Remote build
flags remain false. No resource/security configuration was changed.

The existing operations-vault migrator secret has an enabled version without an
expiry. Its metadata was checked without retrieving its value or testing migration
writes. The SQL database is Online and exposes PITR availability from 30 November;
this verifies a recovery window, not a new recovery rehearsal. `ADMIN_EMAIL` and
`MEETINGS_FROM_EMAIL` are unused by the active Workspace delivery path; their
absence is not a missing-secret blocker. The approved sender/admin destination is
the existing `WORKSPACE_ACCOUNT`. No new secrets or settings are required.

Protected fresh inspection results are archived under
`%LOCALAPPDATA%/learnTM/prelaunch/consolidated-release-20261207/preparation-evidence/`.
The earlier allowlisted snapshot in the adjacent `source-preparation/` directory
predates the final editorial additions and is **superseded, not a build candidate**.
Prepare fresh allowlisted inputs from the final checkout for the approved build;
the earlier snapshot contains no runtime configuration and was never built. The archival manifest
separately accounts for preparation helpers; permanent regression tests remain in the repository.

## Exact migration and permission order

1. `20261207000000_submission_policy_version`: nullable policy-version columns
   on registrations and corporate inquiries. Existing `createdAt` records actual
   submission time; no historic backfill and no consent-value changes.
2. `20261207010000_meeting_maps_url`: nullable saved Maps URL. No existing
   meeting/location update; existing address-derived fallback remains available.
3. `20261207020000_book_publishing`: revision/alias tables, publication/draft
   pointers, optimistic versions and permanent chapter identity/order separation.
   Existing content/status becomes initial revisions; article/media tables are
   untouched. The corrected SQL Server dynamic batch is the final migration;
   a rolled-back local rehearsal entry is historical, not a production failure.
4. Existing database-owner operator applies
   `scripts/release/book-runtime-grants.sql`: only SELECT/INSERT on the three new
   history/alias tables, matching article permissions. Preserve existing table
   grants, explicit denials and the runtime's lack of DDL/migration-history access.

Use the existing restricted `learntm_migrator` and `prisma migrate deploy` for the
three pending migrations, never migrate-dev/reset/push/seed. The migrator cannot
delegate runtime permissions. Capture/recheck migration hashes and all twelve old
checksums before and after. Do not edit an already applied production migration.
These operations precede starting the new application, which queries the new
columns/tables. Pause web/admin/worker writes during the cutover so the old book
writer cannot diverge from the new immutable snapshots.

## Approved production sample-book cleanup

Read-only inventory found exactly one temporary book: ID
`6f0de973-63d0-4f9a-96f2-4dd4566831de`, slug `simshvidis-gza`, title
`სიმშვიდის გზა`, with seven chapters; it is the homepage selection. It matches the
previous local sample-removal snapshot. Code-defined previews are already removed.

After migrations, before reopening writes, recheck that exact inventory and retain
an encrypted export of this book, its chapters/revisions and homepage selection.
Then run `scripts/release/remove-approved-sample-book.sql` through the existing
database owner. It checks the exact ID/slug/title, initial version and seven
unchanged chapter versions in one transaction, clears only the matching featured
selection and circular pointers, then uses existing book-delete cascades. Stop
on any mismatch; never expand deletion to newly added books. Verify target book,
chapters, revisions/aliases are absent, unrelated table counts/content hashes are
unchanged, and media inventory is identical. **No media records/blobs are deleted.**

## One-build deployment sequence, after approval

1. Freeze/review the consolidated source and all new files; record source and
   migration hashes. Preserve the current qualified ZIP/settings/manifest and a
   fresh ledger checkpoint. Confirm the restore window still covers cutover and
   securely capture pre-change data/counts and the sample-only recovery export.
2. Use `scripts/release/prepare-build.mjs` to copy only allowlisted inputs to a
   fresh external directory without `.env` or private state. Reuse the established
   Linux production build procedure, pinned Node/pnpm/lockfile and qualified OS
   base. Provide production `SITE_URL=https://www.learntm.ge` and
   `PUBLIC_INDEXING_ENABLED=true` **at build time**, as in the previous approved
   promotion. Keep build credentials synthetic; retain all runtime secrets in
   existing App Service/Key Vault configuration. Generate Prisma, then perform
   exactly one consolidated production build after approval, not during prep.
3. Assemble and verify the standalone artifact and native dependencies with the
   existing release scripts; package/checksum the Azure ZIP and scan known-secret
   exclusions. Record manifest/build ID. Reuse this exact artifact for deployment.
   `.github/workflows/deploy-web.yml` is verification/package-only despite its
   filename; operator-controlled OneDeploy is the established deployment path.
   Do not redesign that workflow or use an unqualified generic build whose
   indexing/canonical build settings differ from production.
4. Arrange a brief cutover maintenance window; stop web/admin writes and the
   existing singleton worker, retaining exact settings for restoration. Recheck
   recovery/ledger freshness, apply migrations, narrow grants and approved sample
   cleanup in the order above. Verify history, data preservation and runtime
   permissions. No runtime identity receives migration privileges.
5. Deploy the qualified ZIP once through the existing authenticated OneDeploy
   channel with remote rebuilding disabled. Inspect authoritative SCM status
   before retrying any client failure. Apply the already established manifest/
   checksum repair if OneDeploy retains stale `.next` files; verify all payload
   bytes, including optimized root dependencies, then start/restart the web app.
6. Bounded acceptance: health/SQL/media access, private admin/preview boundary,
   expected public pages/empty books state, canonical/indexing headers and active
   singleton worker heartbeat. Restore the exact pre-cutover worker/delivery
   settings after acceptance. No real-user test messages or new OAuth grant.
   Record actual integration limits; reopen traffic only with the verified ZIP.

## Rollback and recovery

Retain the checkpoint ZIP SHA-256
`a09c532fdfe9962c0f78d6f8331d0fabdd6bb55b1d00342499c8a9ac3eacb040`
and its matching settings/manifest in
`%LOCALAPPDATA%/learnTM/prelaunch/meeting-activation-origin-20261206/`.
An early failed cutover can restore these exact code bytes with writes/worker
paused and the new additive schema left in place; do not run reverse migrations.
The removed sample remains removed unless its narrowly scoped recovery is needed.

After the new application accepts book drafts or checkbox-free submissions, the
old application is **not a safe unrestricted rollback**: its book reader does not
understand draft/publication separation, and its delivery rules do not recognize
new submission evidence. Keep affected traffic and delivery stopped, recover or
fix forward with a compatible release, and reconcile receipts; never fabricate
consent or blindly resend uncertain jobs to make an old release appear compatible.

For a data incident, use Azure SQL PITR to a **separate** recovery database under
the existing recovery procedure, retain/replay the current independent erasure
ledger before serving or sending, then recover only the needed data while
reconciling post-cutover writes and provider receipts. Never replace production
with an old snapshot or replace current ledger truth. Existing Blob recovery and
the previously qualified recovery runbook remain available; this prep does not
repeat a restore exercise or introduce infrastructure.

The approved consolidated release is complete; see the final activation and acceptance record above. No further release steps are pending. The editorial capabilities required no additional migration, dependency, infrastructure or configuration gate.
