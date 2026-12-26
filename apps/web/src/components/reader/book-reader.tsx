import { RichContent } from '@/components/rich-content';
import { ReaderShell } from './reader-shell';
import styles from './book-content.module.css';
import type { ReaderBook } from '@/server/services/books';

/** The same continuous sheets and controls serve public content and authenticated previews. */
export function BookReader({data, initialPage, previewBasePath}: {data: ReaderBook; initialPage: number; previewBasePath?: string}) {
  return <ReaderShell key={`${data.book.slug}/${initialPage}`} slug={data.book.slug} bookTitle={data.book.title} initialPage={initialPage} pageCount={data.book.pageNumbers.length} pageNumbers={data.book.pageNumbers} toc={data.toc} previewBasePath={previewBasePath} progressive={!previewBasePath&&data.pages.length===1}>
    {data.pages.map((page)=><section key={page.number} id={`page-${page.number}`} data-reader-page={page.number} data-book-content aria-label={`გვერდი ${data.book.pageNumbers.indexOf(page.number)+1}`}
      className={`${styles.chapter} scroll-mt-24 rounded-sm bg-[var(--reader-bg)] px-6 pb-8 pt-12 font-serif shadow-[0_1px_2px_rgba(0,0,0,0.06),0_14px_32px_-16px_rgba(0,0,0,0.25)] sm:px-14 sm:pt-16`}>
      {page.title!==null||data.pages.length===1?(data.pages.length===1?<h1 className="mb-10 text-center font-sans text-3xl leading-snug font-light sm:text-[2.2rem]">{page.title??`თავი ${data.book.pageNumbers.indexOf(page.number)+1}`}</h1>:<h2 className="mb-10 text-center font-sans text-3xl leading-snug font-light sm:text-[2.2rem]">{page.title}</h2>):null}
      <RichContent content={page.content} format={page.contentFormat} className="reader-text"/>
      <p className="mt-12 text-center font-sans text-xs text-[var(--reader-muted)] tabular-nums">{data.book.pageNumbers.indexOf(page.number)+1}</p>
      {data.book.fullyPublished && page.number === data.book.pageNumbers.at(-1) && (
        <p className="mt-12 text-center font-serif text-lg text-[var(--reader-muted)]">დასასრული ✦</p>
      )}
    </section>)}
  </ReaderShell>;
}
