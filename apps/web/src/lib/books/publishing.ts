import { z } from 'zod';
const text = (max: number) => z.string().trim().max(max).nullish().transform(value => value || null);
export const bookSlugSchema = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const bookImageSchema = text(2048).refine(value => {
  if (!value) return true;
  if (/^\/(?:images|api\/media)\//.test(value) && !value.includes('..')) return true;
  try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; }
}, 'სურათის მისამართი არასწორია.');
const seo = { seoTitle: text(300), seoDescription: text(2000), socialImageUrl: bookImageSchema };
export const bookDraftSchema = z.object({ title: z.string().trim().min(1, 'სათაური სავალდებულოა').max(300), slug: bookSlugSchema, author: text(200), description: text(4000), coverImageUrl: bookImageSchema, ...seo });
export const pageDraftSchema = z.object({ title: text(300), content: z.string().max(400_000), contentFormat: z.enum(['html', 'markdown']), ...seo });
export const bookSnapshotSchema = bookDraftSchema.extend({ pageOrder: z.array(z.number().int().positive()).max(10000) });
export type BookDraft = z.infer<typeof bookDraftSchema>;
export type PageDraft = z.infer<typeof pageDraftSchema>;
export type BookSnapshot = z.infer<typeof bookSnapshotSchema>;
export const publishingIntentSchema = z.enum(['save', 'publish', 'unpublish', 'restore', 'alias', 'next']);
export type PublishingIntent = z.infer<typeof publishingIntentSchema>;
export interface PublishingContext { version: number; status: string; draftRevisionId: string | null; publishedRevisionId: string | null; revisions: { id: string; number: number; createdAt: string }[] }
