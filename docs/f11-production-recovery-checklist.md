# F11 production backup and recovery checklist

**Status: production recovery qualification remains OPEN / launch-blocking.** Initial Azure provisioning and configuration inspection are complete; see the [1 December checkpoint](prelaunch-action-plan.md#verified-azure-checkpoint-and-decisions---1-december-2026). SQL Basic has Local backups, seven-day PITR retention and no LTR. Both Blob accounts have versioning and seven-day Blob/container soft delete. These verified settings do not complete any restore/replay rehearsal or prove runtime access. All qualification items below remain unchecked. Meetings remain disabled and production privacy attestations remain unapproved. This checklist does not authorize provider changes or deployment.

Minimum recommendation: use the already approved host/provider's native SQL and media recovery facilities where they meet the approved retention and recovery objectives. Begin with one controlled application instance and genuinely durable private storage outside the release. Do not add a new backup service or custom cloud backup engine by default. A second instance requires demonstrated shared ledger consistency/serialization first.

For each item record privately: target environment/account, owner/deputy, date, configuration/evidence reference, result, recovery objective, exception/review date and approver. No secrets or personal records belong in this checklist.

## 1. Recovery scope and approved objectives

- [ ] Owner approves maximum acceptable data loss (RPO), time to recovery (RTO), recovery window, staffing and escalation. Test measured results against those targets; do not infer an SLA from a local test duration.
- [ ] Inventory SQL (articles/revisions/books/users/corporate/privacy tasks), uploaded Blob media, required configuration/release artifacts, recoverable keys and current independent erasure ledger. Public source assets are additionally recoverable from the approved repository/release; uploaded media are not necessarily in Git or SQL.
- [ ] Match SQL and media recovery points. Document upload/change containment or provider consistency procedure; reconcile every SQL media reference with recovered object bytes/content type/metadata. Separate successful SQL and media tests do not prove cross-system consistency.

## 2. Private storage and independent ledger

- [ ] Use the independent Azure manifest `stlearntmstate/privacy-state/erasures/ledger-v1.json` for production erasure truth. Configure store ID and independently current minimum-generation checkpoint; retain durable absolute `PRIVACY_STORAGE_DIR` outside release/public/build paths for any remaining private files. Verify actual store/mount identity before startup. Never restore an old ledger alongside SQL/media or release files.
- [ ] Reconcile/import complete prior erasures and receipt IDs through the operator-only provisioner. Empty initialization requires explicit prior-history review, not a missing-ledger workaround. Missing/corrupt/wrong-store/stale-checkpoint Azure state fails startup; checksum validity alone cannot prove freshness. Local filesystem `erasures/` remains a separate backend, not the Azure production requirement.
- [ ] Prove survival of host restart, release replacement, selected failure scenarios and recovery. Protect the current acknowledged-erasure history in a separate failure domain/checkpoint appropriate to the approved loss objective. A database backup is not an independent ledger backup.
- [ ] Verify ledger completeness/last known checkpoint against protected independent evidence. A present but empty/stale/wrong volume can still pass a directory-existence check. If completeness cannot be established, keep requests/mail stopped and escalate; do not serve potentially resurrected records.
- [ ] Verify Azure ETag compare-and-swap, concurrency, corruption/missing/stale-state rejection and acknowledged-write durability on the actual target. For remaining filesystem state, test mount semantics and persistence; local file/directory flush behavior does not prove cloud durability. An hourly maintenance failure after successful startup is logged, not proof that an already-running app stops serving.

## 3. Scheduling and retention

- [ ] Enable and inspect actual provider SQL backups/recovery points and media recovery. Choose a schedule meeting the approved RPO; daily local-helper behavior is not a production schedule. Recovery must work when the web process is down.
- [ ] Qualify and obtain production approval for bounded retention across SQL recovery, exports, Blob versions/snapshots/deleted objects and independent ledger copies. Candidate 30-day backup and 90-day log periods are not final approvals. Current code's 90-day journal pruning is distinct from historical cloud retention. Account for seven-day soft delete, asynchronous expiry, version creation age and independent freshness custody. Every permitted SQL restore point must be covered by complete current erasure truth.
- [ ] Demonstrate actual expiry; inventory orphaned exports and historical evidence separately under F12. Managed local filename pruning does not cover external F01/F08/F11 archives, historical article evidence or provider snapshots. Assign an owner/review-or-removal date; no historical material was deleted in this task.
- [ ] Approve and demonstrate effective operational/backup-provider log retention, using 90 days as a candidate rather than an implemented cloud-policy assertion. Qualify filename/date-based application pruning versus Azure creation-time/version rules and physical deletion delays. Confirm logs contain no submitted content, credentials, connection strings or plaintext backups.
- [ ] Keep `PRIVACY_LOCAL_BACKUPS` disabled for remote managed SQL. The existing helper deliberately refuses remote SQL and depends on local Docker; do not weaken its guard or ship Docker/SQL recovery tools into the web release. Use approved provider tools from a restricted recovery workstation/job.
- [ ] Retain SQL LRS now; reconsider GRS in migration/recovery planning. No tier upgrade or database recreation solely for redundancy without explicit approval. Qualify independent encrypted recovery and key custody. No lifecycle policies (including disabled review policies) or disposable Storage accounts at this stage; defer media/ledger versions and logs until their recovery/retention gates close. No Blob backup rule until an actual independent implementation exists. Keep Hot/versioning/seven-day soft delete and no access tracking.

## 4. Encryption, keys and access

- [ ] Verify encryption in transit/at rest for SQL, media, ledger and backup storage. Verify encrypted exports are authenticated; a successful file copy/checksum alone is insufficient.
- [ ] Store recoverable encryption keys separately from the encrypted archives; record key version/backup association and restricted custody without recording key values. Test recovery through the actual authorized key-retrieval path, including a deputy. The local test uses a synthetic key and does not prove production key custody.
- [ ] Plan key rotation without destroying recovery: retain access to keys needed by retained backups until approved expiry. Do not rotate or remove actual keys without authorization. Provider-managed recovery/key facilities and custom `LTMB1` exports have different recovery requirements.
- [ ] Restrict SQL restore/export privileges, backup access, media recovery and ledger modification. The normal runtime must not have broad restore/delete-backup authority. Verify account ownership, MFA, least privilege, network restrictions and private access. No backup/key may be publicly downloadable or included in the deployment package.
- [ ] Follow the action plan's resource-level CanNotDelete timing: media after scoped RBAC cleanup; state after cleanup and before ledger transfer; vault after secret-boundary/RBAC decisions and before secret creation. No locks are yet created. ARM locks do not protect data-plane contents and may obstruct inherited role/diagnostic deletion. Defer other locks; no blanket RG/subscription or unjustified redundant SQL locks.

## 5. Monitoring and operator coverage

- [ ] Alert on missing/late recoverable points, failed jobs/integrity checks, retention failures, exhausted storage, inaccessible keys, ledger/mount failures and failed restore exercises. Monitor independently of the app and test actual alert receipt/escalation by owner/deputy.
- [ ] Assign daily evidence review and periodic recovery exercises. A generic `backup_verified` app log is local checksum/encrypted readback evidence, not proof of a restore or a monitored cloud backup.
- [ ] Local verifier now fails on missing/empty/stale/corrupt/wrong-key/future/over-retention timestamped backup sets. It authenticates files and their recorded age; it does not run SQL `RESTORE VERIFYONLY`, a restore, or cloud retention checks. Legacy files without a timestamp cannot establish freshness and require explicit age/inventory review.

## 6. Actual target recovery rehearsal — before production collection

1. [ ] Obtain authorization for an isolated production-compatible target and synthetic records; contain requests, writes and notification delivery. Do not overwrite working/production SQL or media.
2. [ ] Recover the selected encrypted SQL/media backup with the approved key/tooling; verify native integrity and restore SQL to the isolated target. Check required tables/records and every required media reference/object.
3. [ ] Attach the current independent ledger from its verified durable source; validate identity/completeness, then replay it **before** requests, previews, notifications or public access. Run retention after replay. Fail closed on unreadable/corrupt/missing ledger.
4. [ ] Demonstrate erased synthetic records do not return, including stale restrictions/holds from a backup; pending external deletion receipt tasks return without false completion. Repeat replay to demonstrate idempotence. Legacy receipt gaps require manual provider/mailbox reconciliation.
5. [ ] Restart the recovered application and exercise current article/book/reader delivery and private corporate/admin access, with F04 still disabled and no real mail. Test mount persistence and the actual selected release/runtime boundary. Record measured RPO/RTO and discrepancies; correct failures before approval.
6. [ ] Owner/deputy demonstrate the procedure, key access and alerts. Record sign-off, cleanup of only the approved disposable resources, and unchanged working data. Runbooks alone do not establish staff readiness.

## 7. Approval boundary

- [ ] Review all evidence above plus [F08 production privacy requirements](f08-production-approval-checklist.md), F01 historical exposure/private storage, and remaining launch gates. Only then may the owner attest `PRIVACY_BACKUPS_VERIFIED`; no positive flag was changed here. Global launch approval is last and deployment needs separate authorization.

**Any unmet item keeps F11 OPEN / NO-GO.** Initial hosting/network provisioning is
inspected; F14 runtime integration and qualification remain open. Documentation
reconciliation stops before Node 24 implementation or any provider changes.
