# Hero image loading investigation — 4 December 2026

## Additional local static-image improvements — 18 December 2026

The previous production measurements identified the remaining full-size home
and library transfers and the later performance review identified oversized
article-card photography and first-variant runtime optimizer waits. The
local continuation retains all 148 existing original and prepared image files
byte-for-byte.

Prepared high-quality WebP files now serve the three photographs shared by
the home benefit carousel, latest articles, blog list and article heroes.
The existing hero manifest is also reused for smaller benefit illustrations.
Inactive benefit tabs no longer mount image elements until selected. The
library uses responsive static renditions with its centered cover crop and
high initial fetch priority. The homepage and two decorative backgrounds
use full-resolution quality-95 WebPs. The content-hashed URLs use the
established immutable production cache behavior.

| Image | Previous bytes | Prepared bytes |
| --- | ---: | ---: |
| Home (native dimensions) | 1,312,786 | 154,096 |
| Library (desktop and tested mobile candidate) | 2,960,285 | 495,312 |
| Heart photograph (previous original, desktop card candidate) | 1,410,145 | 12,178 |
| Heart photograph (mobile card candidate) | 1,410,145 | 96,420 |
| Transition background | 2,085,613 | 603,818 |
| Testimonial background | 2,075,608 | 656,336 |

The three photo sets and library preserve quality 90. The new backgrounds
are lossy high-fidelity alternatives, with the lossless home rendering and
all original files retained. Decoded PSNR comparisons for the home and
1920-wide library candidates were 45.16 and 42.79 dB respectively, against
the original at corresponding dimensions.

The running host development site passed focused desktop (1440 px, DPR 1)
and mobile (390 px, DPR 3) checks of the homepage, tab switching, library,
blog and article. Additional benefits and brain-function checks confirmed
reused and new hashed assets. The changed TypeScript files passed validation.
Production cache headers and timings remain to be verified in a future release.
The qualified media worker source hashes remain unchanged.

Regenerate these additional assets from the retained originals with
`node scripts/images/prepare-static-images.mjs`. The prior hero generator
and its output remain available independently. No production build or
deployment was performed.

Implementation approved and deployed. The investigation measured production
read-only; release deployment and production-after evidence are recorded below.
Existing Azure configuration and security boundaries are retained.

## Production findings

Chrome desktop (1440 × 900, DPR 1) and mobile (390 × 844, DPR 3), unthrottled,
fresh browser contexts followed by real menu navigation and repeat navigation:

- The home CSS background is a 1672 × 941 PNG, 1,937,608 bytes, with
  `public, max-age=0`. Discovery occurred 1.94–3.06 seconds after navigation;
  Chrome started the request at Low priority. Hero readiness was 2.87–4.81 seconds.
- The books CSS background also starts at Low priority, with `max-age=0`, and
  transfers the original 2,960,285-byte JPEG. Its production image request took
  672 ms desktop and 4,913 ms mobile in the additional focused sample.
- Other measured heroes use `sizes="100vw"`, quality 90 and Next's standard
  device widths. Chrome selected 1920 desktop and 1200 mobile. Requests started
  at Low priority despite the existing preload props.
- Cold mobile optimizer responses took 2.47–4.70 seconds to first byte, versus
  approximately 0.10–0.30 seconds for measured production cache hits.
- The desktop health hero returned the original 4000 × 2670 JPEG (4,135,636
  bytes) from a Next optimizer cache HIT. Its MIME type, original length and
  upstream-derived ETag match Next's error fallback, rather than a WebP transform.
  The intended 1920-wide quality-90 WebP is 360,924 bytes (91.3% smaller).
- Installed Next 16.4.6 catches transform failures, serves the original and caches
  it for at least the default 14,400 seconds. It has a seven-second Sharp timeout;
  the historical exception is not retained in the served response. A timeout or
  resource-pressure cause cannot be established from this evidence.
- Optimized images have `Vary: Accept` and
  `public, must-revalidate, max-age=14400`. Their width/quality/format cache entries
  are separate. Browser-cached return navigation reused images without another
  image request and completed in approximately 119–121 ms. Cached hard loads
  transferred no image body.
- The measured menu navigations did not reload the document. Route/RSC arrival
  and rendering delayed image discovery separately (up to 6.04 seconds in one cold
  navigation). This change removes the image-processing wait and low initial
  priority; it does not claim to eliminate all route/rendering latency.

## Local fix

- Serve prepared, content-hashed WebPs for the eleven existing static Next hero
  sources. Preserve their existing qualities (75 or 90), all eight Next device
  widths, `sizes`, original sources, CSS, cropping and overlays. Deduplicate
  widths above a source's intrinsic resolution, as Next already does.
- Keep derivatives in source so releases need no runtime prewarming, optimizer
  cache shipping or new build/install steps. The 85 intentional image assets
  occupy 13,556,656 bytes, including the home image.
- Use eager loading and explicit High fetch priority instead of preload alone.
  Non-hero images and dynamic media retain normal Next handling.
- Replace only the home's CSS image URL and explicitly preload the hashed asset.
  Its 1,312,786-byte lossless WebP preserves native resolution and decoded source
  pixels; payload decreases 32.2%. The mobile gradient stays in place.
- Static imports use Next's hashed `/_next/static/media/` URLs. Installed Next's
  production server gives these `public, max-age=31536000, immutable`. Development
  deliberately revalidates them. Production headers for this new release remain
  subject to deployment approval and subsequent verification.
- The books hero now uses a High-priority static import of its original JPEG.
  Its original bytes, resolution and centered cover crop remain unchanged; it
  benefits from earlier discovery and immutable production caching. Its first
  uncached transfer remains 2.96 MB to avoid altering the original image quality.

Regenerate after changing a listed hero source:

```powershell
node scripts/images/prepare-hero-images.mjs
```

Use the repository's qualified Node/Sharp versions. The generator does not
rewrite original images or application content. Article/upload image pipelines
were not changed.

## Local before/after measurements

Same host development server and browser settings; routes compiled before each
run. Single unthrottled passes, not a statistical benchmark or production-after
measurement. Readiness includes route/rendering time and image completion.

| Mobile client navigation | Before readiness | After readiness | Image TTFB before → after |
| --- | ---: | ---: | ---: |
| Stress | 1,215 ms | 294 ms | 1,008 → 4 ms |
| Brain | 1,811 ms | 391 ms | 1,000 → 4 ms |
| Health | 1,109 ms | 210 ms | 730 → 4 ms |
| Peace | 938 ms | 238 ms | 672 → 3 ms |

Desktop home readiness: 3,187 → 1,809 ms; mobile home: 1,975 → 1,662 ms.
Desktop internal pages with already warm server optimizer entries improved less:
Stress 1,129 → 506 ms; Brain 426 → 406 ms; Health 381 → 334 ms; Peace 316 → 268 ms.
Warm client returns remained free of image network requests. Development cached
hard loads revalidated (304) without retransferring image bodies.

The internal image payloads are unchanged from successful optimization at the
same width/quality. All measured new hero requests began at High priority and
used static assets, bypassing runtime transforms and their fallback cache.

## Evidence and verification

Protected local evidence: `%LOCALAPPDATA%\learnTM\prelaunch\hero-loading-20261204`.
Includes production and local CDP/resource timings, screenshots, image quality
verification, geometry/pixel comparisons and additional responsive hero checks.

- Eight sampled derivatives (four heroes × two selected widths) are byte-for-byte
  identical to the installed Next encoder's output.
- Home decoded source pixels match. All measured hero boxes and positions match.
  Internal desktop screenshot hero crops are pixel-identical; mobile crops differ
  by at most one channel level. The final home keeps its CSS background and is
  pixel-identical on desktop, differing by at most one channel level on mobile.
  Books hero crops are pixel-identical on both viewports, and the served JPEG
  matches the original file byte-for-byte.
- Local browser checks confirm actual updated pages, High priority, responsive
  source selection, successful client navigation and browser-cache reuse.
- Fourteen additional checks cover the seven other static Next hero pages at
  desktop/mobile sizes: successful image loading, High priority, no page errors
  and no horizontal overflow.
- TypeScript, targeted ESLint and `git diff --check` pass. No production build,
  deployment, dependency upgrade or unrelated qualification suite was run.

Local SQL port 1434 was unavailable because Windows excluded ports 1391–1490.
A private Compose override maps the same persistent SQL volume to host port
15434; the development process alone uses the matching connection URL. No
credentials, repository environment settings, database contents or global PATH
were changed. The normal repository startup script remains unchanged.
While that Windows reservation persists, the private `start-local.ps1` in the
evidence directory restarts the same host development workflow with this port
override. Local preview: `http://localhost:31997`.

Reference: [Next.js Image documentation](https://nextjs.org/docs/app/api-reference/components/image).
Runtime behavior above was checked against the installed version's implementation.

## Production release and acceptance — 4–5 December 2026

Application commit `9894033ba0bd06d9c306960672f4129a9a34e141` was pushed to
`reconcile/azure-sql-blob`. Verification-only CI
[47407703283](https://github.com/avtokakhiani/transcendental-meditation/actions/runs/47407703283)
passed. Workflow deployment/migration steps remain absent and Vercel branch
deployment suppression remains enabled.

The established allowlisted Linux build reused the qualified base image and
unchanged dependencies. All 102 changed application source/asset files matched
the build context, all 85 prepared images were found in the package with matching
hashes, and the original books JPEG was preserved. Standalone packaging, private
file/known-secret scanning, native-runtime checks and ZIP integrity passed.
An isolated network-disabled server verified ten database-independent hero routes
plus the home asset; database-backed pages were verified live.

- Azure standalone ZIP: **189,832,394 bytes**, **13,768 files**.
- ZIP SHA-256: `098f83fe2791b42e3ba26776f05f72629c631dd6ab37ed98c33bfafab00d1830`.
- Manifest SHA-256: `1c42b5012192be7122fb99ae4f6f22a4f075d88c421c1611aa6cc50e0e94e3ca`.
- Successful OneDeploy: `bbd6efef-6d1a-4358-8e94-6edeaf93fa02`.
- All 13,768 deployed files verified, including 2,794 root dependencies in
  Azure's optimized archive. The established checksum synchronization corrected
  72 stale Next files before the explicit restart. No application/data changes
  were made to resolve delivery.

The local CLI waited without returning after Azure had completed deployment.
It was stopped only after authoritative deployment success and full payload
verification; no second upload was submitted. During restart, Azure kept the old
container serving while the replacement warmed for about three minutes. A browser
check in that transition saw old markup with new CSS and a missing home image.
After logs confirmed replacement startup and old-container shutdown, the public
HTML contained the new asset and style. The affected measurement was resumed;
no code change, additional deployment or second restart was needed. Health alone
during overlapping container warm-up is insufficient proof of the new build.

### Actual production before/after

Same Chrome viewport/DPR and menu-navigation harness, fresh browser contexts,
single unthrottled passes. Timings include route/rendering and image completion,
so network and RSC timing can vary. The mobile continuation waits for hydration
before opening the menu; completed desktop and home measurements were retained.

| Hero | Desktop before → after | Mobile before → after |
| --- | ---: | ---: |
| Home, hard first load | 4,806 → 2,168 ms | 2,872 → 1,313 ms |
| Stress, first visit | 2,995 → 2,818 ms | 10,778 → 637 ms |
| Brain, first visit | 674 → 1,029 ms | 479 → 742 ms* |
| Health, first visit | 3,093 → 756 ms | 3,024 → 728 ms |
| Peace, first visit | 495 → 1,299 ms | 3,030 → 394 ms |

*The original mobile brain image was already fetched by the home page, so its
baseline is not a cold-image comparison. Already-warm desktop Brain/Peace samples
were slower after release: most of their additional time preceded image request
discovery (530 → 797 ms and 281 → 1,024 ms). These results do not establish a
uniform navigation-speed improvement; unchanged route/RSC work remains separate.

The cold mobile optimizer waits of 2,472–4,704 ms are replaced by static-image
response waits of **90–178 ms**. Every measured new hero request begins at High
priority with `public, max-age=31536000, immutable`. Home discovery improves from
3,056 → 645 ms desktop and 1,938 → 581 ms mobile. Home payload decreases 32.2%;
the desktop health payload decreases 4,135,636 → 360,924 bytes (91.3%). Other
internal image payloads match successful optimization at the original settings.

Cached returns make no image request (105 ms desktop, 180 ms mobile). Cached hard
loads transfer zero image bytes (428/394 ms page readiness). All measured client
navigations avoid document reloads; hero rectangles, positioning and responsive
sizes match the captured production baseline.

Books now starts at High priority with immutable caching and retains its original
JPEG bytes. Its image-request duration was 672 → 1,477 ms desktop and
4,913 → 1,160 ms mobile; the desktop sample was slower, and its first transfer
remains 2.96 MB by design. Additional live responsive route and CSS-hero navigation
checks are retained with the production evidence.

The active replacement's dependency health passed. All 28 application settings
match their pre-release fingerprints, and full web/authentication configuration,
identity, TLS bindings, networking restrictions and native Health Check remain
unchanged. No SQL writes, migrations, Blob/ledger mutations, DNS/configuration
changes, dependency upgrades or new Azure resources were performed. Existing
local data and recovery artifacts remain preserved.

Protected release evidence and rollback instructions are in
`hero-loading-20261204/release` under the evidence directory above. The previous
production ZIP checksum was reverified and remains available for code-only
rollback; no database restore would be required. The Docker image is a local
build/qualification vehicle, not a deployed custom runtime container.
