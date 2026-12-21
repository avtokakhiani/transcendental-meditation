import {contentContributors} from '@/server/contributors';
import {contentMetadata} from '@/server/content-metadata';
import {ContentJsonLd} from '@/components/seo/content-jsonld';
import {bookDescriptor} from '@/server/book-metadata';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { BookReader } from '@/components/reader/book-reader';
import { prisma } from '@/server/db';
import { getPublishedChapter } from '@/server/services/books';

export const dynamic = 'force-dynamic';
const load = cache((slug: string,number:number) => getPublishedChapter(prisma, slug,number));
async function resolve(params: Promise<{slug: string; page: string}>) {
  const {slug,page}=await params;
  if(!/^\d+$/.test(page))return null;
  const number=Number(page);if(!Number.isSafeInteger(number)||number<1)return null;
  const data=await load(slug,number);const selected=data?.selected;
  return data&&selected?{data,selected,redirect:data.book.isAlias||page!==String(number)}:null;
}
export async function generateMetadata({params}:{params:Promise<{slug:string;page:string}>}):Promise<Metadata>{
  const result=await resolve(params);return result?contentMetadata(await contentContributors(bookDescriptor(result.data.book,result.selected),{contributions:result.data.book.contributions})):{};
}
/** Numbers are permanent identities; reading order comes from the published book revision. */
export default async function ReaderPage({params}:{params:Promise<{slug:string;page:string}>}){
  const result=await resolve(params);if(!result)notFound();
  if(result.redirect)permanentRedirect(`/books/${result.data.book.slug}/${result.selected.number}`);
  return <><ContentJsonLd content={bookDescriptor(result.data.book,result.selected)} contributions={{contributions:result.data.book.contributions}}/><BookReader data={result.data} initialPage={result.selected.number}/></>;
}
