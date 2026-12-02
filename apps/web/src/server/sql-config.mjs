import process from 'node:process';

// Driver timeouts use milliseconds, independently of Prisma 6 URL timeout units.
export const sqlRuntimePolicy = Object.freeze({
  connectionTimeout: 15000, requestTimeout: 30000,
  pool: Object.freeze({ max: 5, min: 0, idleTimeoutMillis: 30000, acquireTimeoutMillis: 15000 }),
});

/** Parse only the approved contained-user URL, without logging credential values.
 * @param {string | undefined} url
 */
export function sqlConfig(url) {
  if (!url?.startsWith('sqlserver://')) throw new Error('A SQL Server DATABASE_URL is required');
  const parts = [];
  let part = '', braced = false;
  for (const char of url.slice(12)) {
    if (char === '{' && part.endsWith('=')) braced = true;
    else if (char === '}' && braced) braced = false;
    if (char === ';' && !braced) { parts.push(part); part = ''; }
    else part += char;
  }
  if (braced) throw new Error('Malformed SQL connection configuration');
  if (part) parts.push(part);
  const authority = parts.shift() ?? '';
  const match = /^([a-zA-Z0-9_.-]+)(?::([0-9]+))?$/.exec(authority);
  if (!match) throw new Error('Invalid SQL Server hostname');
  const values = new Map();
  const allowed = new Set(['database', 'user', 'username', 'password', 'encrypt', 'trustservercertificate',
    'schema', 'connectionlimit', 'connecttimeout', 'connectiontimeout', 'pooltimeout', 'sockettimeout']);
  for (const field of parts) {
    if (!field.trim()) continue;
    const equals = field.indexOf('=');
    if (equals < 1) throw new Error('Malformed SQL connection configuration');
    const key = field.slice(0, equals).trim().toLowerCase();
    let value = field.slice(equals + 1).trim();
    if (!allowed.has(key) || values.has(key)) throw new Error('Unsupported or duplicate SQL connection option');
    if (value.startsWith('{') && value.endsWith('}')) value = value.slice(1, -1);
    values.set(key, value);
  }
  if (!values.get('database') || !(values.get('user') || values.get('username')) || !values.get('password')) {
    throw new Error('Contained SQL database, user and password are required');
  }
  if (values.has('schema') && values.get('schema') !== 'dbo') throw new Error('Only the existing dbo schema is supported');
  // Self-signed certificates are accepted exclusively for the local SQL emulator.
  const local = ['localhost', '127.0.0.1', 'host.docker.internal'].includes(match[1]);
  const trust = values.get('trustservercertificate') === 'true';
  if ((!local && trust) || values.get('encrypt') === 'false') throw new Error('SQL requires validated encrypted transport');
  if (process.env.WEBSITE_INSTANCE_ID && !/^[a-z0-9-]+\.database\.windows\.net$/i.test(match[1])) {
    throw new Error('App Service requires the Azure SQL production hostname');
  }
  const port = Number(match[2] ?? 1433);
  if (port < 1 || port > 65535) throw new Error('Invalid SQL Server port');
  return {
    server: match[1], port, database: values.get('database'),
    user: values.get('user') ?? values.get('username'), password: values.get('password'),
    connectionTimeout: sqlRuntimePolicy.connectionTimeout, requestTimeout: sqlRuntimePolicy.requestTimeout,
    pool: { ...sqlRuntimePolicy.pool },
    options: { encrypt: true, trustServerCertificate: local && trust, useUTC: true },
  };
}
