import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'prisma/config';

const envPath = path.join(import.meta.dirname, '.env');
if (existsSync(envPath)) process.loadEnvFile(envPath);

// Never apply this migration chain to the retained Vercel/Neon environment.
if (process.env.VERCEL || (process.env.DATABASE_URL && !process.env.DATABASE_URL.startsWith('sqlserver://'))) {
  throw new Error('Azure reconciliation requires SQL Server and refuses Vercel/Neon execution');
}

export default defineConfig({
  datasource: { url: process.env.DATABASE_URL ?? 'sqlserver://127.0.0.1:1;database=build;user=synthetic;password=synthetic' },
  schema: path.join('prisma', 'schema.prisma'),
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
});
