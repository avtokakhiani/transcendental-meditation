'use client';

import { useId, useRef, useState } from 'react';
import type { Route } from 'next';
import { PreparedStaticImage as Image } from '@/components/site/hero-image';
import Link from 'next/link';
import { Artwork, type ArtworkVariant } from '@/components/site/artwork';
import { CarouselControls } from './carousel-controls';
import styles from './benefit-tabs.module.css';

const TABS: ReadonlyArray<{ label: string; text: string; cta: string; art: ArtworkVariant; href?: Route; image?: string; imageAlt?: string; imageWidth?: number; imageHeight?: number }> = [
  {
    label: 'ნაკლები სტრესი',
    text: 'TM-ის რეგულარული პრაქტიკა ხელს უწყობს სტრესის შემცირებასა და შინაგანი სიმშვიდის შენარჩუნებას ყოველდღიურ ცხოვრებაში.',
    cta: 'გაიგე მეტი',
    art: 'mountains',
    href: '/blog/meditatsia-stresis-shesamtsireblad' as Route,
    image: '/images/peace-hero-sunlit-man.jpeg',
    imageAlt: 'მზის თბილი შუქით განათებული კაცი ბუნების ფონზე',
    imageWidth: 1733,
    imageHeight: 1155,
  },
  {
    label: 'გულის ჯანმრთელობა',
    text: 'TM-ის რეგულარული პრაქტიკა ხელს უწყობს არტერიული წნევის შემცირებასა და გულ-სისხლძარღვთა ჯანმრთელობის გაუმჯობესებას.',
    cta: 'გაიგე მეტი',
    art: 'heart',
    href: '/blog/gulis-janmrteloba-da-meditatsia' as Route,
    image: '/images/heart-article-hero-beach.jpeg',
    imageAlt: 'ქალი ზღვის სანაპიროზე მზის ჩასვლისას გაწელვის ვარჯიშს ასრულებს',
    imageWidth: 1733,
    imageHeight: 1155,
  },
  {
    label: 'უკეთესი ძილი',
    text: 'TM-ის რეგულარული პრაქტიკა ხელს უწყობს ძილის ხარისხის გაუმჯობესებასა და სრულფასოვან დასვენებას.',
    cta: 'გაიგე მეტი',
    art: 'moon',
    href: '/blog/meditatsia-uketesi-dzilistvis' as Route,
    image: '/images/peace-hero-man-mountain.jpeg',
    imageAlt: 'კაცი მთის ფერდობზე ზის და მზის ჩასვლისას მთის პეიზაჟს გადაჰყურებს',
    imageWidth: 1733,
    imageHeight: 1155,
  },
  {
    label: 'უკეთესი ურთიერთობები',
    text: 'შინაგანი სიმშვიდე და სტრესის შემცირება ხელს უწყობს უკეთეს კომუნიკაციას, ურთიერთგაგებასა და ჰარმონიულ ურთიერთობებს.',
    cta: 'გაიგე მეტი',
    art: 'circles',
    href: '/relationships',
    image: '/images/relationships-hero.jpeg',
  },
  {
    label: 'გონებრივი სიცხადე',
    text: 'TM-ის რეგულარული პრაქტიკა ხელს უწყობს ყურადღების გაუმჯობესებას, გონებრივ სიცხადესა და შემოქმედებითი უნარების განვითარებას.',
    cta: 'გაიგე მეტი',
    art: 'horizon',
    href: '/brain-function',
    image: '/images/brain-function-hero-mountains.jpeg',
    imageAlt: 'ქალი მთის მწვერვალზე ზის და მზით განათებულ პეიზაჟს გადაჰყურებს.',
    imageWidth: 5472,
    imageHeight: 3648,
  },
];

export function BenefitTabs() {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  function selectTab(index: number) {
    setActive(index);
  }

  return (
    <section id="why" className="scroll-mt-20 bg-cream-200 py-10 sm:py-12 lg:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <div
          role="tablist"
          aria-label="რატომ TM"
          className={`${styles.tabs} justify-between gap-8 px-1 pt-1 pb-1`}
          onKeyDown={(event) => {
            let next: number;
            switch (event.key) {
              case 'ArrowRight': next = (active + 1) % TABS.length; break;
              case 'ArrowLeft': next = (active - 1 + TABS.length) % TABS.length; break;
              case 'Home': next = 0; break;
              case 'End': next = TABS.length - 1; break;
              default: return;
            }
            event.preventDefault();
            selectTab(next);
            document.getElementById(`${baseId}-tab-${next}`)?.focus({ preventScroll: true });
          }}
        >
          {TABS.map((item, index) => (
            <button
              key={item.label}
              id={`${baseId}-tab-${index}`}
              role="tab"
              type="button"
              aria-selected={index === active}
              aria-controls={`${baseId}-panel-${index}`}
              tabIndex={index === active ? 0 : -1}
              onClick={() => selectTab(index)}
              className={`shrink-0 border-b px-1 pb-3 text-sm leading-relaxed whitespace-nowrap focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum-700 lg:text-base ${
                index === active ? 'border-plum-700 text-plum-800' : 'border-transparent text-plum-500 hover:text-plum-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Overlapping panels reserve the tallest panel's space without animating layout. */}
        <div id={`${baseId}-panels`} className={styles.panels} onTouchStart={event => {
          const touch = event.touches[0];
          touchStart.current = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
        }} onTouchCancel={() => { touchStart.current = null; }} onTouchEnd={event => {
          const start = touchStart.current;
          touchStart.current = null;
          const end = event.changedTouches[0];
          if (!start || !end || event.touches.length || matchMedia('(min-width: 68.75rem)').matches) return;
          const x = end.clientX - start.x, y = end.clientY - start.y;
          if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) selectTab((active + (x < 0 ? 1 : TABS.length - 1)) % TABS.length);
        }}>
          {TABS.map((tab, index) => (
            <div
              key={tab.label}
              id={`${baseId}-panel-${index}`}
              role="tabpanel"
              aria-label={tab.label}
              aria-hidden={index !== active}
              inert={index !== active}
              tabIndex={index === active ? 0 : -1}
              className={`${styles.panel} rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum-700 ${index === active ? 'visible' : 'invisible'}`}
            >
              <h2 className={`${styles.title} text-xl leading-relaxed font-normal text-plum-800 sm:text-2xl`}>{tab.label}</h2>
              <div className={`${styles.copy} grid min-w-0 content-center gap-6 lg:gap-8`}>
                <p className="max-w-[28rem] text-xl leading-[1.5] font-light text-plum-800 sm:text-[22px] lg:text-2xl lg:leading-[1.5]">{tab.text}</p>
                {tab.href ? (
                  <Link
                    href={tab.href}
                    className="inline-flex min-h-14 w-full max-w-[14.25rem] items-center justify-center rounded-full bg-mist-300 px-6 py-4 text-sm leading-6 whitespace-nowrap text-plum-800"
                  >
                    {tab.cta}
                  </Link>
                ) : (
                  <button
                  type="button"
                  disabled
                  className="inline-flex min-h-14 w-full max-w-[14.25rem] items-center justify-center rounded-full bg-mist-300 px-6 py-4 text-sm leading-6 whitespace-nowrap text-plum-800"
                >
                  {tab.cta}
                  </button>
                )}
              </div>

              <div className={`${styles.image} aspect-[100/89] w-full min-w-0 overflow-hidden rounded-2xl [&>img]:size-full [&>img]:object-cover [&>img]:object-center`}>
                {tab.image && index === active ? (
                  <Image
                    src={tab.image}
                    alt={tab.imageAlt ?? 'მომღიმარი ქალი გაშლილი ხელებით ღია ცის ქვეშ.'}
                    width={tab.imageWidth ?? 1734}
                    height={tab.imageHeight ?? 1154}
                    quality={90}
                    sizes="(min-width: 1152px) 504px, (min-width: 768px) 45vw, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
                    className="size-full object-cover"
                    style={{ objectPosition: '58% center' }}
                  />
                ) : !tab.image ? (
                  <Artwork variant={tab.art} label={tab.label} className="size-full" />
                ) : null}
              </div>
              <div className={styles.navigation}><CarouselControls active={active} labels={TABS.map(item => item.label)} select={selectTab} controls={`${baseId}-panels`} label="სარგებლის ნავიგაცია" loop /></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
