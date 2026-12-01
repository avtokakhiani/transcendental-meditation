# Privacy implementation — pre-launch only

The supplied Georgian policy is preserved verbatim in
`apps/web/src/content/privacy-policy.ts`. Its approved UTF-8 SHA-256 is
`b1ab3999a26548d256992ffd118095bfe94b8200884d3dec6a28d389fdd7b43d`.
The footer and form links open one centered accessible modal; `/privacy-policy`
provides a direct-link fallback. The pre-launch label is outside the policy text.

**This implementation is not a declaration of legal compliance or production readiness.**
Do not approve launch until the actual practices below have been configured and verified.

Current technical checkpoint (1 December 2026): initial Azure provisioning and
configuration inspection are complete, with France Central workloads and a
separate Blob privacy-state account. See the [current action plan](prelaunch-action-plan.md#verified-azure-checkpoint-and-decisions---1-december-2026)
for actual resources, network/identity/RBAC, budget, deferred retention/locks and
Node 24 qualification. Runtime access, recovery and production privacy attestations
remain unverified. [F01](prelaunch-packaging-remediation.md) still requires private
state outside the release and historical-exposure review; [F04](prelaunch-registration-remediation.md)
keeps public meetings source-disabled. Corporate manual operations and the
[F08 checklist](f08-production-approval-checklist.md) remain subject to actual
production evidence and owner/qualified approval. This technical update does not
change the approved Georgian policy or authorize collection.

## Implemented locally

| Data | Retention anchor | Enforcement |
| --- | --- | --- |
| Real meeting registrations | Meeting date + 12 Tbilisi calendar months | SQL `retentionExpiresAt`; updated if the meeting is rescheduled |
| Corporate enquiries | Last recorded business communication + 12 calendar months | Private SQL storage; administrator records subsequent communication |
| Application privacy/access audit | 90 days | Deletes old audit rows; audit contains action, staff ID and record ID, not submitted text, names, email or IP |
| Managed local technical log files | 90 days | Prunes only `private/logs/learntm-*.jsonl` |
| Managed encrypted local SQL backups | 30 days | Daily encrypted copy, SQL checksum verification, expiry cleanup |
| Independent erasure ledger | Code prunes entries after 90 days | Local files or Azure manifest with minimal scope/record ID/date/receipt IDs; replayed before retention processing; cloud historical-version retention remains unqualified |

Startup maintenance runs before the application starts; it repeats every minute
for the filesystem backend and hourly for Azure Blob while the Node process runs.
Subsequent timer failures are logged; this does not prove the running app stops
serving. The 30/90-day code constants are not final cloud retention approvals;
soft-deleted objects and versions require separately qualified bounded retention.
Due records are deleted on the next maintenance
pass. Requests that have a documented, future-dated legal/security hold are excluded;
expired holds no longer prevent deletion. Do not invent a hold to extend retention.

`/admin/privacy` requires an active **admin** role. Other content editors cannot access
private registrations, meeting management, or privacy actions. After identity and authority
verification, administrators can search, prepare an access copy, correct fields, restrict
processing, record communication, preserve with an explicit reason/review date, and erase.
Each action requires a fresh confirmation. This confirmation records an administrator's
decision; it is not automatic identity verification or a substitute for handling a real request.
Restriction blocks notification delivery; erasure and delivery are serialized with SQL row locks.

Corporate submissions now succeed only after private database storage. Delivery is separate
and retryable. Corporate administrator notification emails contain a private admin link rather
than the enquiry body. Meeting administrator notifications also omit participant details.
Participant confirmations still necessarily transmit the participant's address and confirmation
content to the mail provider. Receipt IDs are recorded to support deletion handling.

Public preview meetings and simulated success were removed from the public flow by F04.
The existing no-meetings notice is shown, and the registration endpoint rejects submissions.
Confirmed schedules and the complete re-enablement checklist are prerequisites for any future activation.
Local email is disabled unless `PRIVACY_EMAIL_DELIVERY_ENABLED=true`; synthetic browser tests
require it disabled. Do not enable it merely to make a local test pass.

The About page embeds Google Maps automatically on page load, without a consent gate.
Section 10 of the shared policy discloses this behavior. Disclosure does not itself establish
consent or another lawful basis: before launch, assess Google's cookies/device access,
personal-data processing and international transfers under applicable law. Document a valid
basis and safeguards; if prior consent is required, automatic loading must be reconsidered.
This remains an unresolved launch review item. The ordinary external Maps link is unchanged.

## Local maintenance and backup operation

F11 local follow-up: the [backup/recovery report](prelaunch-backup-recovery-remediation.md)
retains local SQL/replay/helper evidence. [Actual production recovery](f11-production-recovery-checklist.md)
remains launch-blocking. Azure production uses
`stlearntmstate/privacy-state/erasures/ledger-v1.json`, conditional ETag writes,
verified store identity and an independently current minimum-generation checkpoint.
Missing, corrupt or stale-checkpoint state fails startup; never initialize an
empty replacement to conceal lost history. Filesystem `erasures/` and file/directory
flush behavior apply to that separate backend. Preserve durable private storage
outside the release for remaining files; qualify actual Azure persistence and
freshness rather than inferring them from local flushes or checksums.

Run from `apps/web`:

```powershell
pnpm privacy:maintain
pnpm privacy:maintain --verify-backups
pnpm privacy:maintain --backup
pnpm test:privacy
pnpm test:meetings
pnpm typecheck
```

The standard host development startup remains `start-dev.ps1`. Never run seeds as part of upkeep.
New schema migrations were applied locally without deleting existing database/media content.

`--verify-backups` now runs separately and read-only: no maintenance/pruning/SQL operations.
It fails empty/missing, stale, corrupt, wrong-key, future or over-retention timestamped sets;
it requires a recent authenticated non-empty backup. Legacy undated files cannot establish
freshness and need owner inventory review. Do not combine it with `--backup`. Authentication
does not replace native checksum/restore or actual production recovery verification.

Local backups use the existing Docker SQL instance, `COPY_ONLY`, `CHECKSUM`, and `RESTORE
VERIFYONLY`, then AES-256-GCM encryption. Temporary raw `.bak` staging files are removed;
interrupted staging files are cleaned up on later runs. The helper refuses remote SQL hosts.
Encrypted output is staged, authenticated/read back against original bytes, then published
as a completed `.enc` file. Only authenticated original creation timestamps establish the
daily local skip; touching/copying a stale file or a corrupt recent file cannot suppress a new copy.
Only controlled backup/log filename patterns in the private directory are pruned.

The 32-byte base64 backup key is stored only in the ignored local `.env`. Never put that key,
connection strings, passwords, exported records, or backup files into Git, Pages, or issue bodies.
The private directory is outside `public/`, ignored by Git, and must have restricted OS access.
Protect the key separately; losing it makes the encrypted backups unusable. Filesystem ACLs
and workstation disk encryption are operational controls and have not been provisioned here.

### Restoring without resurrecting erased data

Keep the current independent `private/erasures/` ledger when restoring an older database.
Restore into an isolated environment first; never overwrite the ledger with a backup copy.
Run privacy maintenance **before** enabling requests or notification delivery. This re-erases
records listed in the ledger and applies current retention. The ledger must be durable and
independent of the restored database, accessible only to the privacy operator.

Local F08 tests additionally restore an encrypted native synthetic SQL backup into a separate
database, run DBCC CHECKDB, and replay the independent ledger before any restored data is
served. Receipt IDs preserve pending external-deletion tasks even if the SQL backup predates
delivery; replay is idempotent and never silently acknowledges external deletion. Legacy
journals remain readable but cannot supply missing historical receipt IDs: reconcile those
provider/mailbox copies manually. Production SQL/media/key recovery, certificate recovery,
actual durable storage and operator handover remain launch blockers; local SQL tests do not
attest them.

## External deletion is not automatic

Deleting SQL records cannot delete provider records or copies delivered to a mailbox.
Erasure creates a minimal task containing provider receipt IDs when such IDs exist.
An administrator must remove applicable provider/mailbox copies under the agreed retention,
verify the result, and acknowledge the task in `/admin/privacy`. Pending tasks remain visible;
they are not silently marked complete. Completed/minimal local records follow the log cycle.
The independent ledger contains no enquiry content or email addresses; optional technical
provider receipt IDs allow deletion tasks to be reconstructed after restore.

Provider acceptance is not proof of inbox delivery. Bounce/delivery webhooks and automatic
mail delivery retries have not been configured; administrators have manual retry controls.
Do not claim verified mail delivery or automatic remote erasure.

## Launch blockers and required owner/provider work

1. Preserve the verified France Central resources, TLS, network restrictions and
   scoped identity/RBAC; do not repeat provisioning. Qualify Node 24, separate SQL
   runtime/migration principals, migration-secret isolation, Key Vault references,
   Easy Auth, independent SCM isolation, real connectivity, monitoring and health
   checks. Configuration inspection is not application integration. Local runtime
   remains development infrastructure and must not supply production credentials.
2. Configure the verified corporate sender, Resend credentials and administrator address; verify actual
   corporate admin delivery, provider logging/retention and mailbox retention/deletion.
   The policy contact `info@learntm.ge` must be a working monitored mailbox.
3. Qualify and approve effective hosting/platform/access/security/diagnostic/provider
   log retention, using 90 days as a candidate, with documented exceptions and
   actual expiry evidence. Code pruning is not a complete cloud retention control.
4. Retain SQL LRS/seven-day PITR now; reconsider GRS during migration/recovery
   planning without unapproved SQL upgrades or recreation. Qualify independent
   encrypted recovery and key custody. Candidate 30-day backup retention is not
   a final approval. Defer Blob version/log/backup lifecycle rules; create no
   policies, disabled review policies or disposable Storage accounts now. Preserve
   Hot/versioning/seven-day soft delete and disabled access tracking. Establish
   bounded historical retention and complete current-ledger replay before collection.
5. Verify processor agreements, actual processing countries, international-transfer arrangements,
   and staff/teacher access procedures. Technical region verification does not
   establish qualified approval of processor terms or international transfers.
6. Establish and exercise identity verification, request handling and response deadlines,
   consent withdrawal, objections, preservation exceptions, incident handling, and required
   guardian/representative checks for minors. The admin interface supports record operations;
   it does not verify a person's age, identity, guardianship or legal basis automatically.
7. Preserve F04's disabled meeting-registration state; review administrator authentication
   (including login throttling/MFA and session handling), and complete production security/dependency
   and qualified privacy review. Future meeting activation requires the separate F04 re-enablement checks.

Production form APIs fail closed while required launch flags/settings are absent. The flags
`PRIVACY_BACKUPS_VERIFIED`, `PRIVACY_LOG_RETENTION_VERIFIED`, `PRIVACY_PROCESSORS_VERIFIED`,
`PRIVACY_EXTERNAL_DELETION_VERIFIED`, `PRIVACY_RIGHTS_PROCESS_VERIFIED` and finally
`PRIVACY_LAUNCH_APPROVED` are **operator attestations**, not infrastructure configuration.
Set them true only after implementing and verifying the corresponding actual practices.
Verified HTTPS `SITE_URL`, mail credentials and sender/admin settings are also checked.
The meeting sender is required only if the source-controlled meeting policy is enabled;
F04 remains disabled independently, without an environment switch.
The admin privacy screen lists blockers without printing credential values.

The pre-launch site has `X-Robots-Tag: noindex, nofollow`. This discourages indexing; it is
not access control. Do not publish the local development server or development service ports.

Test storage databases and fixture accounts/enquiries are isolated or explicitly cleaned up.
No real notification is sent by privacy tests. Do not run the real-email path using a person's
address merely to test retention or deletion.
