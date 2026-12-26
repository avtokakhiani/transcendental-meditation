'use client';

import { ArrowLeft, PanelLeftClose, PanelLeftOpen, Type, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { TocEntry } from '@/server/services/books';
import { saveLastPage } from './reading-progress';
import { useBookContentProtection } from './use-book-content-protection';
import {progressiveChapters} from './progressive-chapters';
import {
  DEFAULT_PREFS,
  MAX_SIZE,
  MAX_WIDTH,
  MIN_SIZE,
  MIN_WIDTH,
  PREFS_BOOT_SCRIPT,
  READER_THEMES,
  type ReaderPrefs,
  type ReaderTheme,
  loadPrefs,
  savePrefs,
} from './reader-prefs';

const THEME_LABELS: Record<ReaderTheme, string> = { light: 'ღია', sepia: 'სეპია', dark: 'მუქი' };
const THEME_SWATCH: Record<ReaderTheme, string> = {
  light: 'bg-[#fcfaf3] text-[#3b2742]',
  sepia: 'bg-[#f4ead7] text-[#4b3a2a]',
  dark: 'bg-[#241c28] text-[#e6dde8]',
};

/** Keep the reading line near the header even when several short chapters fit onscreen. */
const CURRENT_PAGE_LINE = 0.35;

interface ReaderShellProps {
  slug: string;
  bookTitle: string;
  initialPage: number;
  pageCount: number;
  pageNumbers: number[];
  toc: TocEntry[];
  previewBasePath?: string;
  progressive?:boolean;
  /** Server-rendered page sheets, each a section with data-reader-page and id="page-N". */
  children: React.ReactNode;
}

function pageElement(number: number): HTMLElement | null {
  return document.getElementById(`page-${number}`);
}

function TocList({
  toc,
  currentPage,
  onSelect,
  pageNumbers,
  basePath,
}: {
  toc: TocEntry[];
  currentPage: number;
  onSelect: (page: number) => void;
  pageNumbers: number[];
  basePath:string;
}) {
  if (toc.length === 0) {
    return <p className="px-4 py-3 text-sm text-[var(--reader-muted)]">სარჩევი ცარიელია.</p>;
  }

  return (
    <ol className="space-y-0.5">
      {toc.map((entry, index) => {
        const next = toc[index + 1];
        const nextStart = next ? pageNumbers.indexOf(next.number) : Infinity;
        const current = pageNumbers.indexOf(currentPage) >= pageNumbers.indexOf(entry.number) && pageNumbers.indexOf(currentPage) < nextStart;
        return (
          <li key={entry.number}>
            <a
              href={`${basePath}/${entry.number}`}
              onClick={event => {if(!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.shiftKey){event.preventDefault();onSelect(entry.number);}}}
              aria-current={current ? 'location' : undefined}
              className={`flex w-full items-baseline justify-between gap-4 rounded-xl px-4 py-2.5 text-left text-[14px] leading-snug transition hover:bg-[var(--reader-line)] ${
                current ? 'bg-[var(--reader-line)] font-medium' : ''
              }`}
            >
              <span>{entry.title}</span>
              {entry.label !== null && <span className="shrink-0 text-xs text-[var(--reader-muted)] tabular-nums">{entry.label}</span>}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function ReaderShell({ slug, bookTitle, initialPage, pageCount, pageNumbers, toc, children, previewBasePath, progressive }: ReaderShellProps) {
  const [prefs, setPrefs] = useState<ReaderPrefs>(DEFAULT_PREFS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [progress, setProgress] = useState(0);
  const prefsLoaded = useRef(false);
  const userScrolled = useRef(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const settingsPanel = useRef<HTMLDivElement>(null);
  const bookContent = useRef<HTMLDivElement>(null);
  useBookContentProtection(bookContent);
  useEffect(()=>{if(progressive&&bookContent.current)return progressiveChapters(bookContent.current,slug,pageNumbers,()=>window.dispatchEvent(new Event('resize')));},[progressive,slug,pageNumbers]);

  const nextPage = pageNumbers[pageNumbers.indexOf(currentPage) + 1];
  const chapterTitle = toc.filter((entry) => pageNumbers.indexOf(entry.number) <= pageNumbers.indexOf(currentPage)).at(-1)?.title ?? null;
  const bookHref = previewBasePath ?? `/books/${slug}`;

  useEffect(() => {
    setPrefs(loadPrefs());
    prefsLoaded.current = true;
  }, []);

  useEffect(() => {
    if (prefsLoaded.current) savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    if (!settingsOpen) return;

    const closeSettings = () => {
      // Return focus before unmounting a focused control. An outside pointer's
      // default action can still move focus to whichever control was clicked.
      if (settingsPanel.current?.contains(document.activeElement)) {
        settingsButton.current?.focus({ preventScroll: true });
      }
      setSettingsOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (settingsPanel.current?.contains(event.target) || settingsButton.current?.contains(event.target)) return;
      closeSettings();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSettings();
      }
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [settingsOpen]);

  // Open at the page in the URL. Re-applied once web fonts load, since they change page heights,
  // unless the reader has already started scrolling.
  useEffect(() => {
    if (initialPage === pageNumbers[0]) return;
    let active = true;
    const jump = () => {
      if (active && !userScrolled.current) pageElement(initialPage)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    jump();
    const markScrolled = () => (userScrolled.current = true);
    const events = ['wheel', 'touchmove', 'keydown', 'mousedown'] as const;
    events.forEach((name) => window.addEventListener(name, markScrolled, { passive: true, once: true }));
    void document.fonts.ready.then(jump);
    return () => {
      active = false;
      events.forEach((name) => window.removeEventListener(name, markScrolled));
    };
  }, [initialPage, pageNumbers]);

  // Track which page is on screen and how far through the book the reader is.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.max(120, Math.min(160, window.innerHeight * CURRENT_PAGE_LINE));
      const loadedPages = bookContent.current?.querySelectorAll<HTMLElement>('[data-reader-page]:not([data-reader-placeholder])') ?? [];
      let visible = Number(loadedPages[0]?.dataset.readerPage ?? initialPage);
      for (const element of loadedPages) {
        if (element.getBoundingClientRect().top <= line) visible = Number(element.dataset.readerPage);
        else break;
      }
      setCurrentPage(visible);
      const box=pageElement(visible)?.getBoundingClientRect();
      const fraction=box?Math.max(0,Math.min(1,(line-box.top)/Math.max(1,box.height))):0;
      setProgress(Math.min(100,100*(Math.max(0,pageNumbers.indexOf(visible))+fraction)/Math.max(1,pageNumbers.length)));
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pageNumbers, initialPage]);

  // Keep the URL and the remembered position on the page being read, without adding history entries.
  useEffect(() => {
    if (previewBasePath) return;
    saveLastPage(slug, currentPage);
    const url = `/books/${slug}/${currentPage}`;
    if (window.location.pathname !== url) {window.history.replaceState(window.history.state, '', url);window.dispatchEvent(new Event('learntm:chapter-view'));}
  }, [slug, currentPage, previewBasePath]);

  function goTo(page: number) {
    userScrolled.current = true;
    setDrawerOpen(false);
    if (progressive) {
      bookContent.current?.dispatchEvent(new CustomEvent('learntm:load-chapter', { detail: page }));
    } else {
      const element = pageElement(page);
      if (element) element.scrollIntoView({ block: 'start', behavior: 'smooth' });
      else window.location.assign(`${bookHref}/${page}`);
    }
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        return;
      }
      const target = event.target as HTMLElement;
      if (event.altKey || event.ctrlKey || event.metaKey || target.closest('input, textarea, select')) return;
      const index = pageNumbers.indexOf(currentPage);
      const next = pageNumbers[index + (event.key === 'ArrowRight' ? 1 : -1)];
      if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && next !== undefined) goTo(next);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [currentPage, pageNumbers]);

  function toggleToc() {
    if (window.matchMedia('(min-width: 1024px)').matches) setPrefs({ ...prefs, tocOpen: !prefs.tocOpen });
    else setDrawerOpen(true);
  }

  const iconButton =
    'grid size-10 shrink-0 place-items-center rounded-full text-[var(--reader-fg)] transition hover:bg-[var(--reader-line)]';

  return (
    <div
      data-reader-theme={prefs.theme}
      data-reader-size={prefs.size}
      data-reader-width={prefs.width}
      data-reader-toc={prefs.tocOpen ? 'open' : 'closed'}
      suppressHydrationWarning
      className="min-h-dvh bg-[var(--reader-desk)] text-[var(--reader-fg)] transition-colors duration-300"
    >
      <script dangerouslySetInnerHTML={{ __html: PREFS_BOOT_SCRIPT }} />

      <header className="sticky top-0 z-20 border-b border-[var(--reader-line)] bg-[var(--reader-bg)]/95 backdrop-blur">
        <div className="flex h-16 items-center gap-1 px-2 sm:gap-2 sm:px-4">
          <button
            type="button"
            onClick={toggleToc}
            aria-label={prefs.tocOpen ? 'სარჩევის დამალვა' : 'სარჩევის ჩვენება'}
            title="სარჩევი"
            className={iconButton}
          >
            <PanelLeftClose aria-hidden="true" className="hidden size-5 lg:[[data-reader-toc=open]_&]:block" strokeWidth={1.5} />
            <PanelLeftOpen aria-hidden="true" className="size-5 lg:[[data-reader-toc=open]_&]:hidden" strokeWidth={1.5} />
          </button>
          <Link href={bookHref as never} aria-label="წიგნის გვერდზე დაბრუნება" title="წიგნის გვერდი" className={iconButton}>
            <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </Link>
          <div className="min-w-0 flex-1 px-2 text-center">
            <p className="truncate text-sm">{bookTitle}</p>
            {chapterTitle !== null ? <p className="truncate text-xs text-[var(--reader-muted)]">{chapterTitle}</p> : null}
          </div>
          <span className="hidden shrink-0 px-2 text-sm text-[var(--reader-muted)] tabular-nums sm:inline" aria-live="polite">
            {pageNumbers.indexOf(currentPage) + 1} / {pageCount}
          </span>
          <button
            type="button"
            aria-label="კითხვის პარამეტრები"
            aria-expanded={settingsOpen}
            aria-controls="reader-settings"
            ref={settingsButton}
            onClick={() => setSettingsOpen((open) => !open)}
            className={iconButton}
          >
            <Type aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="h-0.5 bg-[var(--reader-line)]">
          <div className="h-full bg-saffron-500" style={{ width: `${progress}%` }} />
        </div>

        {settingsOpen ? (
          <div id="reader-settings" ref={settingsPanel} className="absolute right-3 top-full mt-2 w-72 rounded-2xl border border-[var(--reader-line)] bg-[var(--reader-bg)] p-5 shadow-2xl sm:right-4">
            <p className="text-xs text-[var(--reader-muted)]">შრიფტის ზომა</p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={prefs.size <= MIN_SIZE}
                onClick={() => setPrefs({ ...prefs, size: prefs.size - 1 })}
                aria-label="შრიფტის შემცირება"
                className="grid h-10 flex-1 place-items-center rounded-full border border-[var(--reader-line)] text-sm disabled:opacity-40"
              >
                ა−
              </button>
              <span className="w-8 text-center text-sm tabular-nums">{prefs.size + 1}</span>
              <button
                type="button"
                disabled={prefs.size >= MAX_SIZE}
                onClick={() => setPrefs({ ...prefs, size: prefs.size + 1 })}
                aria-label="შრიფტის გაზრდა"
                className="grid h-10 flex-1 place-items-center rounded-full border border-[var(--reader-line)] text-lg disabled:opacity-40"
              >
                ა+
              </button>
            </div>
            {/* Phones always use the full screen width, so the control only shows where it has an effect. */}
            <div className="hidden sm:block">
              <p className="mt-5 text-xs text-[var(--reader-muted)]">გვერდის სიგანე</p>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  disabled={prefs.width <= MIN_WIDTH}
                  onClick={() => setPrefs((current) => ({ ...current, width: Math.max(MIN_WIDTH, current.width - 1) }))}
                  aria-label="გვერდის სიგანის შემცირება"
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--reader-line)] text-lg disabled:opacity-40"
                >
                  −
                </button>
                <input
                  type="range"
                  min={MIN_WIDTH}
                  max={MAX_WIDTH}
                  step={1}
                  value={prefs.width}
                  onChange={(event) => setPrefs({ ...prefs, width: Number(event.target.value) })}
                  aria-label="გვერდის სიგანე"
                  aria-valuetext={prefs.width === MAX_WIDTH ? 'სრული სიგანე' : `${prefs.width + 1} / ${MAX_WIDTH + 1}`}
                  className="h-1.5 min-w-0 w-0 flex-1 cursor-pointer accent-saffron-500"
                />
                <button
                  type="button"
                  disabled={prefs.width >= MAX_WIDTH}
                  onClick={() => setPrefs((current) => ({ ...current, width: Math.min(MAX_WIDTH, current.width + 1) }))}
                  aria-label="გვერდის სიგანის გაზრდა"
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--reader-line)] text-lg disabled:opacity-40"
                >
                  +
                </button>
                <span className="w-12 text-center text-sm tabular-nums">{prefs.width === MAX_WIDTH ? 'სრული' : prefs.width + 1}</span>
              </div>
            </div>
            <p className="mt-5 text-xs text-[var(--reader-muted)]">ფონი</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {READER_THEMES.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={prefs.theme === theme}
                  onClick={() => setPrefs({ ...prefs, theme })}
                  className={`rounded-xl border px-2 py-3 text-sm ${THEME_SWATCH[theme]} ${
                    prefs.theme === theme ? 'border-saffron-500 ring-2 ring-saffron-500/40' : 'border-black/10'
                  }`}
                >
                  {THEME_LABELS[theme]}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      <div className="flex">
        <aside
          aria-label="სარჩევი"
          className="reader-toc sticky top-[66px] hidden h-[calc(100dvh-66px)] w-72 shrink-0 overflow-y-auto border-r border-[var(--reader-line)] bg-[var(--reader-bg)] px-3 py-6 lg:block"
        >
          <p className="px-4 pb-3 text-[11px] uppercase tracking-[0.22em] text-[var(--reader-muted)]">სარჩევი</p>
          <TocList toc={toc} currentPage={currentPage} onSelect={goTo} pageNumbers={pageNumbers} basePath={bookHref}/>
        </aside>

        <main className="min-w-0 flex-1 px-3 py-6 sm:px-6 sm:py-10">
          <div ref={bookContent} className="reader-column space-y-6 sm:space-y-8">{children}</div>
          {nextPage !== undefined && (
            <div className="reader-column mt-12 pb-16 text-center">
              <nav aria-label="თავების ნავიგაცია" className="mb-8 flex justify-center gap-6 text-sm">
                <a href={`${bookHref}/${nextPage}`} onClick={event => {
                  if (!event.ctrlKey && !event.metaKey) {
                    event.preventDefault();
                    goTo(nextPage);
                  }
                }}>შემდეგი თავი</a>
              </nav>
              <p className="font-serif text-lg text-[var(--reader-muted)]">კითხვის გაგრძელება</p>
            </div>
          )}
        </main>
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="სარჩევი">
          <button type="button" aria-label="დახურვა" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-black/30" />
          <aside className="absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col bg-[var(--reader-bg)] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[var(--reader-line)] px-5">
              <p className="text-sm">სარჩევი</p>
              <button type="button" aria-label="დახურვა" onClick={() => setDrawerOpen(false)} className={iconButton}>
                <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <TocList toc={toc} currentPage={currentPage} onSelect={goTo} pageNumbers={pageNumbers} basePath={bookHref}/>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
