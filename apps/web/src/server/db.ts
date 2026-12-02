import type { PrismaClient } from '../generated/prisma/client';
import { createPrismaClient } from './sql-client.mjs';
import { env } from '@/env';

// Next.js dev server reloads modules on every edit; without the global cache each reload would
// open a new connection pool and exhaust Azure SQL Basic's connection limit.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  createPrismaClient({
    url: env.DATABASE_URL,
    // Do not persist SQL errors containing submitted values in uncontrolled stdout logs.
    log: [],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
