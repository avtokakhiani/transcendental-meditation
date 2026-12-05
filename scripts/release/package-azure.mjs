import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { normalizedEntry, verifyDirectory } from './verify-artifact.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const zipMode = name => ((name === 'App_Data/jobs/triggered/meeting-delivery/run.sh' ? 0o100755 : 0o100644) << 16) >>> 0;
const crcTable = Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value >>> 0;
});
const crc = bytes => {
  let value = 0xffffffff;
  for (const byte of bytes) value = crcTable[(value ^ byte) & 255] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
};

/** Accept only our bounded ZIP format and exact F01-verified bytes, without extraction. */
export function verifyAzureZip(zip, inventory) {
  assert(zip.length >= 22 && zip.length < 1024 ** 3, 'Invalid ZIP size');
  const end = zip.length - 22;
  assert.equal(zip.readUInt32LE(end), 0x06054b50, 'Missing ZIP end record');
  assert.equal(zip.readUInt16LE(end + 4), 0); assert.equal(zip.readUInt16LE(end + 6), 0);
  assert.equal(zip.readUInt16LE(end + 8), inventory.length);
  assert.equal(zip.readUInt16LE(end + 10), inventory.length);
  assert.equal(zip.readUInt16LE(end + 20), 0);
  let central = zip.readUInt32LE(end + 16), local = 0;
  assert.equal(central + zip.readUInt32LE(end + 12), end);
  for (const file of inventory) {
    assert.equal(zip.readUInt32LE(central), 0x02014b50);
    const nameLength = zip.readUInt16LE(central + 28);
    const name = zip.subarray(central + 46, central + 46 + nameLength).toString('utf8');
    assert.equal(normalizedEntry(name), file.path);
    assert.deepEqual(zip.subarray(central + 46, central + 46 + nameLength), Buffer.from(file.path));
    assert.equal(zip.readUInt16LE(central + 8), 0x800); // UTF-8; no encryption/descriptors.
    assert.equal(zip.readUInt16LE(central + 10), 8);
    assert.equal(zip.readUInt32LE(central + 24), file.bytes);
    assert.equal(zip.readUInt16LE(central + 30), 0); assert.equal(zip.readUInt16LE(central + 32), 0);
    assert.equal(zip.readUInt16LE(central + 34), 0);
    assert.equal(zip.readUInt32LE(central + 38), zipMode(file.path));
    assert.equal(zip.readUInt32LE(central + 42), local);
    assert.equal(zip.readUInt32LE(local), 0x04034b50);
    assert.equal(zip.readUInt16LE(local + 6), 0x800); assert.equal(zip.readUInt16LE(local + 8), 8);
    assert.equal(zip.readUInt16LE(local + 26), nameLength); assert.equal(zip.readUInt16LE(local + 28), 0);
    assert.equal(zip.subarray(local + 30, local + 30 + nameLength).toString('utf8'), name);
    const packedLength = zip.readUInt32LE(central + 20), checksum = zip.readUInt32LE(central + 16);
    assert.equal(zip.readUInt32LE(local + 14), checksum);
    assert.equal(zip.readUInt32LE(local + 18), packedLength); assert.equal(zip.readUInt32LE(local + 22), file.bytes);
    const start = local + 30 + nameLength, finish = start + packedLength;
    assert(finish <= zip.readUInt32LE(end + 16), 'ZIP member overlaps directory');
    const decoded = inflateRawSync(zip.subarray(start, finish), { maxOutputLength: file.bytes + 1, info: true });
    assert.equal(decoded.engine.bytesWritten, packedLength, 'Unexpected bytes after compressed member');
    const bytes = decoded.buffer;
    assert.equal(bytes.length, file.bytes); assert.equal(crc(bytes), checksum); assert.equal(sha(bytes), file.sha256);
    local = finish; central += 46 + nameLength;
  }
  assert.equal(local, zip.readUInt32LE(end + 16)); assert.equal(central, end);
  return { passed: true, files: inventory.length, bytes: inventory.reduce((sum, file) => sum + file.bytes, 0), archiveSha256: sha(zip) };
}

export async function packageAzure(directory, output, options = {}) {
  directory = path.resolve(directory); output = path.resolve(output);
  assert(!path.relative(directory, output).split(path.sep).every(part => part !== '..'), 'Keep output outside the runtime');
  const verified = await verifyDirectory(directory, options);
  assert(verified.passed, 'F01 directory verification rejected packaging');
  assert(verified.inventory.length < 65535 && verified.bytes < 1024 ** 3, 'ZIP64 requires separate review');
  const locals = [], centrals = []; let offset = 0, centralSize = 0;
  for (const file of verified.inventory) {
    const bytes = await readFile(path.join(directory, file.path));
    assert.equal(sha(bytes), file.sha256, 'Runtime changed after verification');
    const name = Buffer.from(file.path), compressed = deflateRawSync(bytes), checksum = crc(bytes);
    assert(name.length < 65536);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x800, 6); local.writeUInt16LE(8, 8);
    local.writeUInt16LE(33, 12); // Fixed valid DOS date: 1980-01-01.
    local.writeUInt32LE(checksum, 14); local.writeUInt32LE(compressed.length, 18); local.writeUInt32LE(bytes.length, 22); local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50); central.writeUInt16LE(0x314, 4); central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x800, 8); central.writeUInt16LE(8, 10); central.writeUInt16LE(33, 14);
    central.writeUInt32LE(checksum, 16); central.writeUInt32LE(compressed.length, 20); central.writeUInt32LE(bytes.length, 24);
    central.writeUInt16LE(name.length, 28); central.writeUInt32LE(zipMode(file.path), 38); central.writeUInt32LE(offset, 42);
    locals.push(local, name, compressed); centrals.push(central, name);
    offset += local.length + name.length + compressed.length; centralSize += central.length + name.length;
  }
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(verified.files, 8); end.writeUInt16LE(verified.files, 10);
  end.writeUInt32LE(centralSize, 12); end.writeUInt32LE(offset, 16);
  const zip = Buffer.concat([...locals, ...centrals, end]);
  verifyAzureZip(zip, verified.inventory);
  await writeFile(output, zip, { flag: 'wx' });
  return verifyAzureZip(await readFile(output), verified.inventory);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), get = name => args[args.indexOf(name) + 1];
  for (const name of ['--directory', '--output', '--report']) assert(args.includes(name), `Required: ${name}`);
  let secrets = [];
  if (args.includes('--secrets-env-file')) {
    secrets = Object.entries(parseEnv(await readFile(get('--secrets-env-file'), 'utf8')))
      .filter(([key, value]) => /SECRET|PASSWORD|API_KEY|BACKUP_KEY|CONNECTION_STRING|DATABASE_URL/.test(key) && value.length >= 8).map(([, value]) => value);
    for (const value of [...secrets]) { const password = /(?:^|;)password=([^;]+)/i.exec(value)?.[1]; if (password?.length >= 8) secrets.push(password); }
  }
  const result = await packageAzure(get('--directory'), get('--output'), { secrets: [...new Set(secrets)].map(value => Buffer.from(value)) });
  await writeFile(get('--report'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  process.stdout.write(JSON.stringify(result) + '\n');
}
