'use client';

import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CarouselControls } from '@/components/landing/carousel-controls';
import { externalLinkProps } from '@/lib/links';
import styles from './research-carousel.module.css';

const RESEARCH = [
  {
    title: "ექიმებში პროფესიული გადაღლისა და დეპრესიის სიმპტომების შემცირება",
    summary: 'ექიმებში ტრანსცენდენტული მედიტაციის პრაქტიკამ შეამცირა პროფესიული გადაღლისა და დეპრესიის სიმპტომები, ხოლო საკონტროლო ჯგუფში მსგავსი გაუმჯობესება არ გამოვლენილა.',
    authors: 'Loiselle M, Brown C, Travis F, Gruener G, ...',
    source: 'Effects of Transcendental Meditation on Academic Physician Burnout and Depression: A Mixed Methods Randomized Controlled Trial',
    url: 'https://doi.org/10.1097/CEH.0000000000000472',
  },
  {
    title: "ფსიქოლოგიური ტრავმის სიმპტომების შემცირება პატიმარ ქალებში",
    summary: 'რანდომიზებულ კონტროლირებად კვლევაში ტრანსცენდენტული მედიტაციის პრაქტიკამ მნიშვნელოვნად შეამცირა ტრავმასთან დაკავშირებული სიმპტომები, მათ შორის აკვიატებული მოგონებები და მომატებული აგზნებადობა.',
    authors: 'Nidich S, Seng A, Compton B, O’Connor T, ...',
    source: 'Transcendental Meditation and Reduced Trauma Symptoms in Female Inmates: A Randomized Controlled Study',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5363900/',
  },
  {
    title: "შფოთვის შემცირება — 16 კვლევის მეტაანალიზი",
    summary: '16 კვლევის მეტაანალიზმა აჩვენა, რომ ტრანსცენდენტულმა მედიტაციამ სხვა მიდგომებთან შედარებით მნიშვნელოვნად შეამცირა ხასიათობრივი შფოთვა, განსაკუთრებით PTSD-ის მქონე ვეტერანებსა და პატიმრებში.',
    authors: 'Orme-Johnson DW, Barnes VA.',
    source: 'Effects of the Transcendental Meditation Technique on Trait Anxiety: A Meta-Analysis of Randomized Controlled Trials',
    url: 'https://pubmed.ncbi.nlm.nih.gov/24107199/',
  },
  {
    title: "შფოთვის შემცირება რელაქსაციის სხვა მეთოდებთან შედარებით",
    summary: '146 კვლევის მეტაანალიზმა აჩვენა, რომ ტრანსცენდენტული მედიტაცია ხასიათობრივი შფოთვის შემცირებაში ორჯერ მეტად ეფექტური აღმოჩნდა, ვიდრე სხვა მეთოდები.',
    authors: 'Eppley KR, Abrams AI, Shear J.',
    source: 'Differential effects of relaxation techniques on trait anxiety: a meta-analysis.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/2693491/',
  },
  {
    title: "კორტიზოლის დონის შემცირება მედიტაციის დროს",
    summary: 'ტრანსცენდენტული მედიტაციის ხანგრძლივი პრაქტიკის მქონე ადამიანებში მედიტაციის დროს კორტიზოლის დონე მნიშვნელოვნად შემცირდა, ხოლო საკონტროლო ჯგუფში დასვენებისას ცვლილება არ გამოვლენილა.',
    authors: 'Jevning R, Wilson AF, Davidson JM',
    source: 'Adrenocortical activity during meditation. Hormones and Behavior, 10(1), 54-60, 1978',
    url: 'https://pubmed.ncbi.nlm.nih.gov/350747/',
  },
  {
    title: "სამხედრო მოსამსახურეებში ფსიქოლოგიური სიმპტომებისა და მედიკამენტების გამოყენების შემცირება",
    summary: 'PTSD-ის ან შფოთვის მქონე აშშ-ის მოქმედ სამხედრო მოსამსახურეებში ტრანსცენდენტული მედიტაციის პრაქტიკამ შეამცირა მედიკამენტების გამოყენება და ფსიქოლოგიური სიმპტომების სიმძიმე.',
    authors: 'Barnes VA, Monto A, Williams JJ, Rigg JL',
    source: 'Impact of Transcendental Meditation on Psychotropic Medication Use Among Active Duty Military Service Members With Anxiety and PTSD',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26741477/',
  },
  {
    title: "უფროსკლასელებში სტრესისა და შფოთვის შემცირება",
    summary: 'სხვადასხვა რასობრივი და ეთნიკური უმცირესობის წარმომადგენელ უფროსკლასელებში ტრანსცენდენტული მედიტაციის პრაქტიკამ საკონტროლო ჯგუფებთან შედარებით შეამცირა ფსიქოლოგიური დისტრესი და შფოთვა.',
    authors: 'Elder C, Nidich S, Colbert R, Hagelin J, Gray...',
    source: 'Reduced Psychological Distress in Racial and Ethnic Minority Students Practicing the Transcendental Meditation Program',
    url: 'https://scispace.com/papers/reduced-psychological-distress-in-racial-and-ethnic-minority-3fz1fay435',
  },
  {
    title: "მასწავლებლებში სტრესის, დეპრესიისა და პროფესიული გადაღლის შემცირება",
    summary: 'ქცევითი სირთულეების მქონე მოსწავლეებთან მომუშავე სკოლის მასწავლებლებსა და პერსონალში ტრანსცენდენტული მედიტაციის პრაქტიკამ მნიშვნელოვნად შეამცირა აღქმული სტრესი, დეპრესიის სიმპტომები და პროფესიული გადაღლა.',
    authors: 'Elder C, Nidich S, Moriarty F, Nidich R.',
    source: 'Effect of Transcendental Meditation on employee stress, depression, and burnout.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3951026/',
  },
];

interface ResearchCard {
  title: string;
  summary: string;
  authors: string;
  source: string;
  url: string;
}

interface ResearchCarouselProps {
  research?: readonly ResearchCard[];
  idPrefix?: string;
}

export function ResearchCarousel({ research = RESEARCH, idPrefix = 'stress' }: ResearchCarouselProps = {}) {
  const headingId = `${idPrefix}-research-carousel-heading`;
  const cardsId = `${idPrefix}-research-cards`;
  const viewportRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const requestedIndex = useRef<number | null>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const [{ index, visible }, setPosition] = useState({ index: 0, visible: 1 });
  const total = research.length;
  const maximum = Math.max(0, total - visible);

  // Use the homepage's native scroll-snap measurements and reduced-motion behavior.
  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const count = Number(getComputedStyle(viewport).getPropertyValue('--visible-cards')) || 1;
    const step = (viewport.firstElementChild?.getBoundingClientRect().width ?? 0) + parseFloat(getComputedStyle(viewport).columnGap);
    const next = Math.max(0, Math.min(Math.max(0, total - count), step ? Math.round(viewport.scrollLeft / step) : 0));
    indexRef.current = next;
    setPosition(previous => previous.index === next && previous.visible === count ? previous : { index: next, visible: count });
  }, [total]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let width = -1;
    let active = true;
    const fitCitations = () => {
      // Start with the smallest citation, then spend only the remaining space on
      // English lines. Full publication text stays in the accessible description.
      const cards = Array.from(viewport.querySelectorAll<HTMLAnchorElement>(`.${styles.card}`));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      for (const card of cards) {
        card.style.setProperty('--source-lines', '1');
        card.style.setProperty('--citation-gap', '.25rem');
      }
      const layouts = cards.map(card => {
        const title = card.querySelector<HTMLElement>(`.${styles.title}`)!;
        const authors = card.querySelector<HTMLElement>(`.${styles.authors}`)!;
        const source = card.querySelector<HTMLElement>(`.${styles.source}`)!;
        const indicator = card.querySelector<HTMLElement>(`.${styles.indicator}`)!;
        const cardStyle = getComputedStyle(card);
        const sourceStyle = getComputedStyle(source);
        // Shared responsive heights are in rem. Use the intended height even if
        // the existing intrinsic-size accessibility fallback has enlarged a card.
        const height = parseFloat(cardStyle.getPropertyValue('--card-height')) * rem;
        const available = height - parseFloat(cardStyle.paddingTop) - parseFloat(cardStyle.paddingBottom)
          - title.getBoundingClientRect().height - authors.getBoundingClientRect().height - indicator.getBoundingClientRect().height;
        const lineHeight = parseFloat(sourceStyle.lineHeight);
        const preferredGap = rem * .5;
        const gap = Math.min(preferredGap, Math.max(0, available - lineHeight));
        const lines = Math.max(1, Math.min(Number(sourceStyle.getPropertyValue('--source-limit')), Math.floor((available - gap) / lineHeight)));
        return { card, gap, lines };
      });
      for (const { card, gap, lines } of layouts) {
        card.style.setProperty('--citation-gap', `${gap}px`);
        card.style.setProperty('--source-lines', String(lines));
      }
    };
    const observer = new ResizeObserver(() => {
      fitCitations();
      if (viewport.clientWidth !== width) {
        width = viewport.clientWidth;
        const count = Number(getComputedStyle(viewport).getPropertyValue('--visible-cards')) || 1;
        const step = (viewport.firstElementChild?.getBoundingClientRect().width ?? 0) + parseFloat(getComputedStyle(viewport).columnGap);
        viewport.scrollTo({ left: Math.min(indexRef.current, Math.max(0, total - count)) * step, behavior: 'instant' });
        requestedIndex.current = null;
      }
      measure();
    });
    const resetRequest = () => { requestedIndex.current = null; };
    observer.observe(viewport);
    void document.fonts.ready.then(() => { if (active) fitCitations(); });
    viewport.addEventListener('scrollend', resetRequest);
    return () => { active = false; observer.disconnect(); viewport.removeEventListener('scrollend', resetRequest); };
  }, [measure, total, research]);

  function select(next: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const target = Math.max(0, Math.min(maximum, next));
    const step = (viewport.firstElementChild?.getBoundingClientRect().width ?? 0) + parseFloat(getComputedStyle(viewport).columnGap);
    requestedIndex.current = target;
    viewport.scrollTo({ left: target * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  if (!total) return null;
  return (
    <section aria-labelledby={headingId} aria-roledescription="კარუსელი" className={styles.section}>
      <div className={styles.content}>
        <h2 id={headingId} className={styles.heading}>სამეცნიერო კვლევები</h2>
        <div className={styles.carousel}>
          <button type="button" aria-label="წინა კვლევა" aria-controls={cardsId} disabled={index === 0} onClick={() => select((requestedIndex.current ?? index) - 1)} className={`${styles.control} ${styles.sideControl}`}>
            <ArrowLeft aria-hidden="true" size={19} strokeWidth={1.5} />
          </button>
          <div
            ref={viewportRef}
            id={cardsId}
            className={styles.viewport}
            role="group"
            aria-label="კვლევების ბარათები"
            tabIndex={0}
            onScroll={measure}
            onWheel={() => { requestedIndex.current = null; }}
            onPointerDown={event => {
              gesture.current = { x: event.clientX, y: event.clientY };
              suppressClick.current = false;
              requestedIndex.current = null;
            }}
            onPointerMove={event => {
              const start = gesture.current;
              if (start && (Math.abs(event.clientX - start.x) > 10 || Math.abs(event.clientY - start.y) > 10)) suppressClick.current = true;
            }}
            onPointerUp={() => { gesture.current = null; }}
            onPointerCancel={() => { gesture.current = null; suppressClick.current = true; }}
            onClickCapture={event => {
              if (suppressClick.current && event.detail > 0) {
                event.preventDefault();
                event.stopPropagation();
                suppressClick.current = false;
              }
            }}
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              event.currentTarget.focus({ preventScroll: true });
              select(event.key === 'Home' ? 0 : event.key === 'End' ? maximum : (requestedIndex.current ?? index) + (event.key === 'ArrowLeft' ? -1 : 1));
            }}
          >
            {research.map((publication, cardIndex) => {
              const hidden = cardIndex < index || cardIndex >= index + visible;
              return <article key={publication.url} className={styles.slide} aria-label={`კვლევა ${cardIndex + 1} / ${total}`} aria-hidden={hidden} inert={hidden}>
                <a href={publication.url} {...externalLinkProps(publication.url)} className={styles.card} aria-labelledby={`${cardsId}-title-${cardIndex}`} aria-describedby={`${cardsId}-authors-${cardIndex} ${cardsId}-source-${cardIndex}`}>
                  <h3 id={`${cardsId}-title-${cardIndex}`} className={styles.title}>{publication.title}</h3>
                  <div className={styles.citation} lang="en">
                    <p id={`${cardsId}-authors-${cardIndex}`} className={styles.authors}>{publication.authors}</p>
                    <p id={`${cardsId}-source-${cardIndex}`} className={styles.source} lang="en">{publication.source}</p>
                  </div>
                  <span className={styles.indicator}>კვლევის ნახვა <ExternalLink aria-hidden="true" size={15} strokeWidth={1.5} /></span>
                </a>
              </article>;
            })}
          </div>
          <button type="button" aria-label="შემდეგი კვლევა" aria-controls={cardsId} disabled={index === maximum} onClick={() => select((requestedIndex.current ?? index) + 1)} className={`${styles.control} ${styles.sideControl}`}>
            <ArrowRight aria-hidden="true" size={19} strokeWidth={1.5} />
          </button>
        </div>
        <div className={styles.compactControls}>
          <CarouselControls active={index} labels={research.slice(0, maximum + 1).map(publication => publication.title)} select={select} controls={cardsId} label="კვლევების ნავიგაცია" />
        </div>
        <p className={styles.desktopStatus} role="status">კვლევები {index + 1}–{Math.min(index + visible, total)} / {total}</p>
      </div>
    </section>
  );
}
