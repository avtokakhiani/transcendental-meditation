import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { BookReader } from '@/components/reader/book-reader';
import { prisma } from '@/server/db';
import { getReaderBook } from '@/server/services/books';
import { bookMetadata } from '@/server/book-metadata';

export const dynamic = 'force-dynamic';
const load = cache((slug: string) => getReaderBook(prisma, slug));
async function resolve(params: Promise<{slug: string; page: string}>) {
  const {slug,page}=await params;
  if(!/^\d+$/.test(page))return null;
  const number=Number(page);if(!Number.isSafeInteger(number)||number<1)return null;
  const data=await load(slug);const selected=data?.pages.find(p=>p.number===number);
  return data&&selected?{data,selected,redirect:data.book.isAlias||page!==String(number)}:null;
}
export async function generateMetadata({params}:{params:Promise<{slug:string;page:string}>}):Promise<Metadata>{
  const result=await resolve(params);return result?bookMetadata(result.data.book,result.selected):{};
}
/** Numbers are permanent identities; reading order comes from the published book revision. */
export default async function ReaderPage({params}:{params:Promise<{slug:string;page:string}>}){
  const result=await resolve(params);if(!result)notFound();
  if(result.redirect)permanentRedirect(`/books/${result.data.book.slug}/${result.selected.number}`);
  return <BookReader data={result.data} initialPage={result.selected.number}/>;
}
