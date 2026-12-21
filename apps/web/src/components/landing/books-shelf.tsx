import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { BookCover } from '@/components/book-cover';
import type { FeaturedBook } from '@/server/services/books';
import styles from './books-shelf.module.css';

export function BooksShelf({ featuredBook }: { featuredBook: FeaturedBook | null }) {
  if (featuredBook === null) return null;

  return (
    <section aria-labelledby="books-heading" className={`${styles.shelf} bg-cream-200 py-12 sm:py-14 lg:py-16`}>
      <div className={`${styles.layout} mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:gap-16 lg:px-10 ${featuredBook !== null ? 'md:grid-cols-2' : ''}`}>
        <div className={styles.copy}>
          <p className={`${styles.eyebrow} text-[11px] uppercase tracking-[0.28em] text-plum-500`}>ბიბლიოთეკა</p>
          <h2 id="books-heading" className={`${styles.heading} mt-3 text-2xl leading-snug font-light text-plum-800 sm:text-3xl`}>
            წიგნები ცნობიერების შესახებ
          </h2>
          <p className={`${styles.description} mt-5 max-w-lg text-[15px] leading-7 text-plum-500`}>
            აღმოაჩინე წიგნები ცნობიერების, მედიტაციისა და პიროვნული განვითარების შესახებ. გაეცანი ქართულად ხელმისაწვდომ გამოცემებს.
          </p>
          <Link
            href="/books"
            className={`${styles.cta} mt-6 inline-flex items-center gap-2 rounded-full border border-plum-300 px-7 py-3.5 text-[15px] text-plum-800 transition-colors hover:border-plum-500 hover:bg-cream-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum-700`}
          >
            დაათვალიერე წიგნები
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {featuredBook !== null ? (
          <div className={`${styles.book} flex min-w-0 justify-center`}>
            <Link
              href={`/books/${featuredBook.slug}`}
              aria-labelledby={`featured-book-${featuredBook.id}`}
              className="group block w-full max-w-sm rounded-sm text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-plum-700"
            >
              <div className="mx-auto w-44 max-w-full sm:w-56">
                <BookCover title={featuredBook.title} author={featuredBook.author} coverImageUrl={featuredBook.coverImageUrl} featured sizes="(max-width: 639px) 176px, 224px" />
              </div>
              <h3 id={`featured-book-${featuredBook.id}`} className="mt-[0.8625rem] text-lg leading-snug font-medium text-plum-800 group-hover:text-plum-500">{featuredBook.title}</h3>
              {featuredBook.author !== null ? <p className="mt-2 text-sm text-plum-500">{featuredBook.author}</p> : null}
              {featuredBook.chapterCount > 0 ? <p className="mt-1 text-xs leading-relaxed text-plum-400">გამოქვეყნებული თავები: {featuredBook.chapterCount}</p> : null}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
