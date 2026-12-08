# ტრანსცენდენტული მედიტაცია

Georgian-language site: landing page, blog, and books read online page by page, with an admin panel for editors.

Same architecture as `realtor-crm`: pnpm monorepo, Next.js 16 (App Router) + Tailwind v4, Prisma on SQL Server
(Azure SQL in production, Docker locally), Azure Blob Storage for uploaded images (Azurite locally).

```
apps/web                Next.js app
  prisma/               schema, migrations, create-only administrator bootstrap
  src/app/(site)        public pages: /, /blog, /blog/[slug], /books, /books/[slug]
  src/app/(reader)      immersive reader: /books/[slug]/[page]
  src/app/admin         admin panel: /admin/login, posts, books + pages, media
  src/app/api           /api/media/[id] (public images), /api/admin/media (upload)
  src/server            env-agnostic services (no Next imports), auth, db, blob storage
packages/shared         slugify (Georgian → Latin), date/excerpt helpers, zod input schemas
```

## Local development

### Run everything with Docker (including Windows)

Start Docker Desktop using Linux containers, then run from the repository root:

```sh
docker compose up -d --build
```

Open http://localhost:31997. The first start downloads the images, builds the app,
and applies database migrations. Startup never seeds accounts or editorial content.
On an empty database, explicitly create the initial administrator using a password
supplied through your environment (do not put the password in the command):

```sh
docker compose run --rm -e SEED_ADMIN_PASSWORD migrate pnpm exec prisma db seed
```

Sign in with username `admin` and your chosen password. An existing `admin` account
is left completely unchanged. Node and pnpm are provided by the containers;
installing them on the host is optional for this Docker workflow.

```sh
docker compose ps -a            # container status; migrate should exit with code 0
docker compose logs -f web migrate
docker compose stop            # stop, keeping containers and data
docker compose start           # start the existing containers again
```

Database and uploaded files persist in Docker volumes. Docker startup and schema
migrations do not populate or overwrite editorial content. Extra data from another
laptop needs a database and storage export from that laptop; Git does not contain
the database's published posts or books. A database reset requires restoring real
content from backup; running the seed cannot restore it.

### Run the development server on the host

Requires Node **24.23.0** (see `.node-version`), pnpm **12.25.1**, and Docker Desktop
(with Rosetta enabled on Apple Silicon). Select Node in your own shell before
installing dependencies; the startup script does not replace a host installation.
On Windows it uses the verified portable runtime under
`%LOCALAPPDATA%\learnTM\runtimes\node-v24.23.0-win-x64`, or a verified directory
supplied with `-NodeDirectory` (also supported through `LEARNTM_NODE_DIR`).
Runtime selection changes PATH only within the startup process.

On Windows, after installing dependencies and configuring `apps/web/.env`, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
```

This starts SQL Server and Azurite in Docker, stops the Docker web server to free
port 31997, and runs Next.js locally with automatic updates when source files change.
Open http://localhost:31997. Keep the terminal open; press Ctrl+C to stop Next.js.

For isolated publishing/registration browser qualification, stop the normal preview
and run `node scripts/qualification/start-browser-server.mjs <fixture-env-file>`
with the qualified Node runtime. The environment file must name a disposable
loopback SQL restore, Azurite container and separate privacy directory. This serves
repository source on port 31998 using normal Next.js development mode; run browser
suites serially and keep release builds separate. Do not copy `node_modules` into
a second development workspace or use original data for these mutation tests.
Existing database content and media are preserved; the script does not run the seed.

```bash
pnpm install
cp .env.example apps/web/.env     # then set AUTH_SECRET: openssl rand -base64 32
pnpm db:up                        # SQL Server on :1434, Azurite on :10010
pnpm --filter @tm/web prisma:deploy
pnpm db:seed                      # explicit initial admin creation only; existing accounts/content unchanged
pnpm dev                          # http://localhost:31997
```

Admin panel: http://localhost:31997/admin, user `admin`, password = `SEED_ADMIN_PASSWORD` from `.env`.

The seed never creates posts, books, or book pages and never updates existing records.
The introductory TM page still requires its published database post, so restore that
record from a trusted backup when initializing a replacement database. Keep exports
under the ignored `apps/web/private/backups/` directory, outside public assets.
Run `pnpm --filter @tm/web test:seed` to check migrations, empty-database bootstrap,
and repeated seed execution against a separate temporary SQL database.

Schema changes: edit `apps/web/prisma/schema.prisma`, then `pnpm db:migrate` (creates a migration).

## Content

- Articles use validated, versioned documents and the existing rich-text editor. Book pages support rich HTML and legacy Markdown; HTML is sanitized on save and rendering.
- Images are uploaded from the editor (button, paste or drag-and-drop) and embedded as `/api/media/<id>`.
- Articles and books have private drafts, authenticated previews, explicit publication and revision restoration. Book metadata/order and each chapter have independent revision histories and conflict protection. See [the editorial guide](docs/article-management-guide.md).
- A book is a list of pages with permanent numbered URLs and separately editable reading order; pages with a title form the table of contents. The reader remembers
  font size, theme (light / sepia / dark) and the last page read, in the visitor's browser.
- Media and corporate inquiry administration have search and pagination. Existing media selectors include older assets. Inquiry searches use authenticated POST bodies rather than contact details in URLs.

## Introductory meetings

Manage real meeting schedules and private registrations at `/admin/meetings` after signing in.
Enter dates in Tbilisi time; the database stores UTC instants. Meetings start as private drafts.
Set a format, an in-person location when applicable, an optional capacity and registration deadline,
then choose the open status to publish. Close registration without deleting participant records.
No meeting dates are seeded. An empty schedule displays a Georgian empty state.

Public introductory-meeting links open one shared panel. On `/organizaciebitvis`, existing links
and the corporate inquiry form retain their behavior. `/introductory-meeting` remains a working
standalone version of the same registration interface, including without link interception.

Registration is stored in SQL Server before email delivery. Configure `RESEND_API_KEY`,
`MEETINGS_FROM_EMAIL` (or the existing `CORPORATE_FROM_EMAIL`) and `ADMIN_EMAIL` in local ignored
environment settings or hosting configuration. Use a sender verified with Resend. Never commit
credentials. With email unavailable, registrations still succeed; staff can see pending delivery
and retry unsent messages from the meeting's participant list. Delivery markers and Resend
idempotency keys protect retries; Resend's idempotency window applies. Participant instructions
and online joining links are private and included only in confirmation email.

Apply migrations with `pnpm --filter @tm/web prisma:deploy` and regenerate Prisma before restarting
the host development server after a schema change. No database seed is required.
Run `pnpm --filter @tm/web test:meetings` with the local website running. Storage tests create and
remove a separate temporary SQL database (requiring local database-creation privileges); browser
tests use intercepted fixtures and do not publish schedules, save registrations, or send email.

## Deploying to Azure

Before any public launch, complete [the privacy implementation and launch checklist](docs/privacy-prelaunch.md).
The local policy is pre-launch content; production form submissions are blocked until privacy
practices and required settings are explicitly verified. Verification flags do not configure providers.

Initial Azure provisioning and read-only configuration audits are complete as of
1 December 2026. Subscription `learnTM Production`, resource group
`rg-learntm-prod` (Germany West Central metadata), hosts all application workloads
in **France Central**: `app-learntm-prod` on Linux B1 plan
`ASP-rglearntmprod-a1de` (one instance, Node 22 LTS), SQL server
`sql-learntm-prod` / Basic database `learntm`, private
`stlearntmmedia/media` and `stlearntmstate/privacy-state`, `kv-learntm-prod`
and `vnet-learntm-prod` / `snet-learntm-app`. The state account shares the
application resource group. See the [current checkpoint and decisions](docs/prelaunch-action-plan.md#verified-azure-checkpoint-and-decisions---1-december-2026)
for exact capacity, network restrictions, identity/RBAC, budget and open blockers.
Configuration verification does not prove runtime connectivity or launch readiness.

The audited branch `reconcile/azure-sql-blob` matched remote at
`ad56829ddb502630844745d8d2de7804bff2e48e`; verification-only CI passed. No
unintended deployment was found within GitHub's visibility; complete Vercel/Neon
state remains unverified. The retained Node 22 artifact matches its recorded build
inputs, but is not a qualified Node 24 deployment artifact.

The local runtime worktree now targets **Node.js 24.23.0**, with pnpm 10.15.0,
an exact Docker base digest and verification-only CI reading `.node-version`.
The documentation checkpoint is local commit `9558ff2`; runtime changes remain
uncommitted. Azure and the user's original host development server remain on
Node 22. See the [Node 24 qualification record](docs/prelaunch-action-plan.md#local-node-24-qualification---1-december-2026)
for evidence, compatibility limits, test results and rollback. This local work
does not authorize deployment or an Azure runtime switch.

Current decisions: retain SQL LRS backups (7-day PITR); reconsider GRS during
migration/recovery planning without unapproved tier changes or database recreation.
Keep storage Hot, versioning and seven-day Blob/container soft delete enabled,
access tracking disabled. Create no lifecycle policies, even disabled review
policies, or disposable Storage accounts now. Defer media/ledger version expiry,
log lifecycle and independent backup retention to recovery qualification. Candidate
30-day backup/90-day log periods are not production-policy approvals; bounded
historical retention remains a collection prerequisite. No locks exist; planned
resource-level CanNotDelete locks and their RBAC/secret-boundary prerequisites
are in the action plan. Do not use blanket RG/subscription locks.

`.github/workflows/deploy-web.yml` is **verification only**. It builds allowlisted
inputs, runs tests/lint, verifies the relocated native runtime and scans the exact
release directory/archive. It has no migration or deployment job, cloud secrets,
or write permission. Deployment must be introduced through a separately approved
protected release process. Do not push SQL Server migrations into Vercel/Neon.
Prisma configuration rejects non-SQL Server URLs and Vercel execution; Next also
rejects Vercel builds. These guards do not alter the retained remote deployment.
The root and `apps/web/vercel.json` files explicitly disable automatic Vercel
deployments for `reconcile/azure-sql-blob`, covering either Vercel project root.
Other branches retain their existing behavior; do not merge this branch into main
without a separately reviewed release plan.

Production configuration, supplied securely through App Service/Key Vault:

- `HOSTNAME=0.0.0.0`; use the platform-provided `PORT` and startup command
  `node apps/web/server.js` from the release root. Keep build automation disabled.

- `DATABASE_URL`: App Service uses its system-assigned Managed Identity:
  `sqlserver://sql-learntm-prod.database.windows.net:1433;database=learntm;schema=dbo;authentication=ActiveDirectoryManagedIdentity;encrypt=true;trustServerCertificate=false`.
  This URL contains no secret; no runtime SQL-password Key Vault reference is needed.
  The MSSQL driver acquires tokens for new connections; pool max 5/min 0 and
  existing timeouts are retained. Local development keeps its contained SQL-user
  URL. App Service refuses SQL passwords, local hosts and certificate bypasses.
  The separate `learntm_migrator` uses the locally qualified contained-user grants
  and operator-only credential custody in `kv-learntm-ops`; the application must
  have neither network access nor secret-read RBAC there. Prisma `migrate deploy`
  does not inherit the runtime adapter's Entra support. Use the authorized operator
  process with an ephemeral migration URL; never put it in app settings or CI.
  Production provisioning status and evidence are in the action plan. Preserve the original seven
  migrations; never run `migrate reset`, `db push` or seed as a recovery operation.
- `AUTH_SECRET`: unique secret. Existing content and accounts must be imported and
  verified; initialization is not a substitute for restoration.
- `SITE_URL`: the verified HTTPS origin. It supplies root `metadataBase` for the
  existing relative canonical/social URLs. Production defaults to the existing
  `https://www.learntm.ge` origin; local unset behavior and public copy remain
  unchanged. Validate served production URLs before promotion.
  Static pages bake metadata during the build. Match `SITE_URL` at build and
  runtime for each environment; a temporary Azure staging origin needs its own
  verified staging artifact. This local release was built for the existing
  `https://www.learntm.ge` origin. Do not rely on runtime overrides to rewrite
  prerendered canonicals or to qualify staging upload-origin checks.
  Next's configured response headers are evaluated at build time: this staging
  artifact intentionally retains `noindex, nofollow`. A later indexing decision
  needs a separately approved, verified rebuild and served-header checks;
  changing only an App Service environment setting is not indexing verification.
- `AZURE_STORAGE_ACCOUNT`, `AZURE_STORAGE_CONTAINER=media`: pre-provisioned private
  media container. Connection strings are local-only; production uses
  `ManagedIdentityCredential` and optionally `AZURE_CLIENT_ID`. Scope Blob data
  permissions to the required containers; no account-key access is required.
- `PRIVACY_STORAGE_BACKEND=azure-blob`, `PRIVACY_AZURE_STORAGE_ACCOUNT` (different
  account), `PRIVACY_AZURE_STORAGE_CONTAINER=privacy-state`,
  `PRIVACY_AZURE_STORE_ID` and `PRIVACY_AZURE_MIN_GENERATION`: independently
  recorded store identity/current recovery checkpoint. The application never
  initializes a missing ledger. Provision/import the reconciled history using
  `apps/web/scripts/privacy-provision-azure.ts` outside the release. Empty
  initialization requires an explicit prior-history review argument.
  Its `--verify-only` mode reads the identity, generation, integrity hash and count
  without writing state; retain that checkpoint in independent private evidence.
  An authorized operator may explicitly add `--azure-cli-operator` after signing
  in to the correct Azure CLI tenant/subscription with container data permissions.
  This selects `AzureCliCredential` only in the excluded operator tool; runtime
  clients retain managed identity only. No shared account key is needed.
- The Azure ledger is one integrity-checked manifest with ETag conditional writes.
  Retries preserve original deletion dates and merge receipt IDs; corruption,
  missing state, identity/checkpoint mismatch and exhausted retries fail closed.
  Hourly maintenance implements 90-day journal/log pruning. This is not approval
  of production historical retention. Defer lifecycle deletion pending recovery,
  independent checkpoint custody and effective retention qualification; application
  pruning alone is not cloud expiry. Never automatically delete the active ledger
  or current media, including media needed by historical application records.
  Store identity/checkpoint evidence separately: a checksum cannot prove that a
  valid old manifest is current. Never restore the ledger alongside old SQL/media.
- `PRIVACY_STORAGE_DIR`: any remaining private filesystem state must be durable
  and outside the entire release. Local development retains the existing
  filesystem backend and ledger. `PRIVACY_LOCAL_BACKUPS=false` in Azure; use
  provider SQL recovery rather than the Docker-only local backup helper.
- `AZURE_ADMIN_AUTH_VERIFIED=true`, `AZURE_ADMIN_TENANT_ID`,
  `AZURE_ADMIN_OBJECT_IDS`: set only after App Service Authentication validates
  Entra identities, strips caller-supplied identity headers, enforces the approved
  MFA policy and prevents origin bypass. Authenticate through
  `/.auth/login/aad?post_login_redirect_uri=/admin/login`. Production admin data
  and login actions fail closed without this verified allowlisted principal;
  the existing application login remains required. Verify admin APIs and Server
  Actions, not just page navigation. Local login throttling is bounded but does
  not survive restart or replace the production identity boundary.
- Keep every privacy attestation false until its production checklist is signed
  off. Corporate collection remains production-blocked; F04 meetings remain
  source-disabled. Preserve Resend and monitored-mailbox verification, manual
  reconciliation, rights/incident procedures and the F08/F11 launch gates.

App Service now has the passwordless SQL, existing media/privacy Blob and private
durable-state settings, with a temporary Azure-hostname `SITE_URL`. Application
session and Easy Auth client secrets are Key Vault references in `kv-learntm-prod`;
both references resolve through the system-assigned identity. Easy Auth uses the
single-tenant `learntm-prod-admin` registration and owner-only enterprise-app
assignment. The owner confirms Security defaults is enabled. Keep
`AZURE_ADMIN_AUTH_VERIFIED=false` until effective MFA, trusted-header handling and
administrative access are proven on the deployed release. Privacy attestations
remain false and collection remains blocked. See the action plan for evidence,
the ledger checkpoint and client-secret expiry. No application was deployed by
this configuration step. Preserve operator-only ingress and establish independent SCM
isolation before public main-site ingress. Verify real SQL/Blob/Key Vault/DNS and
outbound access, monitoring and recovery on the exact approved package. Deploy
without remote rebuilding (`SCM_DO_BUILD_DURING_DEPLOYMENT=false`,
`ENABLE_ORYX_BUILD=false`); flags alone do not verify deployed bytes.

Before migration, securely inventory Neon and Vercel Blob; public 404s do not prove
they are empty. Reconcile all valuable remote-only records, uploaded objects,
deletion receipts and history. SQL Server native backups cannot be restored
directly into Azure SQL Database: qualify a schema/data transfer on an isolated
target, preserving IDs, immutable revisions, publication pointers, migration
history and every media reference. Rehearse Azure recovery and current-ledger
replay before requests or mail are enabled. Retain Vercel/Neon and their data.

### Local reconciliation checks

Use `start-dev.ps1` for the normal host development server at port 31997. Run
production builds only from `scripts/release/prepare-build.mjs` output outside the
checkout. Neither production artifacts nor private evidence belong in Git.

The Azure ZIP adapter `scripts/release/package-azure.mjs` first applies the F01
directory/known-secret gate, writes only its verified inventory, and validates
every ZIP member's name, bounds, CRC and SHA-256 before and after disk readback.
It rejects ZIP64/oversized packages and refuses to overwrite an existing archive.
Use `--directory`, `--output`, `--report` and, on a private local verifier,
`--secrets-env-file apps/web/.env`. Do not put the output inside the runtime.
The verification-only workflow retains both the original verified tar and the
App Service ZIP; neither is deployed. The initial proposed Azure deployment uses
an extracted ZIP with a writable Next image/cache path and private state outside
the release. A read-only package mount requires separate cache qualification.

`pnpm lint`, `pnpm typecheck`, shared tests, the artifact-security suite and the
safe handler/document suites require no working-data mutations. The Azure suite
`pnpm --filter @tm/web exec tsx --test tests/azure-compatibility.test.ts` creates
and removes only uniquely named local Azurite containers. Native account/identity
permissions and managed-identity token acquisition still require Azure staging.

Article lifecycle, visual authoring and `azure-privacy-recovery.test.ts` require
`ARTICLE_BACKUP_RUN` pointing to a fresh verified disposable restore manifest.
Never run database-mutating suites against the working database or concurrently
against a visual baseline. Historical migration tests retain their original phase
contracts; use current Phase 6 publication/revision suites for release acceptance.
F08/F11 storage/recovery harnesses create their own guarded disposable databases.

The lockfile pins fixes for the XML parser, Prisma configuration dependencies and
development test tooling. Overrides that cross a major version require Prisma
generation/configuration, shared tests and full package-build verification when
updated. Keep the frozen-lockfile and exact-artifact gates; do not suppress audits.
