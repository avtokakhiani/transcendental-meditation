import type {MetadataRoute} from 'next';
import {headers} from 'next/headers';
import {crawlerPolicy} from '@/lib/seo/crawler-policy';
import {PUBLIC_HOSTS,CANONICAL_ORIGIN} from '@/lib/seo/public-content';
export const dynamic='force-dynamic';
export default async function robots():Promise<MetadataRoute.Robots>{
 if(process.env.PUBLIC_INDEXING_ENABLED!=='true'||!PUBLIC_HOSTS.has((await headers()).get('host')??''))return{rules:{userAgent:'*',disallow:'/'}};
 return{rules:crawlerPolicy(),sitemap:CANONICAL_ORIGIN+'/sitemap.xml'};
}
