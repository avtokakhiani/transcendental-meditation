import {contentContributors} from '@/server/contributors';
import {contentMetadata} from '@/server/content-metadata';
import {ContentJsonLd} from '@/components/seo/content-jsonld';
import {bookDescriptor} from '@/server/book-metadata';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { BookDetail } from '@/components/books/book-detail';
import { prisma } from '@/server/db';
import { getPublishedBook } from '@/server/services/books';
import {ContributorAttribution} from '@/components/contributor-attribution';

export const dynamic = 'force-dynamic';

const loadBook = cache((slug: string) => getPublishedBook(prisma, slug));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const book = await loadBook((await params).slug);
  if (book === null) return {};
  return contentMetadata(await contentContributors(bookDescriptor(book),{contributions:book.contributions}));
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const book = await loadBook((await params).slug);
  if (book === null) notFound();
  if (book.isAlias) permanentRedirect(`/books/${book.slug}`);

  return <><ContentJsonLd content={bookDescriptor(book)} contributions={{contributions:book.contributions}}/><ContributorAttribution value={{contributions:book.contributions}}/><BookDetail book={book}/>{book.translator||book.originalPublication||book.digitalEdition?<dl className="mx-auto mb-14 max-w-4xl space-y-3 px-5 text-sm leading-7 text-plum-600">{book.translator?<div><dt>მთარგმნელი</dt><dd>{book.translator}</dd></div>:null}{book.originalPublication?<div><dt>ორიგინალური გამოცემა</dt><dd>{book.originalPublication}</dd></div>:null}{book.digitalEdition?<div><dt>ქართული ციფრული გამოცემა</dt><dd>{book.digitalEdition}</dd></div>:null}</dl>:null}</>;
}
