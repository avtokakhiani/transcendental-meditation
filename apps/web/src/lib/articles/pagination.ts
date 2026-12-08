import type { Article } from './presentation';

export const ARTICLES_PER_PAGE = 10;

export interface ArticleListingPage {
  items: Article[];
  page: number;
  pages: number;
  total: number;
}

export function articlePageNumber(value: string | string[] | undefined): number {
  const text = Array.isArray(value) ? value[0] : value;
  const page = text && /^\d+$/.test(text) ? Number(text) : 1;
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function articlePageHref(page: number): '/blog' | `/blog?page=${number}` {
  return page === 1 ? '/blog' : `/blog?page=${page}`;
}

export function articlePageLinks(current: number, pages: number): (number | 'ellipsis')[] {
  const numbers = new Set([1, pages, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach(page => numbers.add(page));
  if (current >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach(page => numbers.add(page));
  const sorted = [...numbers].filter(page => page >= 1 && page <= pages).sort((a, b) => a - b);
  return sorted.flatMap((page, index) => index && page - sorted[index - 1]! > 1 ? ['ellipsis' as const, page] : [page]);
}
