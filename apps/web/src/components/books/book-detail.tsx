import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { BookCover } from '@/components/book-cover';
import { ContinueReading } from '@/components/reader/continue-reading';
import { BookDescription } from './book-description';
import type { BookDetail as BookDetailData } from '@/server/services/books';
import styles from './book-detail.module.css';
import { MediaScope } from '../media-scope';

/** Shared presentation for every book; pagination stays owned by the book data and reader. */
export function BookDetail({ book, previewBasePath, previewQuery = '' }: { book: BookDetailData; previewBasePath?: string; previewQuery?: string }) {
  const chapters = book.toc.map((entry) => (
    <li key={entry.number}>
      <Link
        href={`${previewBasePath ?? `/books/${book.slug}`}/${entry.number}${previewQuery}` as never}
        className="flex items-baseline justify-between gap-6 border-b border-plum-300/40 py-5 text-plum-800 transition hover:text-plum-500"
      >
        <span className="min-w-0 text-base leading-7 [overflow-wrap:anywhere] sm:text-[17px]">{entry.title}</span>
        {entry.label !== null && <span className="shrink-0 font-serif text-sm text-saffron-600 italic tabular-nums">{entry.label}</span>}
      </Link>
    </li>
  ));
  return (
    <MediaScope sources={[book.coverImageUrl]}><div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 lg:px-10 lg:pt-16">
      <Link href="/books" className="inline-flex items-center gap-2 text-sm text-plum-500 hover:text-plum-800">
        <ArrowLeft aria-hidden="true" className="size-4" />
        ბიბლიოთეკა
      </Link>

      <div data-book-layout className="mt-10 grid items-start gap-10 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] md:gap-12 lg:gap-20">
        <div data-book-cover-frame className={styles.coverFrame}>
          <BookCover title={book.title} author={book.author} coverImageUrl={book.coverImageUrl} className={styles.cover} />
        </div>

        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h1 className={`${styles.title} leading-tight font-normal text-plum-800`}>{book.title}</h1>
          {book.author !== null ? <p className="mt-3 font-serif text-lg text-plum-500">{book.author}</p> : null}
          {book.description !== null ? (
            <BookDescription key={book.id} description={book.description} />
          ) : null}
          {book.pageCount > 0 ? <p className="mt-4 text-sm text-plum-400">{book.pageCount} თავი</p> : null}

          {book.pageCount > 0 ? <ContinueReading slug={book.slug} pageNumbers={book.pageNumbers} previewBasePath={previewBasePath} previewQuery={previewQuery} /> : null}
        </div>
      </div>

      {book.toc.length > 0 ? (
        <section aria-labelledby="book-contents-heading" className="mx-auto mt-16 max-w-4xl lg:mt-24">
          <h2 id="book-contents-heading" className="text-2xl leading-snug font-light text-plum-800 sm:text-3xl">სარჩევი</h2>
          <ol className="mt-6 border-t border-plum-300/40">
            {chapters.slice(0, 10)}
          </ol>
          {chapters.length > 10 && (
            <details className="group/toc">
              <summary className="cursor-pointer py-5 text-plum-800 hover:text-plum-500">
                <span className="group-open/toc:hidden">სრული სარჩევის ნახვა</span>
                <span className="hidden group-open/toc:inline">სარჩევის ჩაკეცვა</span>
              </summary>
              <ol start={11}>{chapters.slice(10)}</ol>
            </details>
          )}
        </section>
      ) : null}
    </div></MediaScope>
  );
}
