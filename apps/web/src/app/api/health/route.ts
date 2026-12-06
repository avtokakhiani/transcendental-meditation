import { prisma } from '@/server/db';
import { verifyMediaContainer } from '@/server/storage';
import { readErasureLedger } from '@/server/privacy-files';
import { createDependencyHealthHandler } from '@/server/dependency-health';
import { assertMeetingWorkerHealth } from '@/server/meeting-worker-health';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = createDependencyHealthHandler([
  async () => { await prisma.$queryRaw`SELECT 1 AS healthy`; },
  verifyMediaContainer,
  // Existing reader validates private Azure container, store ID, generation and
  // checksum. Never initialize, prune or restore a ledger in a health request.
  async () => { await readErasureLedger(); },
  async () => { await assertMeetingWorkerHealth(prisma); },
]);
