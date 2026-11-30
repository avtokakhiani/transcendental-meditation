import { createHash } from 'node:crypto';
const windowMs = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();
/** Single-process defense. The verified Azure identity/MFA boundary remains mandatory in production. */
export function reserveLoginAttempt(username: string, now = Date.now()) {
  for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
  const key = createHash('sha256').update(username.trim().toLowerCase()).digest('hex');
  const entry = attempts.get(key);
  if ((entry?.count ?? 0) >= 5 || (!entry && attempts.size >= 1000)) return false;
  attempts.set(key, { count: (entry?.count ?? 0) + 1, expires: entry?.expires ?? now + windowMs });
  return true;
}
