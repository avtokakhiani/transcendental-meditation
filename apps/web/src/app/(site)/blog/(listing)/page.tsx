import {contentMetadata} from '@/server/content-metadata';
import type { Metadata } from 'next';
import { LatestArticles } from '../latest-articles';
import { redirect } from 'next/navigation';
import { articlePageHref, articlePageNumber } from '@/lib/articles/pagination';
import { publicArticlePage } from '@/server/public-articles';
import {ContentJsonLd} from '@/components/seo/content-jsonld';

// Keep publication-date eligibility synchronized with the article carousel.
export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const result = await publicArticlePage(articlePageNumber((await searchParams).page));
  return contentMetadata({path:articlePageHref(result.page),kind:'CollectionPage',
    title:result.page===1?'სტატიები':`სტატიები — გვერდი ${result.page}`,
    description:'სტატიები მედიტაციის, სტრესის, ძილისა და შინაგანი სიმშვიდის შესახებ.'});
}

export default async function BlogPage({ searchParams }: Props) {
  const query = await searchParams;
  const result = await publicArticlePage(articlePageNumber(query.page));
  if (query.page !== undefined && (query.page !== String(result.page) || result.page === 1)) {
    redirect(articlePageHref(result.page));
  }
  return (
    <>
      <ContentJsonLd content={{path:articlePageHref(result.page),kind:'CollectionPage',title:result.page===1?'სტატიები':`სტატიები — გვერდი ${result.page}`,description:'სტატიები მედიტაციის, სტრესის, ძილისა და შინაგანი სიმშვიდის შესახებ.'}}/>
      <LatestArticles initial={result} />
    </>
  );
}
