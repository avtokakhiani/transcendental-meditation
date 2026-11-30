import { z } from 'zod';

/**
 * Validated once at module load so a misconfigured deployment fails at boot rather than on the
 * first request that happens to touch the missing variable.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().startsWith('sqlserver://'),

  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must be at least 32 characters'),

  AZURE_STORAGE_ACCOUNT: z.string().min(1),
  AZURE_STORAGE_CONTAINER: z.string().min(1).default('media'),
  /** Omitted in Azure, where managed identity is used instead. Required against local Azurite. */
  AZURE_STORAGE_CONNECTION_STRING: z.string().optional(),
}).superRefine((value, context) => {
  if (value.NODE_ENV !== 'production' || !process.env.WEBSITE_INSTANCE_ID) return;
  if (!/^sqlserver:\/\/[a-z0-9-]+\.database\.windows\.net(?::1433)?;/i.test(value.DATABASE_URL)
    || !/;encrypt=true(?:;|$)/i.test(value.DATABASE_URL) || /;trustServerCertificate=true(?:;|$)/i.test(value.DATABASE_URL)) {
    context.addIssue({ code: 'custom', path: ['DATABASE_URL'], message: 'Azure SQL requires its production hostname and validated encrypted transport' });
  }
  if (/placeholder|replace-me|local-docker|build-time/i.test(value.AUTH_SECRET)) {
    context.addIssue({ code: 'custom', path: ['AUTH_SECRET'], message: 'Production requires a unique managed secret' });
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const env = parsed.data;
