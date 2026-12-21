import type {MetadataRoute} from 'next';
import {headers} from 'next/headers';
import {publicInventory} from '@/server/public-inventory';
import {PUBLIC_HOSTS,canonicalUrl} from '@/lib/seo/public-content';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(process.env.PUBLIC_INDEXING_ENABLED!=='true'||!PUBLIC_HOSTS.has((await headers()).get('host')??''))return[];
 return(await publicInventory()).map(c=>({url:canonicalUrl(c.path),...(c.modifiedAt||c.publishedAt?{lastModified:c.modifiedAt??c.publishedAt!}:{})}));
}
