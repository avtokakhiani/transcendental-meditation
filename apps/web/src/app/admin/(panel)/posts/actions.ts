'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { FormState } from '@/components/admin/form-feedback';
import { articleInputSchema } from '@/lib/articles/authoring';
import { requireUser } from '@/server/auth';
import { prisma } from '@/server/db';
import { DiscoveryValidation } from '@/server/services/taxonomy';
import { ArticleConflict, ArticleValidation, changeArticle } from '@/server/services/article-revisions';
const read = (data: FormData, key: string) => typeof data.get(key) === 'string' ? String(data.get(key)) : '';
const intentSchema = z.enum(['save', 'publish', 'restore', 'unpublish', 'reconcile', 'alias']);
export async function savePostAction(_previous: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser();
  let id: string;
  try {
    const intent = intentSchema.parse(read(data, 'intent') || 'save');
    const input = intent === 'save' || intent === 'publish' ? articleInputSchema.parse({
      ...Object.fromEntries(['title', 'slug', 'displayHeading', 'cardTitle', 'excerpt', 'cardExcerpt', 'editorialByline', 'category', 'coverImageUrl', 'coverImageAlt', 'coverCrop', 'seoTitle', 'seoDescription', 'layoutKey'].map(key => [key, read(data, key)])),
      heroFocus: data.has('heroFocus') ? JSON.parse(read(data, 'heroFocus')) : undefined,
      heroOverlay: data.has('heroOverlay') ? Number(read(data, 'heroOverlay')) : undefined,
      discovery:data.has('discovery')?JSON.parse(read(data,'discovery')):undefined,
      body: { format: read(data, 'bodyFormat'), serialized: read(data, 'body') },
    }) : undefined;
    const saved = await changeArticle(prisma, { id: read(data, 'id') || undefined, expectedVersion: z.coerce.number().int().nonnegative().parse(read(data, 'version')), expectedLegacyToken: read(data, 'legacyToken'), actorId: user.id, intent, input, revisionId: read(data, 'revisionId') || undefined, aliasSlug: read(data,'aliasSlug') || undefined });
    id = saved.id;
  } catch (error) {
    if (error instanceof ArticleConflict) return {error: error.message};
    if (error instanceof ArticleValidation || error instanceof DiscoveryValidation) {
      return {error: error.message, issues: error.field ? [{path: error.field, message: error.message}] : []};
    }
    if (error instanceof z.ZodError) {
      const labels: Record<string, string> = { title: 'სათაური', summary: 'ვიზუალური კომპონენტის ტექსტური აღწერა', alt: 'სურათის ალტერნატიული ტექსტი', rows: 'გრაფიკის მონაცემები', label: 'მაჩვენებლის დასახელება', value: 'მაჩვენებლის მნიშვნელობა', url: 'წყაროს ბმული', coverImageAlt: 'სურათის ალტერნატიული ტექსტი', slug: 'სტატიის მისამართი' };
      const issues = error.issues.map(issue => {
        const path = read(data,'intent') === 'alias' ? 'aliasSlug' : issue.path.join('.');
        const field = String(issue.path.at(-1));
        const message = field === 'widthPercent' ? 'აირჩიეთ სიგანე 10%-დან 100%-მდე.'
          : field === 'slug' ? 'გამოიყენეთ ლათინური ასოები, ციფრები და ტირე.'
          : issue.code === 'too_big' ? 'მაქსიმუმი — ' + issue.maximum
          : 'შეავსეთ ან შეასწორეთ ველი' + (labels[field] ? ' — ' + labels[field] : '') + '.';
        return {path, message};
      });
      return {error: issues[0]?.message ?? 'შეამოწმეთ ველები.', issues};
    }
    if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') return { error: 'ეს მისამართი უკვე გამოიყენება. აირჩიეთ სხვა მისამართი.' };
    return { error: 'სტატია ვერ შეინახა. ცვლილებები ფორმაში დარჩა; სცადეთ ხელახლა.' };
  }
  revalidatePath('/', 'layout');
  redirect(`/admin/posts/${id}?saved=1`);
}
export async function deletePostAction(data: FormData): Promise<void> {
  const user = await requireUser();
  const intent = z.enum(['delete','recover']).parse(read(data, 'intent'));
  if (user.role !== 'admin') redirect('/admin/posts');
  await changeArticle(prisma, { id: read(data, 'id'), expectedVersion: Number(read(data, 'version')), expectedLegacyToken: read(data, 'legacyToken'), actorId: user.id, intent });
  revalidatePath('/', 'layout');
  redirect('/admin/posts');
}
