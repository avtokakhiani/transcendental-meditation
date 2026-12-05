/** App Service Authentication must validate these headers and strip caller-supplied copies. */
export function productionAdminSignInRequired(headers: Pick<Headers, 'get'>, settings: Record<string, string | undefined> = process.env) {
  return settings.NODE_ENV === 'production' && settings.AZURE_ADMIN_AUTH_VERIFIED === 'true'
    && Boolean(settings.AZURE_ADMIN_TENANT_ID && settings.AZURE_ADMIN_OBJECT_IDS)
    && !headers.get('x-ms-client-principal');
}

export function productionAdminAllowed(headers: Pick<Headers, 'get'>, settings: Record<string, string | undefined> = process.env) {
  if (settings.NODE_ENV !== 'production') return true;
  if (settings.AZURE_ADMIN_AUTH_VERIFIED !== 'true' || !settings.AZURE_ADMIN_TENANT_ID || !settings.AZURE_ADMIN_OBJECT_IDS) return false;
  const encoded = headers.get('x-ms-client-principal');
  if (!encoded || encoded.length > 32000) return false;
  try {
    const principal = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    if (principal.auth_typ !== 'aad' || !Array.isArray(principal.claims)) return false;
    const claim = (type: string) => principal.claims.find((c: { typ: string; val: string }) => c.typ === type)?.val;
    const tenant = claim('http://schemas.microsoft.com/identity/claims/tenantid') ?? claim('tid');
    const object = claim('http://schemas.microsoft.com/identity/claims/objectidentifier') ?? claim('oid');
    return tenant === settings.AZURE_ADMIN_TENANT_ID && typeof object === 'string'
      && settings.AZURE_ADMIN_OBJECT_IDS.split(',').map(s => s.trim()).includes(object);
  } catch { return false; }
}
