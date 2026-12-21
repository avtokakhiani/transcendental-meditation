import type { Metadata } from 'next';
import { CANONICAL_ORIGIN, resolvedCanonical, type PublicContent } from '../lib/seo/public-content';
export function contentMetadata(content: PublicContent): Metadata {
  const url = resolvedCanonical(content.path, content.canonical), title = content.title, description = content.description;
  const images = content.image ? [{ url: new URL(content.image, CANONICAL_ORIGIN).href, ...(content.imageAlt ? { alt: content.imageAlt } : {}) }] : undefined;
  return { title, description, metadataBase: new URL(CANONICAL_ORIGIN), alternates: { canonical: url },
    ...(content.noindex ? { robots: { index: false, follow: true } } : {}),
    ...(content.authors?.length ? { authors: content.authors.filter(p=>!p.role||p.role==='author').map(a => ({ name: a.name, ...(a.url ? { url: a.url } : {}) })) } : {}),
    openGraph: { title, description, url, locale: 'ka_GE', siteName: 'learnTM', type: content.kind === 'Article' || content.kind === 'Chapter' ? 'article' : content.kind === 'Book' ? 'book' : 'website',
      ...(images ? { images } : {}), ...(content.publishedAt ? { publishedTime: content.publishedAt } : {}), ...(content.modifiedAt ? { modifiedTime: content.modifiedAt } : {}) },
    twitter: { card: images ? 'summary_large_image' : 'summary', title, description, ...(images ? { images: images.map(i => i.url) } : {}) },
  };
}
