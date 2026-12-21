import {withStaticContent} from '@/components/seo/static-page';
import {contentMetadata} from '@/server/content-metadata';
import {staticDescriptor} from '@/lib/seo/static-content';
import type {Metadata} from 'next';
export const metadata:Metadata=contentMetadata(staticDescriptor('/')!);
import { BenefitTabs } from '@/components/landing/benefit-tabs';
import { BooksShelf } from '@/components/landing/books-shelf';
import { ClosingCta } from '@/components/landing/closing-cta';
import { Hero } from '@/components/landing/hero';
import { LatestPosts } from '@/components/landing/latest-posts';
import { MediaCoverage } from '@/components/landing/media-coverage';
import {publicArticleCatalog} from '@/server/public-articles';
import { prisma } from '@/server/db';
import { getFeaturedBook } from '@/server/services/books';
import { MediaScope } from '@/components/media-scope';

// Content changes from the admin panel must show without a redeploy.
export const dynamic = 'force-dynamic';

async function HomePage() {
  const posts = (await publicArticleCatalog()).slice(0,3).map(article=>article.card);
  const featuredBook = await getFeaturedBook(prisma);

  return (
    <MediaScope sources={[featuredBook?.coverImageUrl, ...posts.map(post => post.coverImageUrl)]}>
      <Hero />
      <MediaCoverage />
      <BenefitTabs />
      <LatestPosts posts={posts} />
      <BooksShelf featuredBook={featuredBook} />
      <ClosingCta />
    </MediaScope>
  );
}

export default withStaticContent("/",HomePage);
