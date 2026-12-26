import { z } from 'zod';

export const IMAGE_WIDTHS = [320, 640, 960, 1280, 1920] as const;
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/tiff,.tif,.tiff';
export const imageManifestSchema = z.object({
  version: z.literal(1), width: z.number().int().positive().max(12000), height: z.number().int().positive().max(12000),
  animated: z.boolean(), profile: z.enum(['detail', 'photo', 'animated']), originalSha256: z.string().regex(/^[a-f0-9]{64}$/),
  defaultBlob: z.string().max(400).optional(),
  originalContentType: z.enum(['image/jpeg','image/png','image/webp','image/gif','image/tiff']).optional(),
  variants: z.array(z.object({ width: z.number().int().positive().max(3840), height: z.number().int().positive().max(4096),
    key: z.number().int().positive().max(3840), bytes: z.number().int().positive(), sha256: z.string().regex(/^[a-f0-9]{64}$/) })).max(7),
});
export type ImageManifest = z.infer<typeof imageManifestSchema>;
/** Delivery metadata is computed from the inspected original, never stored in the manifest. */
export type MediaImageMetadata = ImageManifest & { edgeEligible?: boolean };
export type MediaImages = Record<string, MediaImageMetadata>;
export function parseImageManifest(value: string | null | undefined): ImageManifest | undefined {
  try { return imageManifestSchema.parse(JSON.parse(value ?? 'null')); } catch { return undefined; }
}
export function mediaId(src: string | undefined): string | undefined {
  return src?.match(/^(?:https:\/\/(?:www\.)?learntm\.ge)?\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i)?.[1]?.toLowerCase();
}
export function renditionName(id: string, key: number) { return `renditions/${id.toLowerCase()}/v1/${key}.webp`; }

export function cloudflareImageEligible(manifest: ImageManifest | undefined, original: { contentType: string; originalName: string; byteSize: number }) {
  return Boolean(manifest && !manifest.animated && manifest.profile !== 'animated'
    && manifest.width >= 320 && manifest.height >= 128 && manifest.width * manifest.height <= 100_000_000
    && original.byteSize > 0 && original.byteSize <= 100_000_000
    && ['image/jpeg', 'image/png', 'image/webp'].includes(original.contentType)
    && !/(?:^|[\s._-])(?:logo|logos|icon|icons|favicon|wordmark|brandmark)(?:[\s._-]|$)/i.test(original.originalName));
}

/** The same five canonical URLs are reused by covers, cards, heroes and inline images. */
function cloudflareImageUrl(id: string, width: number) {
  return `/cdn-cgi/image/width=${width},fit=scale-down,quality=90,format=auto,onerror=redirect/api/media/${id}`;
}

export function mediaImageAttributes(src: string, manifest?: MediaImageMetadata, sizes = '(min-width: 1024px) 960px, calc(100vw - 48px)', edgeEnabled = false) {
  const id = mediaId(src);
  if (!id || !manifest || manifest.animated) return {};
  if (edgeEnabled && manifest.edgeEligible) {
    // The last requested bucket may exceed the native width. scale-down keeps
    // the native pixels, and the descriptor must reflect the actual output.
    const last = IMAGE_WIDTHS.findIndex(width => width >= manifest.width);
    const widths = last < 0 ? IMAGE_WIDTHS : IMAGE_WIDTHS.slice(0, last + 1);
    const fallback = widths.find(width => width >= 960) ?? widths[widths.length - 1]!;
    return { src: cloudflareImageUrl(id, fallback), srcSet: widths.map(width =>
      `${cloudflareImageUrl(id, width)} ${Math.min(width, manifest.width)}w`).join(', '),
      sizes, width: manifest.width, height: manifest.height };
  }
  if (!manifest.variants.length) return {};
  const variants = [...manifest.variants].sort((a, b) => a.width - b.width);
  const fallback = variants.find(variant => variant.width >= 960) ?? variants[variants.length - 1]!;
  const url = (key: number) => `/api/media/${id}/renditions/v1/${key}.webp`;
  const originalSupported = ['image/jpeg','image/png','image/webp'].includes(manifest.originalContentType ?? '');
  const includeOriginal = originalSupported && (variants[variants.length - 1]!.width < manifest.width || manifest.profile === 'photo');
  const candidates = variants.filter(variant => !includeOriginal || variant.width < manifest.width).map(variant => `${url(variant.key)} ${variant.width}w`);
  if (includeOriginal) candidates.push(`${src} ${manifest.width}w`);
  return { src: url(fallback.key), srcSet: candidates.join(', '),
    sizes, width: manifest.width, height: manifest.height };
}
