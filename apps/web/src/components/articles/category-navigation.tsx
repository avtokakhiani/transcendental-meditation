'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

type Categories = { categories: { slug: string; name: string }[] };

export function CategoryHeading({ categories, className, children }: Categories & {
  className?: string; children: React.ReactNode;
}) {
  const { slug } = useParams<{ slug?: string }>();
  const current = categories.find(category => category.slug === slug);
  return (
    <h1 id="articles-heading" className={className}>
      {current && <span className="sr-only">{current.name}</span>}
      <span aria-hidden={current ? true : undefined}>{children}</span>
    </h1>
  );
}

export function CategoryNavigation({ categories }: Categories) {
  const { slug } = useParams<{ slug?: string }>();
  const links = [{ slug: undefined, name: 'ყველა სტატია' }, ...categories];
  return (
    <nav aria-label="სტატიების კატეგორიები" className="mx-auto flex max-w-6xl flex-wrap gap-2 px-5 py-6 sm:px-6 lg:px-10">
      {links.map(category => {
        const active = category.slug === slug;
        return (
          <Link key={category.slug ?? ''} href={category.slug ? `/blog/category/${category.slug}` as const : '/blog'}
            scroll={false} aria-current={active ? 'page' : undefined} aria-controls="blog-article-list"
            className={`rounded-full border px-4 py-2 text-sm ${active ? 'border-plum-800 bg-plum-800 text-cream-50' : 'border-plum-200 text-plum-700'}`}>
            {category.name}
          </Link>
        );
      })}
    </nav>
  );
}
