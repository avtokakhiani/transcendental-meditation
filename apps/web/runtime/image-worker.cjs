/* Isolated native decoder. No credentials, storage access or web-request code. */
const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
sharp.cache({ memory: 32, files: 0, items: 8 });
sharp.concurrency(1);
if (process.env.MEDIA_SERVER_ENCODER === 'true') sharp.cache(false);
const directory = process.argv[2];
const inspect = process.argv[3] === 'inspect';
const largeOffline = process.argv[3] === 'offline-original' && process.platform === 'win32';
if (inspect) sharp.cache(false);
const limits = { limitInputPixels: inspect || largeOffline ? 24_000_000 : 2_000_000, limitInputChannels: 4, sequentialRead: true, failOn: 'warning' };
let peakRss = process.memoryUsage().rss;
let completed = false;
// A crashed host must not leave a native child encoding independently forever.
process.on('disconnect', () => { if (!completed) process.exit(1); });
const heartbeat = setInterval(() => { peakRss = Math.max(peakRss, process.memoryUsage().rss); if (process.connected) process.send({ rss: peakRss }); }, 100);
const hashFile = async file => { const hash = createHash('sha256'); for await (const chunk of require('node:fs').createReadStream(file)) hash.update(chunk); return hash.digest('hex'); };
async function recordPeakRss() {
  // Linux ru_maxrss can include the parent's footprint before exec. VmHWM
  // belongs to this executable's address space, including peaks between samples.
  let highWater;
  if (process.platform === 'linux') {
    const status = await fs.readFile('/proc/self/status', 'utf8');
    const match = status.match(/^VmHWM:\s+(\d+)\s+kB$/m);
    if (!match || !Number.isFinite(highWater = Number(match[1]) * 1024) || highWater <= 0) throw new Error('Worker memory accounting unavailable');
  } else highWater = (process.resourceUsage().maxRSS || 0) * 1024;
  peakRss = Math.max(peakRss, process.memoryUsage().rss, highWater);
}

async function main() {
  const input = path.join(directory, 'input');
  const byteSize = (await fs.stat(input)).size;
  if (byteSize > (inspect || largeOffline ? 64 : 4) * 1024 * 1024) throw new Error('Encoded image limit exceeded');
  if (inspect) {
    const handle = await fs.open(input, 'r'), header = Buffer.alloc(12);
    try { await handle.read(header, 0, 12, 0); } finally { await handle.close(); }
    const raster = header[0] === 0xff && header[1] === 0xd8
      || header.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
      || ['GIF87a','GIF89a'].includes(header.toString('ascii',0,6))
      || header.toString('ascii',0,4) === 'RIFF' && header.toString('ascii',8,12) === 'WEBP'
      || header.toString('ascii',0,2) === 'II' && [42,43].includes(header.readUInt16LE(2))
      || header.toString('ascii',0,2) === 'MM' && [42,43].includes(header.readUInt16BE(2));
    if (!raster) throw new Error('Unsupported original format');
  }
  const options = inspect ? { purpose: process.argv[4] } : JSON.parse(await fs.readFile(path.join(directory, 'options.json'), 'utf8'));
  const metadata = await sharp(input, limits).metadata();
  const types = inspect || largeOffline ? { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', tiff: 'image/tiff' } : { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  const contentType = types[metadata.format];
  if (!contentType || !metadata.width || !metadata.height) throw new Error('Unsupported image');
  const pages = metadata.pages || 1;
  if (inspect || largeOffline) {
    if (metadata.format === 'tiff' && pages !== 1 || !['uchar', 'ushort'].includes(metadata.depth)) throw new Error('Unsupported original depth or TIFF pages');
  } else if (pages !== 1 || metadata.depth !== 'uchar') throw new Error('Only static 8-bit JPEG, PNG and WebP are qualified');
  const width = metadata.autoOrient?.width || (metadata.orientation >= 5 ? metadata.height : metadata.width);
  const height = metadata.autoOrient?.height || (metadata.orientation >= 5 ? metadata.width : metadata.height);
  const frameHeight = metadata.pageHeight || metadata.height;
  const pixels = metadata.width * frameHeight;
  if (inspect || largeOffline) {
    if (metadata.width > 12000 || frameHeight > 12000 || pixels > 24_000_000 || pixels * Math.max(4, metadata.channels) * (metadata.depth === 'ushort' ? 2 : 1) > 128 * 1024 * 1024) throw new Error('Original safety limit exceeded');
  } else if (metadata.width > 2048 || frameHeight > 2048 || pixels > 2_000_000
    || pixels * Math.max(4, metadata.channels) > 8 * 1024 * 1024) throw new Error('Decoded image limit exceeded');
  const animated = (metadata.format === 'gif' || metadata.format === 'webp') && pages > 1;
  if (pages > 1 && !animated) throw new Error('Unsupported multipage image');
  if (animated && (pages > 200 || pixels * pages > 32_000_000)) throw new Error('Animation limit exceeded');
  const originalSha256 = await hashFile(input);
  // Covers and editorial uploads explicitly request detail. Only camera JPEGs may use photo encoding.
  const photo = options.purpose === 'auto' && metadata.format === 'jpeg' && !metadata.hasAlpha && metadata.exif
    && hasCameraTags(metadata.exif);
  const profile = animated ? 'animated' : photo ? 'photo' : 'detail';
  if (inspect) {
    // Header-only admission never decompresses a raster or runs an encoder.
    await recordPeakRss();
    return { contentType, manifest: { version: 1, width, height: animated ? frameHeight : height, animated, profile, originalSha256, originalContentType: contentType, variants: [] }, peakRss,
      eligible: byteSize <= 4 * 1024 * 1024 && pixels <= 2_000_000 && metadata.width <= 2048 && frameHeight <= 2048 && pages === 1 && metadata.depth === 'uchar' && ['jpeg','png','webp'].includes(metadata.format) };
  }
  const variants = [];
  if (animated) {
    // Fully decode all frames within the aggregate budget, but preserve the original animation bytes.
    await sharp(input, { ...limits, animated: true, limitInputPixels: 32_000_000 }).timeout({ seconds: 10 }).stats();
  } else {
    const targets = [320, 640, 960, 1280, 1920];
    // Dynamic full-width heroes at 1440/1920 CSS px need these candidates at DPR 2.
    if (width >= height * 1.25 && width >= 2880) targets.push(2880);
    if (width >= height * 1.25 && width >= 3840) targets.push(3840);
    if (largeOffline && metadata.format === 'tiff' && width <= 3840 && height <= 4096) targets.push(width);
    const widths = [...new Set(targets.map(target => Math.max(1, Math.floor(Math.min(target, width, width * 4096 / height)))))];
    let outputBytes = 0;
    for (const target of widths) {
      if (photo && target === width) continue; // The full-size photo uses its original candidate.
      const file = path.join(directory, `${target}.webp`);
      const info = await sharp(input, limits).autoOrient().withIccProfile('srgb')
        .resize({ width: target, withoutEnlargement: true })
        .webp(photo ? { quality: 90, alphaQuality: 100, effort: 3, smartSubsample: true } : { lossless: true, effort: 3, exact: true })
        .timeout({ seconds: 10 }).toFile(file);
      outputBytes += info.size;
      if (outputBytes > 256 * 1024 * 1024) throw new Error('Output size limit exceeded');
      // Browser-readable originals remain full-resolution srcset candidates. A larger
      // derivative wastes bandwidth; retain TIFF conversions needed for display.
      if (['jpeg','png','webp'].includes(metadata.format) && info.size >= byteSize) continue;
      variants.push({ key: target, width: info.width, height: info.height, bytes: info.size, sha256: await hashFile(file) });
    }
  }
  await recordPeakRss();
  return { contentType, manifest: { version: 1, width, height: animated ? frameHeight : height, animated, profile, originalSha256, originalContentType: contentType, variants }, peakRss };
}

// Bounded TIFF IFD parsing of EXIF camera tags; uncertain JPEGs remain lossless.
function hasCameraTags(exif) {
  try {
    const base = exif.subarray(0, 6).toString() === 'Exif\0\0' ? 6 : 0;
    const little = exif.toString('ascii', base, base + 2) === 'II';
    const u16 = offset => little ? exif.readUInt16LE(offset) : exif.readUInt16BE(offset);
    const u32 = offset => little ? exif.readUInt32LE(offset) : exif.readUInt32BE(offset);
    if (u16(base + 2) !== 42) return false;
    const start = base + u32(base + 4), count = Math.min(u16(start), 128), tags = new Set();
    for (let index = 0; index < count; index++) tags.add(u16(start + 2 + index * 12));
    return tags.has(0x010f) && tags.has(0x0110);
  } catch { return false; }
}
main().then(async result => {
  clearInterval(heartbeat);
  await fs.writeFile(path.join(directory, inspect ? 'inspection.json' : 'result.json'), JSON.stringify(result));
  completed = true;
  if (process.connected) process.disconnect();
}).catch(async error => {
  clearInterval(heartbeat);
  await fs.writeFile(path.join(directory, 'error.txt'), String(error.message).slice(0, 200)).catch(() => {});
  process.exitCode = 1;
  completed = true;
  if (process.connected) process.disconnect();
});
