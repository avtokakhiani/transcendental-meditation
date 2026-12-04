import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get('host');
  const enabled = process.env.PUBLIC_INDEXING_ENABLED === 'true'
    && (host === 'learntm.ge' || host === 'www.learntm.ge');
  return enabled ? {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] },
    sitemap: 'https://www.learntm.ge/sitemap.xml',
  } : { rules: { userAgent: '*', disallow: '/' } };
}
