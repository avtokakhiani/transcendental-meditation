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
export type MediaImages = Record<string, ImageManifest>;
export function parseImageManifest(value: string | null | undefined): ImageManifest | undefined {
  try { return imageManifestSchema.parse(JSON.parse(value ?? 'null')); } catch { return undefined; }
}
export function mediaId(src: string | undefined): string | undefined {
  return src?.match(/^\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i)?.[1]?.toLowerCase();
}
export function renditionName(id: string, key: number) { return `renditions/${id.toLowerCase()}/v1/${key}.webp`; }
export function mediaImageAttributes(src: string, manifest?: ImageManifest, sizes = '(min-width: 1024px) 960px, calc(100vw - 48px)') {
  const id = mediaId(src);
  if (!id || !manifest || manifest.animated || !manifest.variants.length) return {};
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
