# Uploaded image pipeline

Initial implementation, 12 December 2026. Consolidated delivery code and its two
additive media columns were deployed on 14 December; records below retain their
historical qualification status.

## Server automation implementation — 14 December 2026

Implemented locally, not built or deployed. The existing singleton Azure WebJob
now sends a separately signed media trigger every minute, independently of meeting
delivery/IndexNow. `/api/internal/media-renditions` rejects unsigned requests and
unhealthy privacy initialization, returns 202 for scheduling, then awaits processing
in `after()`. The WebJob itself waits at most 20 seconds, not for encoding, so media
does not extend its singleton lifetime and suppress later meeting ticks. A 202 is
not proof of completed optimization. No browser, owner workstation or CLI session
is involved. No new infrastructure, migration, grant or Azure setting is required.
An optional `MEDIA_RENDITIONS_ENABLED=false` kill switch exists in source; no
production setting changed.

One oldest pending/null-state item is claimed under the shared host lease and
SQL compare-and-set; ready manifests, including empty completed decisions, are
skipped. This targets the existing single-instance B1. Reuse immutable blobs and
atomic manifest publication. Admission waits for 512 MiB available memory / 384 MiB
temporary disk. Static 8-bit JPEG/PNG/WebP rendering stays within 4 MiB, 2 MP,
2048px edges, 224 MiB RSS, 128 MiB V8, Sharp concurrency 1/cache 32 MiB and existing
90-second / 10-second deadlines. Server children run at nice 19 and are stopped
below 256 MiB available memory; overall job cancellation reaches Blob publication.
Low-memory/busy admission keeps pending state. Unsupported inputs are deferred;
failed/deferred encodes are not automatically repeated. After a host crash, wait
180 seconds of new-process uptime before quarantining the interrupted claim,
without re-encoding. The native child exits on unexpected IPC disconnect.
Controlled offline selection includes deferred/failed states and excludes ready
and processing states. The operator tool also claims in SQL with the separate
`offline-processing` state before encoding; a raced server claim prevents its
execution. That state is not reclaimed by the server. An interrupted offline
claim needs controlled review, not an automatic duplicate encode.

The missing Linux encoding-with-competing-services case passed under one CPU /
1,750,000,000 bytes / no swap with the previous ~529 MB resident application
surrogate. The 12.169-second run included four actual transaction starts during
encoding, successful publication/privacy replay/registration/public read and the
expected competing-registration capacity rejection. Encoder peak 171.55 MiB,
container peak 609.31 MiB, no OOM; original and rendition hashes preserved, ready
discovery skipped, owned fixtures removed, unrelated data unchanged. Reused prior
format/quality tests rather than repeat them. New queue and scheduling checks
passed without another encoding run. Full results and future exact-artifact/Azure
acceptance requirements are in the [latest plan](prelaunch-action-plan.md#server-implementation-and-missing-linux-encoding-qualification--14-december-2026).

Original upload/storage capabilities, original delivery and quality recipes are
unchanged. Large/16-bit/TIFF processing remains deferred for controlled offline
processing; no restriction is imposed on their original upload. Ready variants
are reused and originals remain full-quality high-DPI fallbacks. Production still
runs the preceding artifact with encoding disabled until a separately approved
release. If actual B1 headroom stays insufficient, pending work remains pending;
no automatic resource upgrade or relaxed admission is implied by this qualification.

## Historical server automation blocker — 14 December 2026

The owner rejects the workstation watcher as a permanent solution. The recorded
watcher PID 8784 is no longer running; its last generic error is `Media processing
unavailable`, without evidence identifying the cause or exit time. It was not
restarted. The successful existing production rendition and original remain intact.
The watcher activation and commands below are historical/operator tooling, not an
approved future-upload operating model.

At this earlier checkpoint server-side automatic optimization was **not yet
implemented or qualified**. The
existing scheduled WebJob can initiate work without a browser/CLI, but shares B1
resources with the website. Existing Linux rendering evidence is offline-only;
combined B1 qualification covered original metadata inspection, not encoding.
Large-source rendering is Windows-only qualified and a prior Linux RGB16 encode
timed out. Do not remove the production gate solely to satisfy scheduling.
See the [server automation blocker and minimal next steps](prelaunch-action-plan.md#server-owned-image-automation-requirement--14-december-2026).
No new infrastructure, pricing, production settings or application code changed.
Original upload limits, original delivery, quality and stored ready renditions are
preserved. An eventual server task must reuse pending/ready records and immutable
publication, process one admitted item at a time, skip ready decisions, and leave
unsupported/deferred sources intact without indefinite unsafe encoding retries.

## Pending local finalization — 14 December 2026

**Production activation follow-up:** the owner subsequently approved both scoped
grants. Container-scoped operator Blob Data Contributor is applied. The first
explicit-ID production backfill published only the **134,012-byte 320px** rendition
of the existing **284,984-byte WebP**, preserving original bytes/ETag/URL and full
1200px high-DPI candidate. Delivery, hash, immutable 304, public books `srcset`,
readiness/health and protected-state reconciliation passed. Local worker peak was
145.47 MiB; no encoding ran on B1. One workstation watcher was started (PID
**8784**, **14 December 2026, 13:56:19 UTC**, now exited); first pass found no pending
items and skipped the ready original. The workstation and CLI login must remain
available for that historical approach; no automatic Windows startup is installed. Stop any operator watcher while idle
before editing pipeline/worker source. Full evidence and remaining source/data
rollout requirements are in the latest action-plan checkpoint. The prior pending
access labels below describe the earlier qualification state.

The corrected worker keeps the existing quality recipes, resource ceilings and
original upload limits. Browser-readable derivatives at least as large as their
original are omitted; full-size photographic candidates already delivered through
the original URL are not generated. TIFF display conversions remain available.
An empty rendition set is a completed, ready optimization decision, so efficient
originals are not processed repeatedly. Smaller candidates retain a full-resolution
original in `srcset`; no undersized substitute is forced on high-DPI displays.
Existing ready manifests are never regenerated.

`scripts/process-media.ts` now supports an operator-only `--azure-operator` mode,
using the existing Azure CLI identity for Azure SQL and Blob access. It injects
only the storage transport into the existing guarded processor; runtime managed
identity enforcement and App Service encoding prohibition are unchanged. No account
key, application identity export, new credential or new dependency is required.
Each invocation/pass checks SQL media access and the existing private container.
Production apply additionally requires explicit `--write-access-approved` after
owner approval. Existing single-ID mode, failure stop and success-only cursor remain.

For future uploads, `--watch` uses the same existing pending/ready records, selects
one eligible-age record per pass, and waits 60 seconds between sequential passes.
It refreshes its SQL access token per pass, disconnects afterward, skips ready
records and stops on failure rather than repeatedly retrying a problematic source.
SIGINT/SIGTERM abort the job and clean up its owned workspace. It adds no Azure
service or website-time encoding. **The owner workstation and authenticated CLI
session must remain available; this is not an always-on cloud service.** No watcher
has been started against production.

After permission approval, reviewed single-item usage from `apps/web`:

```powershell
node --env-file=.env --import tsx scripts/process-media.ts --azure-operator --allow-production --limit=1
node --env-file=.env --import tsx scripts/process-media.ts --azure-operator --allow-production --write-access-approved --apply --large-source --limit=1 --id=<reviewed-media-id>
# Historical workstation watcher; rejected as the permanent server automation solution:
node --env-file=.env --import tsx scripts/process-media.ts --azure-operator --allow-production --write-access-approved --apply --large-source --watch --limit=1
```

`--large-source` remains qualified only on the owner Windows workstation. Unsupported
or over-budget jobs stop with the original and cursor intact; public delivery
continues using the original. Nothing enables encoding on B1.

Focused local SQL/Azurite verification published only the 134,012-byte 320px
candidate from the existing 284,984-byte WebP, omitted three larger derivatives,
preserved original bytes/high-DPI fallback, verified immutable delivery hash, and
skipped a repeat ready item. Worker peak was 146.27 MiB, below 224 MiB. Existing
local media was unchanged after owned fixture cleanup. Read-only production
operator discovery succeeded; actual Blob publication remains blocked by the
operator's existing **Storage Blob Data Reader** role. Container-scoped write
access requires owner approval. This local correction has not been built/deployed.

## Current owner correction — 13 December 2026

Original upload/storage is independent of rendition generation. Restore 64 MiB
streaming / 8 MiB multipart, JPEG/PNG/WebP/GIF/single-page TIFF, supported 8/16-bit
sources and the original security bounds. A bounded metadata-only worker validates
headers/format/dimensions and hashes the original; it never resizes or recompresses
it. After Blob storage and the media record succeed, return 201. Eligible local
sources can render after the response; failed/deferred derivatives leave originals
available. The 4 MiB / 2 MP / 2048px / static 8-bit envelope applies to renditions
only. Production/App Service encoding remains disabled; production original
validation/storage is no longer blocked by that encoding gate.

Pending/failed browser-supported media serves the unchanged original URL/bytes.
TIFF retains authenticated original download and an uncached display placeholder
until a native-resolution browser rendition is ready. Responsive candidates retain
originals for high-DPI coverage, with client original fallback on missing prepared
files. Public requests never decode uploaded media. The exact upload endpoints
bypass SEO Proxy body buffering while retaining their own security controls.

The existing explicit-ID/single-item offline tool supports `--large-source` on the
qualified owner Windows workstation, with the original source bounds and 224 MiB
supervision. Larger TIFF displays outside existing output bounds stay deferred;
do not publish undersized conversions or replace the original. The controlled
remote-authentication/approval/cursor procedure and all current limitations are in
the [latest action-plan checkpoint](prelaunch-action-plan.md).

Focused upload/storage, Linux metadata resource, independent leases, failure
fallback, Retina and visual quality evidence is retained in the private
`media-separation-20261213` checkpoint. Photo quality 90 and lossless detail/alpha
recipes remain unchanged. Normalized detail, illustration, chart and Georgian
cover pixels matched exactly; the reviewed photo pair was visually equivalent.
Originals retain full precision. Actual release artwork still needs review.

## Linux source qualification follow-up — 14 December 2026

The current-source combined original-inspection/SQL check passed under one CPU
and a 1,750,000,000-byte hard memory limit using the existing runtime image. The
inspector peaked at 103.05 MiB with a resident application surrogate near 529 MB.
Registration, publication and independent-ledger replay transactions actually
overlapped the child process and preserved atomic state. Low available-memory
admission rejected uploads before worker creation while service reads remained
available. Original storage/hash preservation passed for a 66,000,398-byte TIFF.

A demonstrated Linux accounting defect was corrected: inherited pre-exec
`ru_maxrss` falsely attributed the parent's footprint to the inspector. Use the
worker's `/proc/self/status` VmHWM plus sampled RSS, failing closed if the Linux
measurement is unavailable. Ceilings and independent parent supervision remain.
The new resident-parent regression test passes. No rendering/quality limits,
original upload capabilities or production encoding permissions changed.

This closes bounded **source-level** resource qualification, not qualification
of an unbuilt consolidated Next artifact or Azure's ingress/identity paths.
Keep production rendition processing disabled. Existing-media backfill remains
after approved deployment through the prepared offline mechanism. See the
[current SQL/B1 checkpoint](prelaunch-action-plan.md) for exact measurements,
limitations and remaining artifact/production acceptance requirements.

## Historical Part 1 qualification decision — superseded for original upload

The [current Part 1 checkpoint](prelaunch-action-plan.md) supersedes the original
budgets and release proposal below. Production rendition processing/upload is
disabled in the pending source: default production jobs and all App Service jobs
fail before decoding. Existing delivery/original URLs and ready manifests retain
their compatibility behavior, including older TIFF/GIF media. No production
configuration was changed.

The qualified operator-only envelope is static 8-bit JPEG/PNG/WebP, at most 4 MiB,
2,000,000 pixels, 2048 pixels per edge, four channels and an 8 MiB decoded estimate.
One job per host/no queue, one operator overall, 224 MiB sampled/final worker RSS,
128 MiB V8 heap, Sharp concurrency 1/cache 32 MiB, 90-second parent and 10-second
per-encoding deadlines. Existing 512 MiB available-memory / 384 MiB temporary-disk
admission remains. Reject exceptional/16-bit/animated/TIFF inputs with Georgian
offline-preparation guidance; do not alter a published original to force acceptance.
The unchanged quality recipes preserve normalized detail/alpha pixels and original
bytes. These bounds permit safe rejection on cost/RSS/deadline failure, not an
acceptance guarantee for every matching input.

Five accepted Linux inputs and seven rejection cases passed under one CPU/224 MiB
cgroup limits, with no OOM. The real photo peaked at 205.9 MiB worker RSS. Detail,
alpha and entropy native normalized pixels matched exactly. This qualifies the
bounded offline path; it does not qualify decoding alongside the B1 website.

Backfill discovery defaults to one dry-run item. Apply requires a reviewed
`--id`, `--apply --limit=1`, and remote SQL additionally requires
`--allow-production`; apply on App Service or batches above one are rejected.
Only successful completion emits `nextAfter`; failure stops and preserves the
cursor. Retain original hash, profile, output hashes and the successful cursor.
Use the complete approval/checkpoint/reconciliation procedure in the action plan.
No production processing/backfill has run.

## Historical initial implementation and qualification notes

The following records preserve the original larger-input proposal and completed
earlier tests. Their 64 MiB/TIFF acceptance, 384 MiB RSS limit, batch commands and
proposed on-app rollout are **superseded**, not current release authorization.

## Behavior

The admin sends the selected file as a raw, streamed request to `/api/admin/media/upload`. Existing authentication and the strict submission-origin helper guard both upload and processing requests. Approved production origins remain exactly `https://learntm.ge` and `https://www.learntm.ge`; localhost development behavior is unchanged. The old multipart endpoint remains available with its original 8 MiB file limit and bounded multipart parsing. No editor needs dimensions, format, or quality choices.

Files are staged privately on local temporary disk. A separate Node process loads the existing Sharp dependency, validates actual decoded content, normalizes orientation and color for display, and creates renditions. Originals are uploaded unchanged to the existing private Blob container. The database publishes a complete rendition manifest only after all required blobs exist. Pending or failed uploads return an uncached 503 through public delivery and can be resumed by an administrator; partial results never receive an immutable public response.

Existing media IDs, stored content, URLs, original blob names, and references are retained. Existing JPEG/PNG/GIF/WebP media URLs continue returning their original bytes even after processing, preserving previously cached representations. Newly supported TIFF URLs return their fixed largest WebP display rendition. Original downloads use authenticated `/api/admin/media/{id}/original` with attachment disposition and `private, no-store`. Previously public original URLs for existing formats remain public for compatibility; authentication on the download endpoint does not retroactively make those URLs private.

## Formats and limits

| Concern | Implemented policy |
| --- | --- |
| Input | JPEG, PNG, WebP, GIF, single-page TIFF; inspect decoded content rather than trust extension or browser MIME |
| Upload | 64 MiB raw stream, including actual byte counting; 60-second body deadline; legacy multipart remains 8 MiB |
| Decoding | At most 24 million pixels per frame, 12,000 pixels per input edge, four channels, unsigned 8/16-bit samples |
| Decoded estimate | At most 128 MiB: pixels × max(4, channels) × bytes per sample; this is an admission estimate, not total native memory |
| Animation | Preserve original GIF/WebP bytes; validate all frames, at most 200 frames and 32 million aggregate frame pixels; no animated rendition generation |
| Concurrency | One image job per host across Next processes and operator commands, no waiting request queue; busy jobs return 429 |
| Resource admission | At least 512 MiB currently available process memory and 384 MiB free temporary disk |
| Worker | Sharp concurrency 1, 32 MiB Sharp cache, 128 MiB V8 heap, 90-second parent deadline, 10-second Sharp operation deadlines |
| RSS supervision | Reject/kill above 384 MiB sampled worker RSS; Linux also samples `/proc` independently; final native peak checked |
| Storage | 4 MiB upload blocks, SDK concurrency 1, 60-second operation aborts; at most 256 MiB combined rendition output |
| Cleanup | Remove each owned staging directory in `finally`; reclaim abandoned matching directories older than 15 minutes when another job starts; reclaim dead-process lock |

The RSS supervisor is a sampled process guard, **not an OS-enforced hard native-memory quota**. The App Service memory limit must accommodate the web process, native worker peaks between samples, and other existing work. The worker receives a minimal environment without application/storage credentials. Process separation contains decoder failures and removes encoding from the web event loop; it is not an operating-system sandbox.

Some otherwise valid files will be rejected by decoded-pixel, depth, animation, time, output-size, or memory limits. A 64 MiB file-size allowance is not a promise to accept every compressed image under that size. Float TIFF, multipage TIFF, very large scans, and unusually costly noise/detail require conversion or smaller source dimensions.

## Renditions and quality

Default candidate widths are 320, 640, 960, 1280, and 1920 pixels. Targets are clamped to the oriented source width and a 4096-pixel output longest edge, deduplicated, and never enlarged. Landscape sources at least 1.25 times as wide as tall may also receive 2880/3840 candidates when the source supports them: current full-viewport article heroes at 1440/1920 CSS pixels can use these at DPR 2. Portrait covers do not receive these extra candidates.

Book covers, editor uploads, graphs, screenshots, alpha images, and uncertain content use lossless WebP (`effort: 3`, `exact: true`). General media-library uploads use photographic WebP only for JPEGs carrying both EXIF camera make/model tags and no alpha: quality 90, alpha quality 100, effort 3, smart subsampling. All other cases use the detail policy. Camera tags are a conservative heuristic, not semantic image recognition; uploading directly through a cover/editor field always selects the detail policy.

Display renditions apply EXIF orientation and convert to tagged sRGB. Lossless encoding preserves the resulting 8-bit normalized/resized pixels, including alpha; resizing and 16-bit/wide-gamut/CMYK conversion are transformations. Original files retain their full original precision, profile, and metadata. There are no duplicate JPEG/PNG fallbacks and no AVIF; delivery assumes current browsers with WebP support. Animation stays unchanged and does not gain responsive byte savings.

Renditions live at `renditions/{media-id}/v1/{width-key}.webp` in the same container. Conditional create plus hash/length/type comparison makes retries idempotent. Ready manifests are never replaced. Any future change to rendition recipes requires a new version/path rather than overwriting immutable v1 content. Original upload followed by a database insert failure can leave an unreferenced original blob; it is retained rather than deleted automatically.

## Delivery and compatibility

Two nullable `Media` columns are additive: `imageManifest` (JSON in NVARCHAR(MAX)) and `imageState` (NVARCHAR(20)). Existing rows remain valid with null fields. Metadata is queried in batches for only referenced media IDs and seeded into the server-rendered page; first HTML includes `srcset` and `sizes` without a browser metadata request.

Shared image components cover homepage book/article cards, book carousel/catalog/detail, article covers/cards, related articles, structured article figures, rich HTML, Markdown, and uploaded images in preserved article layouts. Stored rich content is not rewritten; the existing sanitizer runs before controlled responsive attributes are added at render time. Covers use their existing CSS dimensions; inline HTML percentage widths are reflected in `sizes`. Large article heroes load eagerly with high priority and responsive preload; normal content images are lazy and decode asynchronously. Static artwork keeps its existing Next.js optimization. Legacy uploaded media without a manifest displays directly until processed; anonymous requests never generate uploaded-media renditions.

Public delivery streams existing blobs through the app with `nosniff`, ETag, Last-Modified, one-year immutable caching, HEAD support, and conditional 304 responses. Only keys listed in the ready manifest are available; arbitrary widths/versions return uncached 404. Errors and incomplete uploads use `no-store`. App Service still carries uncached delivery bandwidth because no CDN or additional service is introduced. A browser may reuse a larger cached rendition when the same media is also used as a hero; this is normal responsive-image behavior.

## Existing-media processing

Authenticated `POST /api/admin/media/{id}/process` uses the same admission gate, worker, immutable writes, and strict origin validation. The media library provides original download, optimization of legacy items, and failed/pending-job retry controls. New pending uploads younger than five minutes are protected from retry. A crash after original storage can be resumed without replacing that original. The saved provisional manifest preserves the encoding profile across retry.

Run the operator script from `apps/web` in an approved source/operator workspace using the existing Node/tsx installation. Source scripts and development tooling are intentionally absent from the stripped production artifact; do not copy a full checkout or local environment files into that artifact. On the deployed application the authenticated per-item admin action uses its existing managed identity instead:

```powershell
node --import tsx scripts/process-media.ts --limit=10
node --import tsx scripts/process-media.ts --apply --limit=10
node --import tsx scripts/process-media.ts --apply --limit=10 --after=<last-media-uuid>
```

Default is dry-run. Remote SQL requires an additional explicit `--allow-production`; none has been run here. Process small batches off peak, retain the reported cursor, review failures, and rerun without the cursor later to retry earlier failures. Ready records are skipped. Do not run multiple backfills to increase throughput. The per-host lock coordinates local processes; separate App Service instances can still overlap. Conditional blob writes and atomic publication make overlap safe, but choose a single operator for efficiency.

## Production release requirements

1. Preserve a database backup and existing blobs. Apply only `20261212000000_media_renditions` through the existing approved migration workflow before starting code that selects the new columns. No backfill is part of the migration.
2. Confirm the existing App Service Node version supports `process.availableMemory()` and the existing managed identity retains container read/write and media-table access. No new container, service, identity scope, configuration switch, or dependency is needed.
3. Existing release assembly and Docker input copying now include `runtime/image-worker.cjs`. Verify the actual Linux release contains that file, the existing Sharp/native libvips dependencies, and a writable local temporary directory. No production artifact was built as part of this work.
4. Qualify the **actual App Service SKU/container** before enabling the 64 MiB upload path: run a 29.56 MB 1800×2737 RGB16 TIFF and a valid near-64 MiB fixture, photographic and detail-heavy inputs, transparency, CMYK/orientation, animation, and rejection fixtures. Measure whole-site baseline/peak RSS, worker native peak, CPU/time, temporary disk, and public-request latency during one job. Exercise a simultaneous second upload (429), worker deadline/RSS kill, interrupted body/storage operations, and retry. Confirm no container restart/OOM, no sustained visitor latency regression, no partial immutable response, and sufficient margin over measured peaks. Local Windows qualification cannot establish Linux/App Service capacity. If margin or response deadlines fail, lower the raw/decoded admission limits together before release rather than add concurrency.
5. Check ingress/proxy request size and timeout allowances for a streamed 64 MiB body plus processing, without changing production during this local task. The application cannot raise platform limits. Confirm that connection interruption leaves recoverable state and private staging is eventually cleaned.
6. Verify authenticated upload/original/retry and both exact HTTPS origins, invalid/missing origins, actual-byte limits, manifest-only delivery, cache headers/304, server-rendered responsive candidates, mobile/tablet/desktop layouts, high-DPR cover text, and existing media URLs before and after one controlled backfill batch. Review representative real book text and scientific graphs visually; synthetic pixel checks do not establish quality for all real artwork.
7. Roll out new uploads first, then process existing rows in small resumable batches. Preserve originals and all published v1 blobs. A rollback to older code after accepting TIFF would serve raw TIFF at its URL; keep compatible delivery routes or roll forward. Do not blindly roll back the delivery code or drop additive columns after TIFF publication.

## Targeted local verification

`tests/image-processing.test.ts` covers image decoding/quality, streaming/security limits, process admission, cancellation, deadline termination, cleanup, and render-time sanitization. `tests/bounded-upload.test.ts` retains the existing origin/multipart regression coverage. `tests/image-pipeline-local.ts` is restricted to local SQL/Azurite and creates/removes only its own synthetic media; it exercises HTTP upload, byte-identical original access, immutable delivery/304, legacy processing, resume, and browser layouts. Existing database content fingerprints are compared before and after verification. Test images and screenshots stay in ignored `apps/web/private/image-pipeline`.

Measured on this Windows workstation: the synthetic 1800×2737 RGB16 TIFF was 29,559,910 bytes; all five lossless rendition files totaled 94,298 bytes, and its native-size normalized pixels matched exactly. Worker peak RSS across runs was approximately 178–201 MiB. A valid 66,000,398-byte TIFF completed at approximately 118–123 MiB worker RSS. Worker runs took approximately 5–18 seconds depending on concurrent workstation load. Resource admission also returned 503 during a heavily loaded local verification run; the subsequent isolated HTTP/browser run passed. These simple synthetic images demonstrate mechanics and limits, not expected compression ratios for real covers or a production capacity guarantee.

Local results: 16 worker/upload regression checks plus the structured-reference lookup regression passed. HTTP/browser verification passed at 390, 768, and 1440 CSS pixels and mobile DPR 3, including structured figures, preserved-layout uploads, and unchanged static Next image delivery. Original pre-migration content fingerprints matched after synthetic test cleanup. TypeScript and targeted lint checks were run without a production build. The worker packaging allowlist was checked using a small fixture, not a production artifact.
