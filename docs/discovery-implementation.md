# Approved local discovery and publishing implementation — 13 December 2026

This is an undeployed development checkpoint on `reconcile/azure-sql-blob`, above startup hotfix `0d726aa6e660f7485dcb7fa501a797216e18ddb2`. No production build, commit, push, deployment, production migration, Azure change or external analytics/IndexNow activation is authorized or performed here.

## Implementation

| Area | Source and behavior |
| --- | --- |
| Canonical origin | `src/proxy.ts`, `lib/seo/public-content.ts`: permanent public GET/HEAD redirects to HTTPS www, retaining path/query. Administration, APIs, uploads, OAuth, worker and health requests retain their original origin behavior. The actual approved host and Azure TLS marker are used; forwarded hosts never establish trust. |
| Indexability | Shared published descriptors, metadata, sitemap and transactional notifications. Legacy same-site canonical overrides are normalized; foreign/private overrides fall back to the public self URL. Manual exclusions remain publicly readable but leave indexable inventory. Public media and renditions have specific crawl exceptions; private originals remain authenticated. |
| Categories | Additive identities/aliases, Georgian names, ordering, active/public/indexable controls, optional descriptions and SEO. `/blog/category/{slug}` avoids article collisions. Empty categories are not exposed. Public navigation may omit descriptions; indexing requires explanatory text and canonical indexable published articles. Categories containing only excluded articles remain readable but automatically noindex. Rename/reclaim resolves directly to identity without redirect chains. Retirement preserves article revisions/assignments. No inaccurate automatic reassignment. |
| Tags | Internal normalized identities, searchable/create-in-editor UI, central rename and merge. Old revision IDs resolve through bounded, cycle-checked merge chains. Related selection uses categories and resolved tags, preserving existing manual presentation controls. No public tag pages or chips. |
| Contributors | Separate from authentication/permissions. Existing teachers receive reusable identities; no invented biographies or credentials. Explicit author/translator/editor/reviewer attribution is rendered and linked in JSON-LD. Teacher attribution uses About anchors. Book original-publication and Georgian digital-edition text are separate; no ISBN/publisher inference. |
| Chapters | The public header query loads TOC metadata, not full-book bodies. Each direct route renders one published chapter, with its own descriptor and canonical. Adjacent published chapters load through a read-only endpoint near boundaries; distant sheets become measured placeholders. Real TOC/previous/next anchors work without enhancement. Preferences, page restoration, copy deterrence and inline media remain. Progress uses chapter position/fraction. Dark reader background is exactly `#241c28` on every viewport; normal/sepia/internal preference keys remain unchanged. |
| Automatic metadata | Shared content descriptors with small static/article/book/chapter/category adapters. Existing manual overrides are retained. Summaries use approved metadata or deterministic published-text extracts. Admin previews are approximate and do not promise search appearance. Public dates change for material publication changes; draft changes, normalized unchanged saves and rendition processing do not refresh them. Missing historical dates are omitted. |
| Structured data | Stable Organization/WebSite/WebPage/AboutPage/CollectionPage/Person/Article/Book/Chapter graph identities, factual contributor roles and parent-book/category relationships. No unsupported rating, medical, research or AI-specific authority claims. No breadcrumb markup without an actual visible breadcrumb. Founder status/biographies require verified owner information; controller identity alone does not prove founder status. |
| Sitemap | Same public eligibility adapters cover landings, canonical published articles/books/chapters and nonempty public categories. No aliases, drafts, private previews, noindex or foreign-canonical entries. Sequential chapter validation reuses each book header and releases bodies one at a time. Publication and deletion affect inventory automatically. Local/unapproved hosts remain crawl-disabled. |
| IndexNow | Exact UTF-8 public verification file `fe7950faacb748029a366906f43b221b.txt`. SQL transactional coalescing outbox preserves old/removal URLs and generations. Single batch of at most 50, 5-second transport timeout, bounded exponential retry/Retry-After, six-attempt ceiling, leases and permanent/exhausted failure states. Private URLs cannot be submitted. Existing minute WebJob invokes a separate HMAC-scoped endpoint independently of email feature switches/failures; no startup/readiness dependency. |
| Analytics | Existing ID `G-6CXE9788B9`; Basic Consent Mode. No Google tag, preconnect, analytics cookie or event before affirmative, valid consent in an approved context. Advertising consent remains denied. Explicit views are deduplicated across navigation and reader URL synchronization; background chapter requests never emit views. Success events are called only after confirmed server responses, checked against current consent/context, and carry no form/registration identifiers. |

The migration `20261213000000_discovery_foundation` is additive: nullable public dates, categories/aliases, internal tags, contributor identities and a URL-only outbox. It reconciles existing category labels without altering revisions, preserves existing media references, and initializes only the four approved educational directions plus actual existing teacher names. It does not seed books, registrations or educational claims. Local deployment followed a verified native SQL backup; production remains untouched. Nullable teacher uniqueness uses SQL Server's filtered unique index, rather than a unique constraint that would reject multiple NULL teacher links.

Prepared least-privilege grants: `scripts/release/discovery-runtime-grants.sql`. Run only after separately approved production migrations, using the existing owner operator. No new identity, authentication permission, table DDL or migration-history access is granted to runtime. Existing public-date columns rely on existing scoped publishing-table write permissions.

## Consent and activation gates

The local preview is http://localhost:31997/discovery-review . Actual public/admin layouts remain available at `/blog`, `/books` and `/admin/taxonomy`. The preview is development-only and returns 404 in production. Screenshots/results are private under `apps/web/private/discovery-review/`.

Both acceptance and rejection last six calendar months in first-party browser storage. Expiry/material version changes prompt again. A persistent privacy-settings control supports withdrawal, immediate disabling/cookie removal and a clean reload when a tag had loaded. Cross-tab changes and loading races are handled. Failure to persist consent leaves analytics off. With activation disabled, the public settings panel reports analytics disabled and does **not** collect advance consent against unpublished wording.

Analytics requires all of:

- Production runtime, HTTPS canonical www host, no query/hash, and explicit `ANALYTICS_ENABLED=true` **and** `ANALYTICS_ACTIVATION_APPROVED=true`.
- Owner-approved consent wording and the finalized shared policy. The unpublished Georgian proposal is [analytics-privacy-policy-draft.ka.md](analytics-privacy-policy-draft.ka.md); existing standalone and modal policy versions still read their unchanged shared source.
- An explicitly reviewed JSON array `ANALYTICS_REVIEWED_PATHS`. Its default is empty. Health/sensitive, admin, private, preview, local/test and unapproved contexts are excluded. Sanitized event names alone do not establish policy compliance.
- A separately reviewed `ANALYTICS_CONVERSION_PATHS` subset. No pre-consent conversion is buffered or replayed, no failed submission is tracked, and no receipt/form data is sent.
- Saved GA4 privacy/retention settings checked at activation, internal-traffic identification/filter testing, and payload validation. Disable the enhanced-measurement browser-history pageview mechanism, retaining `send_page_view:false`. Keep safe approved measurement settings; outbound/download/search/form/video automatic parameters require targeted safety verification or disabling before activation. Scroll can remain only in reviewed contexts with verified safe payloads. Do not blindly retain automatic events carrying sensitive destination/query/title parameters.
- Keep the Google User Data Collection Acknowledgement unaccepted until the established disclosure, rights and activation gates pass. No external account settings changed here.

Leaving a reviewed context after tag load forces a clean page load so a loaded third-party tag cannot remain active in a protected context. Reader views use the actually visible chapter URL, never prefetched data. Google tag requests use no-referrer; controlled event/config location/title/referrer values omit queries, fragments and personal data. Real Google-network payload qualification remains an activation-stage check, with no production activation implied by local mocked-transport tests.

Form contexts require separate review through the conversion-path allowlist, including a registration dialog over an otherwise approved page. Closed dialogs do not count as active form contexts. If a tag has already been requested and an unreviewed registration dialog is opened, the existing standalone meeting page becomes the safe navigation fallback after disabling analytics. The registration functionality remains available. This conditional analytics-activation behavior and actual automatic-event payloads must be reviewed before enabling production analytics. Query/hash changes also stop the runtime. A settings request made before consent-component hydration is retained until its listener mounts.

IndexNow requires both `INDEXNOW_ENABLED=true` and `INDEXNOW_ACTIVATION_APPROVED=true`; defaults remain off. At the approved release: apply additive migrations/grants, deploy the one consolidated qualified artifact, verify the exact public key and authenticated isolated processor, then enable only the separately approved activation. After successful verification, submit **one deduplicated eligible initial inventory**. Never replay the whole site on every minute tick or couple remote failures to publishing/privacy startup. Existing pending jobs coalesce by URL; generations prevent old acknowledgements from deleting newer changes.

## Crawler evidence and limitations

Official guidance checked 13 December 2026:

- [OpenAI crawler controls](https://developers.openai.com/api/docs/bots): search/user-requested access is separate from GPTBot training.
- [Google Extended](https://developers.google.com/crawling/docs/google-extended) and [shared AI training control](https://developers.google.com/search/blog/2026/10/ai-training-control): Google-Extended couples Gemini training and grounding. Explicitly allow it to preserve the approved grounding access; this is **not** a claim of an independent Google training opt-out. The shared training restriction must not accidentally imply Google-Extended denial.
- [Microsoft's new preferences](https://www2.bing.com/webmasters/help/new-ai-preferences-2t1cc16d): shared training preference begins to apply as crawled from **1 February 2027**. Review before that date. No NoArchive/NoCache grounding restriction is introduced; the March transition is relevant only if existing grounding restrictions are intended.
- [Anthropic controls](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler): dedicated training crawler is restricted while documented search/user agents retain public access.
- [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers): documented search/user access retained; user-requested fetch behavior is not an access-control promise.
- [Applebot](https://support.apple.com/en-gb/119829): Applebot-Extended training restriction is independent of ordinary search access.
- [Google Basic Consent Mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic), [controlled pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views), and [sensitive information guidance](https://support.google.com/analytics/answer/13297105): block tag loading until consent and review content context as well as payload fields.

Every explicit search/user/grounding robots group repeats private-path restrictions; training groups disallow all. The shared `__usage_ai-training` preference has provider-specific rollout dates and is not universal enforcement. Robots are discovery preferences, never authorization. No mandatory llms.txt, paid service, AI-only duplicate page or speculative schema is added.

## Qualification and release boundaries

New focused tests live in `tests/discovery.test.ts`, `tests/analytics-runtime.test.ts`, and `tests/discovery-local.ts`. The local integration test asserts local SQL host/port and disabled IndexNow, uses temporary records, and restores affected pre-existing outbox rows. It never seeds or resets the application's database. Existing media/cancellation/Workspace qualification evidence is retained rather than rerun.

Recorded qualification:

| Check | Evidence/result |
| --- | --- |
| Pure/runtime/isolated scheduler checks | **13 passed**, including transient/permanent/exhausted IndexNow responses, generation-safe acknowledgement, separate HMAC scopes, IndexNow with email disabled, and failure isolation. Mocked analytics covers denial/acceptance, safe payloads, view deduplication/history, unreviewed form contexts and late-load withdrawal. |
| Local SQL and reader/viewport integration | Published/draft isolation, unchanged-save dates, alias reclaim/collision guards, tag merge/recommendations, noindex/empty/unpublished sitemap lifecycle, deletion/removal capture, direct one-body SSR, continuous forward/backward visible URLs and exact dark colors passed. Storage-only checks were reused after notification changes without repeating browser/media/cancellation suites. |
| Authenticated editor checks | **3 passed**: real category form submission, inline tag creation without article publication, authenticated/no-store editorial options and anonymous denial. Temporary records were removed. |
| Consent browser checks | **3 passed**: acceptance/withdrawal across real tabs, expiry/rejection, material-version renewal; zero analytics requests throughout. Both consent buttons and responsive layouts were also checked at 390, 820 and 1440 pixels. |
| Schema.org | Representative actual published Article plus Organization/WebSite: **0 errors, 0 warnings**. Book/Chapter structural fixtures and actual AboutPage/CollectionPage descriptors: **0 errors, 0 warnings**. No existing published local book was available for the second group, so clearly identified test-only fixtures omitted authors, rights and publication dates; they were never published or migrated into content. |
| Google Rich Results | Attempted code validation of the public Article graph. The service returned **“Something went wrong / Log in and try again.”** No pass is claimed. Complete this targeted external check in an available owner session before the final release; do not substitute validation of the older deployed markup. |
| Preservation | All **757** baseline source paths remain present; deployed hotfix instrumentation, privacy startup/maintenance, readiness route and startup test match their baseline bytes. HEAD remains `0d726aa6e660f7485dcb7fa501a797216e18ddb2`, the existing branch is retained, and nothing is staged/committed/pushed. Unrelated media, cancellation, release-script and UI work remains pending. |

Owner continuation checkpoint (13 December): category colors, rounded controls,
active styling and category/tag architecture are approved. The banner uses the
owner's exact Georgian title/body, policy link and `არ ვეთანხმები` / `ვეთანხმები`
buttons with identical styling. Only presentation changed; the qualified six-month
consent mechanism is retained. Review labels were removed from the public banner
and both legal interfaces; modal close controls remain and header spacing is
reduced. Shared legal source texts, including website descriptions, are unchanged.
The policy draft lists exact section additions/replacements and stays unpublished
pending approval, retention verification and provider/transfer facts.

The interrupted storage investigation is isolated, not declared permanently fixed:
all **11** sequential checks passed after a test-client `SELECT 1` preflight.
The preceding concurrent run returned `ENOTBEGUN` at `tx.articleCategory.update`
after earlier awaited queries in the callback. Installed adapter 7.10.1 awaits
`tx.begin()` before returning the transaction; installed mssql reports this code
when `_acquiredConnection` is absent. This is a real failed transaction, but the
evidence does not prove an application logic defect or identify why the connection
was lost. Expiry/rollback under local contention remains unconfirmed. No automatic
transaction retries, global timeout/pool changes or dependency changes were added.
Retain targeted transaction/resource qualification as a release gate.

Page-specific JSON-LD belongs to the individual route, with a shared static-page
wrapper; Organization/WebSite nodes are shared. The actual blog-to-books client
navigation now passes in a fresh session: destination metadata/graph are present
and the previous blog graph is absent. An earlier 60-second assertion timeout was
not reproduced; no additional workaround was added. Canonical redirects passed
over local HTTP with explicit Host headers (Node fetch does not preserve a custom
Host for this probe). Readiness and disabled-analytics settings checks passed.
Google Rich Results was not retried after its service/login failure. Previously
passed unrelated tests and reader/consent qualification were not rerun.

Final owner-directed checks passed against the HMR server: exact consent text,
equal buttons, both legal modal close controls and standalone label removal, with
zero analytics requests. Actual article-list category placement and populated
navigation passed at **390/820/1440 px**, including mobile wrapping/no horizontal
overflow and the selected category's active styling after a real link click.
Fixtures were local-only and noindex; they were removed and touched outbox rows
restored. No existing content categorization was changed. The first category click
exceeded a 30-second test deadline because dev compilation took 27.8 seconds of
the 31.0-second successful response. Only that unfinished check was repeated with
a suitable dev deadline and passed. Final `tsc --noEmit` and `git diff --check`
(recognizing Windows CRLF endings) passed. All 757 baseline files are present;
the five hotfix files and both shared legal source files match their baseline
hashes, HEAD/branch are unchanged, and nothing is staged.

The final source/type/runtime evidence and local database backup checkpoint are protected under `%LOCALAPPDATA%/learnTM/prelaunch/seo-implementation-20261213/`; screenshots are under the ignored local `private/discovery-review/` directory. These are not release inputs. The local host development server stays available with HMR at port 31997.

The consolidated release still requires remaining owner policy/factual-content review, the existing frozen-input release process and **one** qualified artifact after separate authorization. B1 resource qualification must include startup/privacy preflight, first homepage, sequential sitemap inventory, reader boundary reads, ordinary worker activity, image processing/uploads and memory headroom. Use current production baselines and conservative image limits/offline handling; do not upgrade tiers or perform production load tests. Preserve originals, immutable media URLs, controlled/resumable backfill, ledger, registration/delivery/Calendar integrity and compatible application rollback. Do not restore an old database over the independent erasure ledger.

Search Console/Bing reporting, field CWV, search/AI citations, free reporting/Bing feasibility, dashboards after real data, editorial policy, future professional/tag pages, teacher accounts, campaign-only Meta/advertising, Microsoft February follow-up, December 30 recovery/DMARC reviews, startup latency/readiness follow-up and final separately approved build/deployment optimization remain pending under the action plan.
