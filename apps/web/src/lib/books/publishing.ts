import { z } from 'zod';
import {contributionSchema} from '../seo/discovery';
const text = (max: number) => z.string().trim().max(max).nullish().transform(value => value || null);
export const bookSlugSchema = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const bookImageSchema = text(2048).refine(value => {
  if (!value) return true;
  if (/^\/(?:images|api\/media)\//.test(value) && !value.includes('..')) return true;
  try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; }
}, 'სურათის მისამართი არასწორია.');
const seo = { seoTitle: text(300), seoDescription: text(2000), socialImageUrl: bookImageSchema, noindex:z.preprocess(v=>v==='true'||v==='on'?true:v===undefined||v===''||v==='false'?false:v,z.boolean()).optional() };
export const bookDraftSchema = z.object({
  fullyPublished: z.preprocess(v => v === 'on' ? true : v, z.boolean()).optional(),
  title: z.string().trim().min(1, 'სათაური სავალდებულოა').max(300), slug: bookSlugSchema, author: text(200), description: text(4000), coverImageUrl: bookImageSchema, contributions:z.array(contributionSchema).max(20).optional(), translator:text(300), originalPublication:text(1000), digitalEdition:text(1000), ...seo });
export const pageDraftSchema = z.object({
  title: text(300), content: z.string().max(400_000), contentFormat: z.enum(['html', 'markdown']),
  numbering: z.enum(['auto', 'none', 'custom']).optional(),
  customNumber: z.string().trim().max(24).optional(),
  ...seo,
}).refine(page => page.numbering !== 'custom' || !!page.customNumber, {
  path: ['customNumber'], message: 'მიუთითეთ თავის ნომერი.',
});
export const bookSnapshotSchema = bookDraftSchema.extend({ pageOrder: z.array(z.number().int().positive()).max(10000) });
export type BookDraft = z.infer<typeof bookDraftSchema>;
export type PageDraft = z.infer<typeof pageDraftSchema>;
export type BookSnapshot = z.infer<typeof bookSnapshotSchema>;
export const publishingIntentSchema = z.enum(['save', 'publish', 'unpublish', 'restore', 'alias', 'next']);
export type PublishingIntent = z.infer<typeof publishingIntentSchema>;
export interface PublishingContext { version: number; status: string; draftRevisionId: string | null; publishedRevisionId: string | null; revisions: { id: string; number: number; createdAt: string }[] }
