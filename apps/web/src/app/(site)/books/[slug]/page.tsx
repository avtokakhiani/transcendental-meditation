import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { bookMetadata } from '@/server/book-metadata';
import { cache } from 'react';
import { BookDetail } from '@/components/books/book-detail';
import { prisma } from '@/server/db';
import { getPublishedBook } from '@/server/services/books';

export const dynamic = 'force-dynamic';

const loadBook = cache((slug: string) => getPublishedBook(prisma, slug));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const book = await loadBook((await params).slug);
  if (book === null) return {};
  return bookMetadata(book);
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const book = await loadBook((await params).slug);
  if (book === null) notFound();
  if (book.isAlias) permanentRedirect(`/books/${book.slug}`);

  return <BookDetail book={book} />;
}
