import {withStaticContent} from '@/components/seo/static-page';
import {contentMetadata} from '@/server/content-metadata';
import {staticDescriptor} from '@/lib/seo/static-content';
import type { Metadata } from 'next';
import HeroImage from '@/components/site/hero-image';
import benefitHero from '@/components/site/benefit-hero.module.css';
import { prisma } from '@/server/db';
import { listPublishedBooks } from '@/server/services/books';
import hero from '../stress-and-anxiety/stress-and-anxiety.module.css';
import styles from './books.module.css';
import { BookCarousel } from './book-carousel';
import { BookCatalog } from './book-catalog';
import { MediaScope } from '@/components/media-scope';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...contentMetadata(staticDescriptor('/books')!),
  title: 'წიგნები',
  description: 'წიგნები მედიტაციისა და სიმშვიდის შესახებ, რომლებიც ონლაინ იკითხება.',
};

async function BooksPage() {
  const books = await listPublishedBooks(prisma);

  return (
    <MediaScope sources={books.map(book => book.coverImageUrl)}><div className="bg-cream-100">
      <section aria-labelledby="books-heading" className={`${hero.hero} ${styles.hero} ${benefitHero.hero} ${benefitHero.books}`}>
        <HeroImage src="/images/books-hero-water.jpeg" alt="" fill preload quality={90}
          sizes="(max-width: 767px) max(100vw, 500px), 100vw" className={hero.photograph} style={{ objectPosition: 'center' }} />
        <h1 id="books-heading" className={hero.heading}>წიგნები</h1>
      </section>

      <BookCarousel books={books} />

      <BookCatalog books={books} />
    </div></MediaScope>
  );
}

export default withStaticContent("/books",BooksPage);
