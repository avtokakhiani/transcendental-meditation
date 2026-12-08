import type { Metadata } from 'next';
import Image from '@/components/site/hero-image';
import hero from '../stress-and-anxiety/stress-and-anxiety.module.css';
import styles from './articles-hero.module.css';
import { ArticlesHeaderBackground } from './articles-header-background';
import { LatestArticles } from './latest-articles';
import { redirect } from 'next/navigation';
import { articlePageHref, articlePageNumber } from '@/lib/articles/pagination';
import { publicArticlePage } from '@/server/public-articles';

// Keep publication-date eligibility synchronized with the article carousel.
export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const result = await publicArticlePage(articlePageNumber((await searchParams).page));
  return {
    title: result.page === 1 ? 'სტატიები' : `სტატიები — გვერდი ${result.page}`,
    description: 'სტატიები მედიტაციის, სტრესის, ძილისა და შინაგანი სიმშვიდის შესახებ.',
    alternates: { canonical: articlePageHref(result.page) },
  };
}

export default async function BlogPage({ searchParams }: Props) {
  const query = await searchParams;
  const result = await publicArticlePage(articlePageNumber(query.page));
  if (query.page !== undefined && (query.page !== String(result.page) || result.page === 1)) {
    redirect(articlePageHref(result.page));
  }
  return (
    <>
      <ArticlesHeaderBackground />
      <section aria-labelledby="articles-heading" className={`${hero.hero} ${styles.hero}`}>
        <Image
          src="/images/peace-hero-yellow-blossoms.png"
          alt="მზით განათებული ყვითელი ყვავილები ლურჯი ცის ფონზე."
          fill
          preload
          quality={90}
          sizes="100vw"
          className={`${hero.photograph} ${styles.photograph}`}
        />
        <h1 id="articles-heading" className={hero.heading}>აღმოაჩინე მეტი ტრანსცენდენტული მედიტაციის შესახებ</h1>
      </section>
      <LatestArticles initial={result} />
    </>
  );
}
