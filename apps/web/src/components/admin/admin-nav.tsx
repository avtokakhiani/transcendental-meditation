'use client';

import { BookOpen, CalendarDays, ChartColumn, ExternalLink, Image as ImageIcon, Newspaper } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { label: 'სტატისტიკა', href: '/admin/statistics', Icon: ChartColumn },
  { label: 'მონაცემთა დაცვა', href: '/admin/privacy', Icon: CalendarDays },
  { label: 'შეხვედრები', href: '/admin/meetings', Icon: CalendarDays },
  { label: 'ორგანიზაციების მოთხოვნები', href: '/admin/inquiries', Icon: CalendarDays },
  { label: 'Workspace', href: '/admin/workspace', Icon: CalendarDays },
  { label: 'სტატიები', href: '/admin/posts', Icon: Newspaper },
  { label: 'კატეგორიები და ავტორები', href: '/admin/taxonomy', Icon: Newspaper },
  { label: 'წიგნები', href: '/admin/books', Icon: BookOpen },
  { label: 'მედია', href: '/admin/media', Icon: ImageIcon },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="მართვის მენიუ" className="flex flex-wrap gap-1 lg:gap-0.5 lg:flex-col lg:flex-nowrap">
      {ITEMS.map(({ label, href, Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-2 rounded-xl px-2 py-2 text-xs transition sm:gap-3 sm:px-3 sm:py-2.5 sm:text-sm lg:py-2 ${
              active ? 'bg-plum-800 text-cream-100' : 'text-plum-600 hover:bg-cream-200 hover:text-plum-900'
            }`}
          >
            <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
            <span>{label}</span>
          </Link>
        );
      })}
      <div aria-hidden="true" className="my-1 h-px w-full shrink-0 bg-cream-300" />
      <Link
        href="/"
        target="_blank"
        aria-label="საიტის ნახვა"
        className="ml-auto flex items-center gap-2 rounded-xl px-2 py-2 text-xs text-plum-500 transition hover:bg-cream-200 sm:gap-3 sm:px-3 sm:py-2.5 sm:text-sm lg:py-2 lg:ml-0"
      >
        <ExternalLink aria-hidden="true" className="size-4" strokeWidth={1.75} />
        <span>საიტის ნახვა</span>
      </Link>
    </nav>
  );
}
