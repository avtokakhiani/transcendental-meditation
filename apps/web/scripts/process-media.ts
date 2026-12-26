import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createPrismaClient } from '../src/server/sql-client.mjs';
import { sqlConfig } from '../src/server/sql-config.mjs';
import { withImageJob } from '../src/server/image-processing';
import { UploadRejected } from '../src/server/bounded-upload';
import {setTimeout as wait} from 'node:timers/promises';

/** Dry-run by default. No image data or credentials are written to logs. */
async function main() {
  const controller=new AbortController();
  process.once('SIGINT',()=>controller.abort());process.once('SIGTERM',()=>controller.abort());
  if (existsSync('.env') && !process.env.WEBSITE_INSTANCE_ID) process.loadEnvFile('.env');
  const operator=process.argv.includes('--azure-operator'),watch=process.argv.includes('--watch');
  const config = sqlConfig(process.env.DATABASE_URL);
  const local = !operator&&['localhost', '127.0.0.1'].includes(config.server ?? '');
  assert(!process.env.WEBSITE_INSTANCE_ID && !process.env.WEBSITE_SITE_NAME, 'Backfill must run outside App Service');
  assert(local || process.argv.includes('--allow-production'), 'Remote processing requires explicit --allow-production');
  const apply = process.argv.includes('--apply');
  const largeSource = process.argv.includes('--large-source');
  assert(!largeSource || process.platform === 'win32', 'Large-source generation is qualified only on the owner Windows workstation');
  const limitFlag = process.argv.find(argument => argument.startsWith('--limit='));
  const limit = Number(limitFlag?.split('=')[1] ?? 1);
  assert(limit === 1, 'Qualified backfill processes exactly one item per invocation');
  const after = process.argv.find(argument => argument.startsWith('--after='))?.split('=')[1];
  assert(!after || /^[0-9a-f-]{36}$/i.test(after));
  const id = process.argv.find(argument => argument.startsWith('--id='))?.split('=')[1];
  assert(!id || /^[0-9a-f-]{36}$/i.test(id));
  assert(!id || !after, 'Use --after for discovery or --id for an approved item');
  assert(!watch||apply&&!id&&!after,'Watch requires --apply and discovers one pending item at a time');
  assert(!apply || id || watch, 'Apply requires an explicit reviewed --id');
  assert(!operator||!apply||process.argv.includes('--write-access-approved'),'Production Blob write access must be separately approved');
  do {
  const remote=operator?await (await import('./media-operator')).createMediaOperator():null;
  const db = remote?.db??createPrismaClient();
  try {
    // Edge-owned images are omitted from automatic backfills. An operator can
    // still request a particular original for offline rendition generation.
    const states = ['pending', 'failed', 'deferred', ...(id ? ['edge'] : [])];
    const rows = await db.media.findMany({ where: { AND: [{ OR: [{ imageState: null }, { imageState: { in: states } }] }], OR: [{ imageManifest: null }, { imageState: 'failed' }, { imageState: 'deferred' }, ...(id ? [{ imageState: 'edge' }] : []),
      { imageState: 'pending', createdAt: { lt: new Date(Date.now() - 5 * 60_000) } }], ...(id ? { id } : after ? { id: { gt: after } } : {}) }, orderBy: { id: 'asc' }, take: limit, select: { id: true } });
    console.log(JSON.stringify({ apply, local, candidates: rows.map(row => row.id), resumeAfter: after }));
    for (const row of rows) {
      if (!apply) continue;
      const { processExistingImage } = await import('../src/server/image-upload');
      try {
        const result = await withImageJob(async directory => {
          // The server owns a different host lease. Claim in SQL too, so a
          // selected pending item cannot be encoded by both paths concurrently.
          const claim = await db.media.updateMany({ where: { id: row.id, OR: [{ imageState: null },
            { imageState: { in: states } }] }, data: { imageState: 'offline-processing' } });
          if (!claim.count) throw new UploadRejected(409);
          try { return await processExistingImage(db, row.id, directory,controller.signal,false,remote?.storage); }
          catch (error) {
            await db.media.updateMany({ where: { id: row.id, imageState: 'offline-processing' }, data: { imageState: 'failed' } }).catch(() => {});
            throw error;
          }
        }, { execution: 'offline', largeSource });
        console.log(JSON.stringify({ ...result, nextAfter: row.id }));
      } catch (error) {
        console.error(JSON.stringify({ id: row.id, status: (error as { status?: number }).status ?? 503, cursorUnchanged: true }));
        process.exitCode = 1;
        break;
      }
    }
  } finally { await db.$disconnect(); }
  // Refresh the SQL access token on each sequential pass. Persistent failure stops;
  // no automatic retry, concurrent encoding, or cursor advancement on failure.
  if(!watch||process.exitCode||controller.signal.aborted)break;
  try{await wait(60_000,undefined,{signal:controller.signal});}catch{break;}
  }while(watch&&!controller.signal.aborted);
}
void main().catch(() => { console.error('Media processing unavailable'); process.exitCode = 1; });
