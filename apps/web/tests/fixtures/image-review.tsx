import { notFound } from 'next/navigation';
import { BooksShelf } from '@/components/landing/books-shelf';
import { BookCarousel } from '@/app/(site)/books/book-carousel';
import { BookCatalog } from '@/app/(site)/books/book-catalog';
import { BookDetail } from '@/components/books/book-detail';
import { PostCard } from '@/components/post-card';
import { ArticleHero } from '@/components/articles/article-hero';
import { RichContent } from '@/components/rich-content';
import { MediaScope } from '@/components/media-scope';
import { EditorialImage } from '@/components/media-image';
import { StructuredDocument } from '@/components/articles/document-renderer';
import type { ArticleDocument } from '@/lib/articles/document';

export default async function Review({ searchParams }: { searchParams: Promise<{ id?: string; shelf?: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const { id, shelf } = await searchParams;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const src = `/api/media/${id}`;
  const document: ArticleDocument = { version: 1, blocks: [{ type: 'figure', id: 'structured-figure', asset: { kind: 'media', mediaId: id }, alt: 'Structured graph', width: 1800, height: 2737, widthPercent: 50, sourceIds: [] }], sources: [] };
  const book = { id: 'local-image-review', slug: 'local-image-review', title: 'ცნობიერება და მედიტაცია', author: 'ადგილობრივი შემოწმება', description: 'გამოსახულების ხარისხისა და ადაპტური ზომების შემოწმება.', coverImageUrl: src, pageCount: 0, chapterCount: 0, toc: [], pageNumbers: [] };
  if (shelf) return <MediaScope sources={[src]}><BooksShelf featuredBook={book} /></MediaScope>;
  return <MediaScope sources={[src]}><BooksShelf featuredBook={book} /><BookCarousel books={[book]} /><BookCatalog books={[book]} /><BookDetail book={book} />
    <ArticleHero image={src} alt="Qualification cover" title="Local article cover" />
    <div className="mx-auto max-w-5xl p-6"><PostCard post={{ id: 'local-review', slug: 'local-review', title: 'Card', excerpt: '', coverImageUrl: src, publishedAt: null, readingMinutes: 1 }} />
      <RichContent content={`<p>Inline image</p><figure style="width:50%"><img src="${src}" alt="Inline graph"></figure>`} format="html" />
      <RichContent content={`![Markdown book image](${src})`} format="markdown" />
    </div>
    <MediaScope sources={[JSON.stringify(document)]}><StructuredDocument document={document} /></MediaScope>
    <div data-editorial-image className="relative mx-auto aspect-video max-w-xl"><EditorialImage src={src} alt="Preserved layout image" fill sizes="(min-width: 576px) 576px, 100vw" /></div>
    <div data-static-image className="relative mx-auto aspect-video max-w-xl"><EditorialImage src="/images/about-hero-sunset.jpg" alt="Existing static optimizer" fill sizes="(min-width: 576px) 576px, 100vw" /></div>
    </MediaScope>;
}
