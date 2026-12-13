import { prisma } from '@/server/db';
import { verifyMediaContainer } from '@/server/storage';
import { readErasureLedger } from '@/server/privacy-files';
import { createDependencyHealthHandler } from '@/server/dependency-health';
import { createPrivacyReadinessHandler, privacyInitializationReady } from '@/server/privacy-startup';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Startup readiness deliberately excludes the scheduled worker heartbeat:
// the worker cannot run through Next until awaited privacy initialization ends.
export const GET = createPrivacyReadinessHandler(privacyInitializationReady, createDependencyHealthHandler([
  async () => { await prisma.$queryRaw`SELECT 1 AS healthy`; },
  verifyMediaContainer,
  async () => { await readErasureLedger(); },
]));
