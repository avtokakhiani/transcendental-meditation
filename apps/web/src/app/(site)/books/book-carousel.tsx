'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { BookCover } from '@/components/book-cover';
import type { BookCard } from '@/server/services/books';
import { isPreviewBook } from './book-link';
import { BookContentLink } from './book-content-link';
import styles from './book-carousel.module.css';

export function BookCarousel({ books }: { books: BookCard[] }) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  if (books.length === 0) return null;

  const currentIndex = Math.min(index, books.length - 1);
  const book = books[currentIndex]!;
  const description = book.description?.trim()
    || 'დროებითი აღწერა — წიგნის მოკლე მიმოხილვა მალე დაემატება.';
  const shortDescription = description.length > 300
    ? `${description.slice(0, 300).replace(/\s+\S*$/, '')}…`
    : description;

  function move(direction: number) {
    setIndex(Math.max(0, Math.min(currentIndex + direction, books.length - 1)));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  return (
    <section
      aria-label="წიგნების მიმოხილვა"
      aria-roledescription="კარუსელი"
      className={styles.carousel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.container}>
        <div
          id="book-carousel-slide"
          role="group"
          aria-roledescription="სლაიდი"
          aria-label={`${currentIndex + 1} / ${books.length}`}
          className={styles.swipeSurface}
          onPointerDown={() => { suppressClick.current = false; }}
          onTouchStart={event => {
            const touch = event.touches[0];
            touchStart.current = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
            suppressClick.current = event.touches.length !== 1;
          }}
          onTouchMove={event => {
            const start = touchStart.current;
            const touch = event.touches[0];
            if (event.touches.length !== 1) { touchStart.current = null; suppressClick.current = true; }
            if (start && touch && (Math.abs(touch.clientX - start.x) > 10 || Math.abs(touch.clientY - start.y) > 10)) suppressClick.current = true;
          }}
          onTouchCancel={() => { touchStart.current = null; suppressClick.current = true; }}
          onTouchEnd={event => {
            const start = touchStart.current;
            touchStart.current = null;
            const end = event.changedTouches[0];
            if (!start || !end || event.touches.length || matchMedia('(min-width: 64rem)').matches) return;
            const x = end.clientX - start.x, y = end.clientY - start.y;
            // Match the homepage carousel's horizontal intent and swipe threshold.
            if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) {
              suppressClick.current = true;
              move(x < 0 ? 1 : -1);
            }
          }}
          onClickCapture={event => {
            if (suppressClick.current && event.detail > 0) {
              event.preventDefault();
              event.stopPropagation();
              suppressClick.current = false;
            }
          }}
        >
          <BookContentLink key={book.id} book={book} kind="block" className={styles.slide} labelledBy={`carousel-title-${book.id}`}>
            <div className={styles.cover} data-book-cover>
              <BookCover
                title={book.title}
                author={book.author}
                coverImageUrl={book.coverImageUrl}
                className="block w-full"
              />
            </div>
            <div className={styles.copy}>
              <h2 id={`carousel-title-${book.id}`} className={styles.title} data-book-title>{book.title}</h2>
              {book.author !== null && <p className={styles.author}>{book.author}</p>}
              <p className={styles.description}>{shortDescription}</p>
              <span className={styles.link}>
                {isPreviewBook(book) ? 'კატალოგში ნახვა' : 'წიგნის შესახებ'}
                <ArrowRight aria-hidden="true" size={16} />
              </span>
            </div>
          </BookContentLink>
        </div>

        <div className={styles.navigation}>
          <button
            type="button"
            aria-label="წინა წიგნი"
            aria-controls="book-carousel-slide"
            disabled={currentIndex === 0}
            className={styles.arrow}
            onClick={() => move(-1)}
          >
            <ArrowLeft aria-hidden="true" size={20} />
          </button>
          <span role="status" aria-live="polite" aria-atomic="true" className={styles.position}>
            {currentIndex + 1} / {books.length}
            <span className="sr-only"> — {book.title}</span>
          </span>
          <button
            type="button"
            aria-label="შემდეგი წიგნი"
            aria-controls="book-carousel-slide"
            disabled={currentIndex === books.length - 1}
            className={styles.arrow}
            onClick={() => move(1)}
          >
            <ArrowRight aria-hidden="true" size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
