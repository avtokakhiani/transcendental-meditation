'use client';

import { ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { externalLinkProps } from '@/lib/links';
import headingStyles from './section-heading.module.css';
import { CarouselControls } from './carousel-controls';
import styles from './media-coverage.module.css';

const PUBLICATIONS = [
  {
    name: 'Forbes',
    logo: '/images/media/forbes.svg',
    logoWidth: 140,
    logoHeight: 38,
    description:
      'ტრანსცენდენტული მედიტაციის მზარდი პოპულარობა, მისი გავრცელება და დევიდ ლინჩის ფონდის საქმიანობა.',
    href: 'https://www.forbes.com/sites/alicegwalton/2015/04/27/transcendental-meditation-makes-a-comeback-with-the-aim-of-giving-back/',
  },
  {
    name: 'Axios',
    logo: '/images/media/axios.svg',
    logoWidth: 130,
    logoHeight: 33,
    description:
      'ტრანსცენდენტული მედიტაციის შესწავლის გამოცდილება და სტრესთან დაკავშირებული სამეცნიერო კვლევები.',
    href: 'https://www.axios.com/2022/04/21/transcendental-meditation-mental-health-wellness',
  },
  {
    name: 'Cleveland Clinic',
    logo: '/images/media/cleveland-clinic.svg',
    logoWidth: 190,
    logoHeight: 30,
    description:
      'ტრანსცენდენტული მედიტაციის ტექნიკის, მისი შესწავლის პროცესისა და ჯანმრთელობისთვის სარგებლის სამედიცინო მიმოხილვა.',
    href: 'https://my.clevelandclinic.org/health/treatments/22292-transcendental-meditation',
  },
] as const;

export function MediaCoverage() {
  const viewport = useRef<HTMLUListElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const viewportId = useId();
  const [active, setActive] = useState(0);
  const measure = useCallback(() => {
    const element = viewport.current;
    if (!element) return;
    const step = (element.firstElementChild?.getBoundingClientRect().width ?? 0) + parseFloat(getComputedStyle(element).columnGap);
    setActive(step ? Math.max(0, Math.min(PUBLICATIONS.length - 1, Math.round(element.scrollLeft / step))) : 0);
  }, []);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [measure]);
  function select(index: number) {
    const element = viewport.current;
    if (!element) return;
    const step = (element.firstElementChild?.getBoundingClientRect().width ?? 0) + parseFloat(getComputedStyle(element).columnGap);
    element.scrollTo({ left: index * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return (
    <section
      aria-labelledby="media-coverage-heading"
      className="bg-cream-100 pt-6 pb-8 sm:pt-7 sm:pb-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <h2
          id="media-coverage-heading"
          className={headingStyles.heading}
        >
          ტრანსცენდენტული მედიტაცია მედიაში
        </h2>
        <div aria-hidden="true" className="mx-auto mt-3 h-0.5 w-12 bg-saffron-500" />

        <ul ref={viewport} id={viewportId} className={`${styles.cards} mt-5 gap-4 lg:gap-6`} onScroll={measure} tabIndex={0} aria-label="მედიის ბარათები"
          onPointerDown={event => { gesture.current = { x: event.clientX, y: event.clientY }; suppressClick.current = false; }}
          onPointerMove={event => { const start = gesture.current; if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) suppressClick.current = true; }}
          onPointerUp={() => { gesture.current = null; }}
          onPointerCancel={() => { gesture.current = null; suppressClick.current = true; }}
          onClickCapture={event => { if (suppressClick.current && event.detail > 0) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}
          onKeyDown={event => {
          if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          select(event.key === 'Home' ? 0 : event.key === 'End' ? PUBLICATIONS.length - 1 : Math.max(0, Math.min(PUBLICATIONS.length - 1, active + (event.key === 'ArrowRight' ? 1 : -1))));
        }}>
          {PUBLICATIONS.map(({ name, logo, logoWidth, logoHeight, description, href }, index) => (
            <li key={name} className="min-w-0">
              <a
                href={href}
                {...externalLinkProps(href)}
                aria-labelledby={`media-publication-${index} media-link-${index}`}
                className="group relative flex h-full flex-col rounded-xl border border-cream-300 bg-cream-50 p-5 text-plum-800 transition-colors hover:border-plum-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum-700"
              >
                <h3
                  id={`media-publication-${index}`}
                  lang="en"
                  className="flex min-h-10 items-center justify-center"
                >
                  <Image
                    src={logo}
                    alt={name}
                    width={logoWidth}
                    height={logoHeight}
                    unoptimized
                    className="h-auto max-w-full"
                  />
                </h3>
                <p className="mt-4 text-[15px] leading-6 font-normal">{description}</p>
                <span
                  id={`media-link-${index}`}
                  className="mt-auto flex items-center gap-2 pt-4 text-sm text-plum-700 underline decoration-plum-300 underline-offset-4 group-hover:decoration-plum-700"
                >
                  <span>
                    სტატიის წაკითხვა
                  </span>
                  <ExternalLink aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
                  <span className="sr-only">(იხსნება ახალ ჩანართში)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className={styles.navigation}><CarouselControls active={active} labels={PUBLICATIONS.map(item => item.name)} select={select} controls={viewportId} label="მედიის ბარათების ნავიგაცია" /></div>
      </div>
    </section>
  );
}
