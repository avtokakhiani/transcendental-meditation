import { prisma } from '@/server/db';
import { enforcePrivacyRetention, reapplyErasureLedger } from '@/server/services/privacy';
import { prunePrivacyFiles } from '@/server/privacy-files';
import { privacyOperationalLog } from '@/server/privacy-log';
import { azurePrivacyEnabled } from './privacy-azure';
import { createPrivacyMaintenance, privacyReadinessState } from './privacy-startup';

const state = globalThis as unknown as {
  learntmPrivacyMaintenance?: ReturnType<typeof createPrivacyMaintenance>;
  learntmPrivacyStartup?: Promise<void>;
  privacyMaintenanceTimer?: NodeJS.Timeout;
};
const maintenance = state.learntmPrivacyMaintenance ??= createPrivacyMaintenance({
  readiness: privacyReadinessState(),
  preflight: () => prisma.$queryRaw`SELECT 1 AS healthy`,
  maintain: async () => {
    // Reapply the independent ledger before serving restored data or sending mail.
    await reapplyErasureLedger(prisma);
    const counts = await enforcePrivacyRetention(prisma);
    await prunePrivacyFiles();
    if (process.env.PRIVACY_LOCAL_BACKUPS === 'true') {
      const { ensureLocalPrivacyBackup } = await import('@/server/privacy-backups');
      await ensureLocalPrivacyBackup();
    }
    await privacyOperationalLog('maintenance_success', counts);
  },
  failure: () => privacyOperationalLog('maintenance_failure'),
});

export function runPrivacyMaintenance() {
  return maintenance.run();
}

export function startPrivacyMaintenance(): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.WEBSITE_INSTANCE_ID
    && (!azurePrivacyEnabled() || process.env.PRIVACY_LOCAL_BACKUPS === 'true')) {
    throw new Error('Azure production requires independent Blob privacy state and provider-managed SQL backups');
  }
  return state.learntmPrivacyStartup ??= maintenance.initialize().then(() => {
    if (state.privacyMaintenanceTimer) clearInterval(state.privacyMaintenanceTimer);
    const interval = azurePrivacyEnabled() ? 3600000 : 60000;
    const task = setInterval(() => { void runPrivacyMaintenance().catch(() => console.error('Privacy maintenance failed; launch must remain blocked until resolved.')); }, interval);
    task.unref();
    state.privacyMaintenanceTimer = task;
  });
}
