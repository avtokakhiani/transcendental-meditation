import Link from 'next/link';
import type { ReactNode } from 'react';
import type { BookCard } from '@/server/services/books';
import { getBookHref } from './book-link';
import styles from './book-content-link.module.css';

/** Book presentations share destinations, semantic links and focus styles. */
export function BookContentLink({ book, kind, className = '', labelledBy, children }: {
  book: Pick<BookCard, 'id' | 'slug'>;
  kind: 'cover' | 'title' | 'block';
  className?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return <Link href={getBookHref(book)} aria-labelledby={labelledBy} className={`${styles.link} ${styles[kind]} ${className}`}>{children}</Link>;
}
