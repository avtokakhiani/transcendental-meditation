import type { ArticleListingPage } from '@/lib/articles/pagination';
import { ArticleList } from './article-list';
import { PublicMediaImages } from '@/components/public-media-images';

export function LatestArticles({ initial, category }: { initial: ArticleListingPage; category?: string }) {
  return <PublicMediaImages><ArticleList key={category ?? initial.page} category={category} initial={initial} /></PublicMediaImages>;
}
