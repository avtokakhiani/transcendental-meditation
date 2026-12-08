import type { ArticleListingPage } from '@/lib/articles/pagination';
import { ArticleList } from './article-list';

export function LatestArticles({ initial }: { initial: ArticleListingPage }) {
  return <ArticleList key={initial.page} initial={initial} />;
}
