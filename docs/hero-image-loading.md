# Hero image loading investigation — 4 December 2026

Implementation approved for release. The investigation measured production
read-only; release deployment and production-after evidence are recorded below
when complete. Existing Azure configuration and security boundaries are retained.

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
