import type { Instrumentation } from 'next';
import { installMetrics, metrics } from './server/operational-metrics';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NEXT_PHASE !== 'phase-production-build') {
    if (process.env.NODE_ENV === 'production' && process.env.WEBSITE_INSTANCE_ID
      && process.env.PRIVACY_STORAGE_BACKEND === 'azure-blob') {
      installMetrics(async (record, now, signal) => {
        const { azurePrivacyStore } = await import('@/server/privacy-azure');
        await azurePrivacyStore().log(record, now, signal);
      });
    }
    let stage: 'module' | 'configuration' | 'sql' | 'maintenance' = 'module';
    try {
      const { startPrivacyMaintenance } = await import('@/server/privacy-maintenance');
      stage = 'configuration';
      await startPrivacyMaintenance(value => { stage = value; });
      void metrics()?.startup('ready');
    } catch (error) {
      // Preserve the original startup failure even when the log store is unavailable.
      const reporter = metrics();
      if (reporter) {
        let deadline: NodeJS.Timeout | undefined;
        try {
          await Promise.race([reporter.startup(stage), new Promise<void>(resolve => {
            deadline = setTimeout(resolve, 2000);
          })]);
        } finally { clearTimeout(deadline); }
      }
      throw error;
    }
  }
}

export const onRequestError: Instrumentation.onRequestError = (_error, _request, context) => {
  metrics()?.error(context.routeType);
};
