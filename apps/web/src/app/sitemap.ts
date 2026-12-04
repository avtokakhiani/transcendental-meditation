import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

// Public landing pages only. Article/book URLs remain discoverable through their
// published catalogs; drafts, previews, APIs and private reader state never enter this list.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get('host');
  if (process.env.PUBLIC_INDEXING_ENABLED !== 'true'
    || (host !== 'learntm.ge' && host !== 'www.learntm.ge')) return [];
  return ['', '/about', '/benefits', '/blog', '/books', '/brain-function', '/faq',
    '/health', '/how-to-learn', '/introductory-meeting', '/organizaciebitvis',
    '/peace', '/relationships', '/stress-and-anxiety']
    .map(path => ({ url: `https://www.learntm.ge${path}` }));
}
