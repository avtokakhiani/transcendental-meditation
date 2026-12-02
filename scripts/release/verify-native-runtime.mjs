import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';

assert(process.argv[2], 'Usage: verify-native-runtime.mjs <assembled-release-directory>');
const root = path.resolve(process.argv[2]);
const require = createRequire(path.join(root, 'apps/web/package.json'));
// Resolve from Next's location, just as the production image optimizer does.
const sharp = createRequire(path.join(root, 'apps/web/node_modules/next/package.json'))('sharp');
const image = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#fff' } })
  .resize(1, 1).jpeg().toBuffer();
const metadata = await sharp(image).metadata();
assert.equal(metadata.width, 1);
assert.equal(metadata.height, 1);
assert.equal(metadata.format, 'jpeg');
process.stdout.write('Native Sharp loaded and resized a synthetic JPEG without network access.\n');
assert.equal(typeof require('@prisma/client/runtime/client').getPrismaClient, 'function');
const { PrismaMssql } = require('@prisma/adapter-mssql');
// Never use DATABASE_URL or a configured database for this offline adapter check.
const adapter = new PrismaMssql({
  server: '127.0.0.1', port: 1, database: 'synthetic', user: 'synthetic', password: 'synthetic',
  connectionTimeout: 250, requestTimeout: 250, pool: { max: 1, min: 0 },
  options: { encrypt: true, trustServerCertificate: false },
});
let failureCode;
try { const connection = await adapter.connect(); await connection.dispose(); }
catch (error) { failureCode = error.code; }
assert(['ESOCKET', 'ETIMEOUT', 'ECONNREFUSED'].includes(failureCode), 'Packaged SQL adapter did not reject the unreachable synthetic server');
process.stdout.write('Prisma compiler runtime and SQL adapter loaded; synthetic SQL rejected. No configured database used.\n');
