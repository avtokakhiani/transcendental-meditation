import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { lstat, mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { WORKSPACE_ACCOUNT } from './meeting-workspace-policy';

export interface WorkspaceGrant { refreshToken: string; email: string; scopes: string[] }
export interface WorkspaceTokenStore { load(): Promise<WorkspaceGrant | null>; save(grant: WorkspaceGrant): Promise<void> }

/** Local operator custody only. Explicit private path; never inferred inside public/build directories. */
export function encryptedWorkspaceTokenStore(file: string, secret: string): WorkspaceTokenStore {
  if (!path.isAbsolute(file) || secret.length < 32) throw new Error('Private absolute token path and signing secret required');
  const key = Buffer.from(hkdfSync('sha256', secret, 'learntm-workspace', 'local-oauth-custody-v1', 32));
  const validate = (grant: WorkspaceGrant) => {
    if (grant.email !== WORKSPACE_ACCOUNT || typeof grant.refreshToken !== 'string' || !grant.refreshToken
      || !Array.isArray(grant.scopes) || !grant.scopes.every(s => typeof s === 'string')) throw new Error('Invalid Workspace grant');
    return grant;
  };
  return {
    async load() {
      try {
        const stat = await lstat(file);
        if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('Unsafe token file');
        const bytes = await readFile(file);
        if (bytes.length < 29 || bytes.length > 16384) throw new Error('Invalid encrypted grant');
        const decrypt = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
        decrypt.setAuthTag(bytes.subarray(12, 28));
        return validate(JSON.parse(Buffer.concat([decrypt.update(bytes.subarray(28)), decrypt.final()]).toString()));
      } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw new Error('Workspace custody could not be read', { cause: error }); }
    },
    async save(grant) {
      validate(grant);
      await mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
      const directory = await lstat(path.dirname(file));
      if (!directory.isDirectory() || directory.isSymbolicLink()) throw new Error('Unsafe token directory');
      const iv = randomBytes(12), encrypt = createCipheriv('aes-256-gcm', key, iv);
      const encrypted = Buffer.concat([encrypt.update(JSON.stringify(grant)), encrypt.final()]);
      const pending = `${file}.${randomBytes(12).toString('hex')}.pending`;
      try {
        const handle = await open(pending, 'wx', 0o600);
        try { await handle.writeFile(Buffer.concat([iv, encrypt.getAuthTag(), encrypted])); await handle.sync(); }
        finally { await handle.close(); }
        await rename(pending, file);
      } finally { await unlink(pending).catch(error => { if (error.code !== 'ENOENT') throw error; }); }
    },
  };
}

/** Production receives the operator-provisioned refresh token through an existing Key Vault reference.
 * The application identity needs no secret-write privileges. New/rotated grants require operator custody.
 */
export function configuredWorkspaceTokenStore(): WorkspaceTokenStore {
  if (process.env.NODE_ENV === 'production') return {
    async load() {
      const refreshToken = process.env.GOOGLE_WORKSPACE_REFRESH_TOKEN;
      return refreshToken ? { refreshToken, email: WORKSPACE_ACCOUNT, scopes: [] } : null;
    },
    async save() { throw new Error('Production grant changes require operator Key Vault provisioning'); },
  };
  if (!process.env.GOOGLE_WORKSPACE_TOKEN_FILE || !process.env.AUTH_SECRET) throw new Error('Local Workspace custody is not configured');
  return encryptedWorkspaceTokenStore(process.env.GOOGLE_WORKSPACE_TOKEN_FILE, process.env.AUTH_SECRET);
}
