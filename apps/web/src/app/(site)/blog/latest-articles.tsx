import type { ArticleListingPage } from '@/lib/articles/pagination';
import { ArticleList } from './article-list';

export function LatestArticles({ initial, category }: { initial: ArticleListingPage; category?: string }) {
  return <ArticleList key={category ?? initial.page} category={category} initial={initial} />;
}
