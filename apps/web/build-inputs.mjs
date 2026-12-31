import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

export function localOnlyInput(entry) {
  return /(?:^|\/)(?:calendar-test|discovery-review|book-heading-check|__book-review)$/i.test(entry)
    || entry === 'apps/web/src/app/api/admin/workspace/start'
    || /^apps\/web\/src\/server\/(?:workspace-oauth|google-calendar-(?:test|test-core|write-test|runtime-probe))\.ts$/.test(entry)
    || /(?:^|[/(.\-_])(?:fixtures?|synthetic|qa)(?:[/).\-_]|$)/i.test(entry);
}

/** Refuse Next's automatic copying of loaded runtime environment files. */
export function assertSafeBuildInputs(directory) {
  for (const name of readdirSync(directory)) {
    if (!/^\.env(?:\.|$)/i.test(name)) continue;
    if (name === '.env.packaging-canary' &&
        readFileSync(path.join(directory, name), 'utf8') === 'F01_CANARY=LEARNTM_PRIVATE_CANARY_DO_NOT_SHIP\n') continue;
    throw new Error('Production builds require an isolated workspace without runtime .env files. Use scripts/release/prepare-build.mjs.');
  }
  for (const folder of ['src', 'public', 'content']) {
    const root = path.join(directory, folder);
    if (!existsSync(root)) continue;
    for (const name of readdirSync(root, { recursive: true })) {
      const entry = 'apps/web/' + folder + '/' + name.split(path.sep).join('/');
      if (localOnlyInput(entry) || entry.endsWith('/integration-review')) {
        throw new Error('Local-only content in production inputs. Use scripts/release/prepare-build.mjs.');
      }
    }
  }
}
