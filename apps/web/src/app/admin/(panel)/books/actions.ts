'use server';

import { bookDraftSchema, pageDraftSchema, publishingIntentSchema } from '@/lib/books/publishing';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { FormState } from '@/components/admin/form-feedback';
import { requireUser } from '@/server/auth';
import { prisma } from '@/server/db';
import {
  BookConflict,
  BookValidation,
  changeBook,
  changeBookPage,
  deleteBook,
  deleteBookPage,
  moveBookPage,
  setFeaturedBook,
} from '@/server/services/books';

function read(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

export async function saveFeaturedBookAction(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  if (!formData.has('featuredBookId')) return { error: 'აირჩიე გამოქვეყნებული წიგნი ან ვარიანტი „წიგნის გარეშე“.' };
  const value = read(formData, 'featuredBookId');
  if (value !== '' && !z.string().uuid().safeParse(value).success) return { error: 'აირჩიე გამოქვეყნებული წიგნი.' };
  if (!(await setFeaturedBook(prisma, value || null))) return { error: 'ეს წიგნი აღარ არის გამოქვეყნებული. აირჩიე სხვა წიგნი.' };
  revalidatePath('/');
  revalidatePath('/admin/books');
  redirect('/admin/books?featuredSaved=1');
}

export async function saveBookAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  let saved: { id: string };
  try {
    const intent = publishingIntentSchema.parse(read(formData, 'intent') || 'save');
    const discovery=formData.has('discovery')?JSON.parse(read(formData,'discovery')):{};
    const input = ['save', 'publish'].includes(intent) ? bookDraftSchema.parse({...Object.fromEntries(formData),contributions:discovery.contributions}) : undefined;
    saved = await changeBook(prisma, { id: read(formData, 'id') || undefined, version: version(formData), intent, input,
      revisionId: read(formData, 'revisionId') || undefined, alias: read(formData, 'aliasSlug'), actorId: actor.id });
  } catch (error) { return failure(error); }
  revalidatePath('/', 'layout');
  redirect(`/admin/books/${saved.id}?saved=1`);
}

export async function deleteBookAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = read(formData, 'id');
  try { await deleteBook(prisma, z.uuid().parse(id), version(formData)); }
  catch (error) { if (error instanceof BookConflict) redirect(`/admin/books/${id}?conflict=1`); throw error; }
  revalidatePath('/', 'layout');
  redirect('/admin/books');
}

export async function saveBookPageAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const bookId = read(formData, 'bookId');
  let targetId: string;
  try {
    z.uuid().parse(bookId);
    const intent = publishingIntentSchema.parse(read(formData, 'intent') || 'save');
    if (intent === 'alias') throw new BookValidation('თავის მისამართი მუდმივია.');
    const input = ['save', 'next', 'publish'].includes(intent) ? pageDraftSchema.parse(Object.fromEntries(formData)) : undefined;
    targetId = (await changeBookPage(prisma, {bookId, pageId: read(formData, 'pageId') || undefined,
      version: version(formData), intent, input, revisionId: read(formData, 'revisionId') || undefined, actorId: actor.id})).id;
  } catch (error) { return failure(error); }
  revalidatePath('/', 'layout');
  if (read(formData, 'intent') === 'next') redirect(`/admin/books/${bookId}/pages/new`);
  redirect(`/admin/books/${bookId}/pages/${targetId}?saved=1`);
}

export async function deleteBookPageAction(formData: FormData): Promise<void> {
  await requireUser();
  const bookId = read(formData, 'bookId');
  try { await deleteBookPage(prisma, z.uuid().parse(bookId), z.uuid().parse(read(formData, 'pageId')), version(formData), version(formData, 'bookVersion')); }
  catch (error) { if (error instanceof BookConflict) redirect(`/admin/books/${bookId}?conflict=1`); throw error; }
  revalidatePath('/', 'layout');
  redirect(`/admin/books/${bookId}`);
}

export async function moveBookPageAction(formData: FormData): Promise<void> {
  const actor = await requireUser();
  const bookId = read(formData, 'bookId');
  const direction = read(formData, 'direction') === 'up' ? 'up' : 'down';
  try { await moveBookPage(prisma, z.uuid().parse(bookId), z.uuid().parse(read(formData, 'pageId')), direction, version(formData), actor.id); }
  catch (error) { if (error instanceof BookConflict) redirect(`/admin/books/${bookId}?conflict=1`); throw error; }
  revalidatePath('/', 'layout');
}

function version(data: FormData, key = 'version') {
  // Missing tokens must never silently become version zero.
  return z.coerce.number().int().nonnegative().parse(data.has(key) ? read(data, key) : NaN);
}
function failure(error: unknown): FormState {
  if (error instanceof BookConflict || error instanceof BookValidation) return { error: error.message };
  if (error instanceof z.ZodError) return { error: error.issues[0]?.message ?? 'მონაცემები არასწორია.' };
  return { error: 'შენახვა ვერ დასრულდა. თქვენი ცვლილებები ფორმაში დარჩა; სცადეთ ხელახლა.' };
}
