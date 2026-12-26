'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { articlePageHref, articlePageLinks, type ArticleListingPage } from '@/lib/articles/pagination';
import { ArticleImage } from './article-image';
import styles from './latest-articles.module.css';

async function fetchPage(page: number, signal: AbortSignal): Promise<ArticleListingPage> {
  const response = await fetch(`/api/articles?page=${page}`, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Article request failed');
  const result: ArticleListingPage = await response.json();
  if (result.page !== page || !Array.isArray(result.items)) throw new Error('Article page changed');
  return result;
}

function appendPage(current: ArticleListingPage, next: ArticleListingPage): ArticleListingPage {
  const seen = new Set(current.items.map(article => article.slug));
  return { ...next, items: [...current.items, ...next.items.filter(article => !seen.has(article.slug))] };
}

export function ArticleList({ initial, category }: { initial: ArticleListingPage; category?: string }) {
  const [feed, setFeed] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const feedRef = useRef(initial);
  const operation = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const storageKey = category ? `blog-reading-position:category:${category}` : `blog-reading-position:${initial.page}`;
  const commit = useCallback((next: ArticleListingPage) => { feedRef.current = next; setFeed(next); }, []);

  useEffect(() => () => { operation.current?.abort(); }, []);

  useEffect(() => {
    if (location.hash || !matchMedia('(max-width: 639px)').matches) return;
    // Remember only batch count and position. Re-fetch published cards on return
    // rather than restoring withdrawn publications from browser storage.
    let saved: { entry: string; page: number; y: number; signature: string; at: number };
    try {
      saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
      if (!saved?.entry || saved.entry !== history.state?.blogEntry) return;
      if (!saved || !Number.isSafeInteger(saved.page) || saved.page < initial.page || !Number.isFinite(saved.y)
        || Date.now() - saved.at > 30 * 60_000 || saved.signature !== initial.items.map(article => article.slug).join(',')) return;
    } catch { return; }
    const controller = new AbortController();
    operation.current = controller;
    async function restore() {
      setLoading(true);
      try {
        let current = feedRef.current;
        for (let page = current.page + 1; page <= Math.min(saved.page, initial.pages); page++) {
          current = appendPage(current, await fetchPage(page, controller.signal));
          if (controller.signal.aborted) return;
          commit(current);
        }
        if (!controller.signal.aborted) {
          sessionStorage.removeItem(storageKey);
          requestAnimationFrame(() => { if (!controller.signal.aborted) scrollTo({ top: saved.y, behavior: 'instant' }); });
        }
      } catch { if (!controller.signal.aborted) setError(true); }
      finally { if (operation.current === controller) { operation.current = null; setLoading(false); } }
    }
    void restore();
    return () => { controller.abort(); if (operation.current === controller) operation.current = null; };
  }, [initial, storageKey, commit]);

  function rememberPosition() {
    if (!matchMedia('(max-width: 639px)').matches) return;
    try {
      const entry = crypto.randomUUID();
      history.replaceState({ ...history.state, blogEntry: entry }, '');
      sessionStorage.setItem(storageKey, JSON.stringify({ entry, page: feedRef.current.page, y: scrollY,
        signature: initial.items.map(article => article.slug).join(','), at: Date.now() }));
    } catch { /* Storage is optional; normal navigation still works. */ }
  }

  async function loadMore() {
    if (operation.current || feedRef.current.page >= feedRef.current.pages) return;
    const controller = new AbortController();
    operation.current = controller;
    setLoading(true);
    setError(false);
    try {
      const current = feedRef.current;
      const next = appendPage(current, await fetchPage(current.page + 1, controller.signal));
      if (controller.signal.aborted) return;
      commit(next);
      setAnnouncement(`დაემატა ${next.items.length - current.items.length} სტატია.`);
      if (next.page === next.pages) {
        requestAnimationFrame(() => {
          const links = listRef.current?.querySelectorAll<HTMLAnchorElement>('a');
          links?.[current.items.length]?.focus({ preventScroll: true });
        });
      }
    } catch { if (!controller.signal.aborted) setError(true); }
    finally { if (operation.current === controller) { operation.current = null; setLoading(false); } }
  }

  return (
    <section className={styles.section} aria-label="სტატიები">
      <div className={styles.container}>
        <ul ref={listRef} id="blog-article-list" className={styles.list} aria-busy={loading}>
          {feed.items.map((article, index) => (
            <li key={article.slug} className={`${styles.item} ${index >= initial.items.length ? styles.appended : ''}`}>
              <article>
                <Link href={`/blog/${article.slug}`} className={styles.row} aria-labelledby={`article-title-${article.slug}`} onClick={rememberPosition}>
                  <div className={styles.thumbnail}><ArticleImage image={article.image} /></div>
                  <div className={styles.copy}>
                    <h3 id={`article-title-${article.slug}`} className={styles.title}>{article.title}</h3>
                    <p className={styles.description}>{article.description}</p>
                    <p className={styles.author}>{article.author}</p>
                    <p className={styles.meta}>{article.readingMinutes} წუთი{article.category?` · ${article.category}`:''}</p>
                  </div>
                </Link>
              </article>
            </li>
          ))}
        </ul>
        {initial.pages > 1 && <nav className={styles.pagination} aria-label="სტატიების გვერდები">
          {initial.page > 1 ? <Link href={articlePageHref(initial.page - 1)} aria-label="წინა გვერდი"><ArrowLeft size={18} aria-hidden="true" /></Link>
            : <span aria-disabled="true" aria-label="წინა გვერდი"><ArrowLeft size={18} aria-hidden="true" /></span>}
          {articlePageLinks(initial.page, initial.pages).map((page, index) => page === 'ellipsis'
            ? <span key={`ellipsis-${index}`} className={styles.ellipsis} aria-hidden="true">…</span>
            : <Link key={page} href={articlePageHref(page)} aria-label={`გვერდი ${page}`} aria-current={page === initial.page ? 'page' : undefined}>{page}</Link>)}
          {initial.page < initial.pages ? <Link href={articlePageHref(initial.page + 1)} aria-label="შემდეგი გვერდი"><ArrowRight size={18} aria-hidden="true" /></Link>
            : <span aria-disabled="true" aria-label="შემდეგი გვერდი"><ArrowRight size={18} aria-hidden="true" /></span>}
        </nav>}
        <div className={styles.mobileControls}>
          {feed.page < feed.pages && <button type="button" className={styles.loadMore} onClick={loadMore} disabled={loading} aria-controls="blog-article-list">
            {loading ? 'იტვირთება…' : 'მეტი სტატიის ჩვენება'}
          </button>}
          <p className={styles.status} role="status">{loading ? 'სტატიები იტვირთება…' : announcement}</p>
          {error && <p className={styles.error} role="alert">სტატიების ჩატვირთვა ვერ მოხერხდა. გთხოვთ, სცადოთ ხელახლა.</p>}
        </div>
      </div>
    </section>
  );
}
