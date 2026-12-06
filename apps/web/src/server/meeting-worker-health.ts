import type { PrismaClient } from '../generated/prisma/client';

type HealthDb = Pick<PrismaClient, '$executeRaw' | '$queryRaw'>;

/** Database time survives process restarts and empty queues. No provider calls. */
export async function recordMeetingWorkerHealth(db: HealthDb, healthy: boolean) {
  await db.$executeRaw`
    MERGE [dbo].[meeting_worker_health] WITH (HOLDLOCK) AS target
    USING (SELECT 1 AS [id]) AS source ON target.[id] = source.[id]
    WHEN MATCHED THEN UPDATE SET [completedAt] = SYSUTCDATETIME(), [healthy] = ${healthy}
    WHEN NOT MATCHED THEN INSERT ([id], [completedAt], [healthy]) VALUES (1, SYSUTCDATETIME(), ${healthy});
  `;
}

/** Native App Service Health Check feeds the existing owner action group.
 * Disabled workers preserve the public-reading dependency checks unchanged.
 */
export async function assertMeetingWorkerHealth(db: HealthDb, settings: Record<string, string | undefined> = process.env) {
  if (settings.MEETING_WORKER_ENABLED !== 'true') return;
  const rows = await db.$queryRaw<{ healthy: number }[]>`
    SELECT CASE WHEN EXISTS (
      SELECT 1 FROM [dbo].[meeting_worker_health]
      WHERE [id] = 1 AND [healthy] = 1
        AND [completedAt] >= DATEADD(minute, -5, SYSUTCDATETIME())
        AND [completedAt] <= SYSUTCDATETIME()
    ) AND NOT EXISTS (
      SELECT 1 FROM [dbo].[meeting_deliveries]
      WHERE [state] IN ('uncertain', 'blocked')
        OR ([state] = 'sending' AND [attemptedAt] <= DATEADD(minute, -5, SYSUTCDATETIME()))
        OR ([state] = 'pending' AND [dueAt] <= DATEADD(minute, -10, SYSUTCDATETIME())
          AND (([scope] = 'registration' AND ${settings.MEETING_DELIVERY_ENABLED === 'true'} = 1)
            OR ([scope] = 'corporate' AND ${settings.CORPORATE_DELIVERY_ENABLED === 'true'} = 1)))
    ) AND NOT EXISTS (
      SELECT 1 FROM [dbo].[privacy_erasures]
      WHERE [externalEmailIds] IS NOT NULL AND [externalDoneAt] IS NULL
    ) THEN 1 ELSE 0 END AS [healthy];
  `;
  if (rows.length !== 1 || rows[0]?.healthy !== 1) throw new Error('Delivery worker requires operator attention');
}
