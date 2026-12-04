# learnTM.ge controlled public promotion

Prepared 4 December 2026; **public promotion now approved**. The owner accepts
the temporary unresolved December Node security risk and authorizes domain, TLS,
DNS, main ingress, public indexing and qualified owner-only administration.
The canonical origin is `https://www.learntm.ge`. Execute in the order below;
approval alone is not evidence of completed cutover. Collection remains disabled.
Do not create another hosting/DNS resource. Actual progress is recorded in the
latest action-plan checkpoint and protected `public-promotion-20261204` evidence.

**Completed 4 December 2026:** both domains have trusted managed SNI certificates,
main-site ingress is public, and final-domain plus external acceptance passed.
SCM remains independent default Deny. Public indexing and qualified owner-only
administration are enabled; deferred collection/privacy flags remain false.
The owner confirmed successful www-domain application login and the existing
posts list. These commands are the retained procedure, not outstanding work.
The only dated security follow-up is the accepted December Node disclosure and
actual managed-patch review on or after 9 December.

## DNS and domain preparation

Authoritative nameservers currently are `ns1.ge` / `ns2.ge`. Use the existing DNS
provider account; confirm the records immediately before the approved window.
Preserve MX, SPF, mail verification, DMARC and unrelated records.

| Record | Name in learntm.ge zone | Proposed value | Timing |
| --- | --- | --- | --- |
| TXT | `asuid` | `478CCD7AF5BFBA5814C88B7DFF1A2A61963F2E0004BE86229687462285348205` | After approval; ownership validation only |
| TXT | `asuid.www` | Same verification ID | After approval; ownership validation only |
| A | `@` | `20.43.43.44` | Approved maintenance/cutover window; proposed TTL 300 |
| CNAME | `www` | `app-learntm-prod-c8dfhrbhhad6bpha.francecentral-01.azurewebsites.net` | Same approved window; proposed TTL 300 |

Current rollback targets are apex A **`216.198.79.1`** and www CNAME
**`b9493bed6e9ab3a0.vercel-dns-017.com`**. Existing resolver TTLs were approximately
1800 seconds; save the actual provider TTLs before editing. No apex AAAA answer
or CAA restriction was observed. Do not add either speculatively; if these change,
resolve any stale IPv6 routing or incompatible CAA before cutover. DigiCert must
be an allowed issuer if a restrictive CAA policy is introduced.

After ownership TXT records resolve, prebind both domains while A/CNAME still
point to the old service. [Microsoft supports TXT-only prevalidation](https://learn.microsoft.com/en-us/azure/app-service/manage-custom-dns-migrate-domain).
Use the existing qualified CLI installation:

```powershell
$cli = "$env:LOCALAPPDATA\Programs\AzureCLI\python.exe"
$rg = 'rg-learntm-prod'
$app = 'app-learntm-prod'
& $cli -IBm azure.cli account set --subscription f7ff43d5-000b-4081-93bb-e9691743cb95
& $cli -IBm azure.cli webapp config hostname add --resource-group $rg --webapp-name $app --hostname learntm.ge
& $cli -IBm azure.cli webapp config hostname add --resource-group $rg --webapp-name $app --hostname www.learntm.ge
```

Stop on any command error. No traffic moves until the approved A/CNAME changes.
Reconfirm the current App Service inbound IP and verification ID before applying
the table. Retain the TXT records afterward to protect domain ownership.

## TLS before opening application ingress

After approved DNS remapping, request one free managed certificate per hostname,
then bind SNI. Certificate issuance requires the domains to resolve to Azure;
allow a controlled maintenance interval for propagation/issuance, rather than
promising uninterrupted HTTPS during migration from Vercel.

```powershell
foreach ($hostname in @('learntm.ge', 'www.learntm.ge')) {
  $thumb = & $cli -IBm azure.cli webapp config ssl create --resource-group $rg --name $app --hostname $hostname --query thumbprint -o tsv
  if ($LASTEXITCODE -ne 0 -or -not $thumb) { throw "Certificate not ready for $hostname; keep ingress restricted" }
  & $cli -IBm azure.cli webapp config ssl bind --resource-group $rg --name $app --certificate-thumbprint $thumb --ssl-type SNI
  if ($LASTEXITCODE -ne 0) { throw "TLS binding failed for $hostname; keep ingress restricted" }
}
& $cli -IBm azure.cli webapp config hostname list --resource-group $rg --webapp-name $app -o table
```

Verify trusted certificates cover each hostname, SNI bindings are enabled,
HTTPS-only is retained and both domains serve the intended release from the
allowed operator IP. Never bypass certificate validation. The existing HTTPS
redirect must preserve path/query. Both hostnames may serve the site with www
canonical metadata; a separate apex-to-www application redirect is deferred.
Do not redirect the Azure default hostname: native `/api/health` probes must
continue to receive 200 there.

During this promotion the CLI bind command raised `NoneType` before any binding
change. The [documented hostname-binding PUT](https://learn.microsoft.com/en-us/rest/api/appservice/web-apps/create-or-update-host-name-binding?view=rest-appservice-2025-03-01)
completed the existing bindings using API `2025-03-01`, preserving their other
properties and setting only `sslState=SniEnabled` and the already-issued
certificate `thumbprint`. Verify saved SSL state using the site's
`hostNameSslStates`; hostname-binding GET responses can omit SSL fields. Never
create another certificate to work around a CLI binding/serialization failure.

The [November 2025 ASMC update](https://learn.microsoft.com/en-us/azure/app-service/app-service-managed-certificate-changes-july-2025)
allows DigiCert validation at Azure's front end while IP restrictions remain.
No DigiCert-IP allowlist or application-wide public exception is needed. Some
older general certificate guidance still describes the earlier restriction;
use the later specific update. If issuance fails, keep ingress restricted,
record the exact failure and restore the saved DNS targets if the maintenance
window expires; do not open the app merely to obtain a certificate.

## Separately approved main-site public opening

Only after TLS, the Node security decision and owner GO. Preserve the independent
SCM policy (`scmIpSecurityRestrictionsUseMain=false`, default Deny, owner-IP allow).
The following patch changes only the two main-site ingress properties:

```powershell
$site = '/subscriptions/f7ff43d5-000b-4081-93bb-e9691743cb95/resourceGroups/rg-learntm-prod/providers/Microsoft.Web/sites/app-learntm-prod'
$url = "https://management.azure.com$site/config/web?api-version=2023-12-01"
$web = (& $cli -IBm azure.cli rest --method get --url $url) | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or $web.properties.scmIpSecurityRestrictionsUseMain -ne $false -or $web.properties.scmIpSecurityRestrictionsDefaultAction -ne 'Deny') {
  throw 'SCM boundary differs from approved configuration; do not open main ingress'
}
$mainRules = @($web.properties.ipSecurityRestrictions | Where-Object {
  -not ($_.ipAddress -eq 'Any' -and $_.action -eq 'Deny' -and $_.priority -eq 2147483647)
})
$body = @{ properties = @{ ipSecurityRestrictions = $mainRules; ipSecurityRestrictionsDefaultAction = 'Allow' } }
$patch = Join-Path $env:TEMP 'learntm-approved-main-ingress.json'
[IO.File]::WriteAllText($patch, ($body | ConvertTo-Json -Depth 20), [Text.UTF8Encoding]::new($false))
& $cli -IBm azure.cli rest --method patch --url $url --body "@$patch"
if ($LASTEXITCODE -ne 0) { throw 'Ingress patch failed; inspect saved state' }
```

Compare saved configuration: only those main ingress fields may differ. Reuse
the successful owner/MFA and SCM external-denial evidence; perform only the
cutover-specific external HTTPS/read-only check, noindex/header/canonical checks,
native health verification and confirmation that SCM still has its independent
deny policy. Keep all collection/privacy gates false. No SQL import, migration,
seed or secret change. The approved indexing release uses the separate
`PUBLIC_INDEXING_ENABLED=true` build/runtime setting: public domains may index,
while administration/APIs and the Azure default hostname retain noindex. Verify
served headers, robots and sitemap; changing a runtime setting alone cannot
change built Next headers. Preserve page-level private/legal noindex metadata.

Final-domain Easy Auth callback URIs must be saved in the existing registration
before enabling `AZURE_ADMIN_AUTH_VERIFIED=true`. Reuse qualified owner/MFA,
application-login and cookie evidence. Verify the affected domain sign-in flow
and anonymous/spoofed-header denial without resetting credentials or modifying
production records. Do not grant access to another identity or relax Easy Auth.

On or after 9 December, review the official security disclosures and verify the
actual main-container Node patch level. The accepted temporary risk does not
establish future-fix applicability or Azure patch delivery; retain managed Node.

## Controlled rollback

If promotion fails, restore main default Deny and the exact original main rules
from `%LOCALAPPDATA%/learnTM/prelaunch/final-release-20261204/before-private.json`
using a patch containing only those two properties. The default fallback is a
restricted Azure site while the issue is investigated. Restore the recorded old
A/CNAME values and provider TTLs only if the owner has approved the old provider
as a safe fallback; do not reactivate unqualified legacy collection features.
Retain DNS ownership TXT records. Preserve independent SCM rules, SQL/media/ledger
and credentials. DNS rollback takes propagation time.

The immediate pre-promotion code rollback is the final restricted release ZIP
`final-release-20261204/web-release.zip`, SHA-256
`41e37fdfed09a15e8d7cfc9845b6b3008cad5c37f26cec31d876e96ed8b4b27c`.
It retains production `SITE_URL` and `/api/health`; restore administrator false
and indexing disabled, then verify the exact deployed manifest. It does not
require a SQL restore. The older staging fallback below remains preserved.

An application-code rollback uses the retained qualified staging ZIP SHA-256
`0fac4e10028f0eeafb014d92cddeeb82ad1b42b80c0c639a6a6ae5c7cab2f465`, restores its
matching staging `SITE_URL` and disables `/api/health` before activating that
older artifact, because it lacks this route. This is an operator-controlled
rollback, not an automatic data restore. Never reimport the old SQL capture or
replace production authentication/audit changes with local state.

## Required release-delivery invariant

The 4 December release exposed an incremental-delivery limitation: OneDeploy
reported success while rsync retained 128 old `.next` files whose lengths and
fixed ZIP timestamps matched. `--clean true` did not force those files to update.
Do not accept deployment status alone as proof that the qualified ZIP is active.

The qualified correction verifies the staged `.next/BUILD_ID` and every changed
source file against the ZIP's external SHA-256 manifest, then uses:

```text
rsync -a --checksum /tmp/zipdeploy/extracted/apps/web/.next/ /home/site/wwwroot/apps/web/.next/
```

Run only through the existing authenticated operator channel, after verifying
that staging belongs to the intended qualified artifact and deployment has
finished. Verify the complete payload afterward and restart to load the corrected
build. This copies release code only; no SQL, Blob or private-state operation is
part of the correction. Never substitute an unverified staging directory.

Account for OneDeploy's normal root-dependency optimization: it packages root
`node_modules` in `node_modules.tar.zst`, then the runtime extracts those modules
outside `wwwroot`. Verify each expected dependency's bytes inside that archive
or in the actual main-container location. Absence from SCM's root filesystem
alone is not evidence of a missing application dependency. The final release
accounted for all **13,670** files, including **2,794** optimized dependencies.
The protected manifest-repair procedure and result are retained under
`%LOCALAPPDATA%/learnTM/prelaunch/final-release-20261204/`.
