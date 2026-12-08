import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requireUser } from '@/server/auth';
import { prisma } from '@/server/db';
import { previewBook } from '@/server/services/books';
import { BookReader } from '@/components/reader/book-reader';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'თავის კერძო წინასწარი ნახვა',robots:{index:false,follow:false}};
export default async function ChapterPreview({params,searchParams}:{params:Promise<{id:string;page:string}>;searchParams:Promise<{revision?:string;bookRevision?:string}>}){
  await requireUser();const [{id,page},{revision,bookRevision}]=await Promise.all([params,searchParams]);const number=Number(page);
  if(!z.uuid().safeParse(id).success||!/^\d+$/.test(page)||!Number.isSafeInteger(number)||number<1||[revision,bookRevision].some(value=>value&&!z.uuid().safeParse(value).success))notFound();
  const data=await previewBook(prisma,id,bookRevision,number,revision);if(!data||!data.pages.some(p=>p.number===number))notFound();
  return <BookReader data={data} initialPage={number} previewBasePath={`/admin/book-preview/${id}${bookRevision?`?revision=${bookRevision}`:''}`}/>;
}
