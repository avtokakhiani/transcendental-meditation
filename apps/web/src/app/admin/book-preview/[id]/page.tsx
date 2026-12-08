import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requireUser } from '@/server/auth';
import { prisma } from '@/server/db';
import { previewBook } from '@/server/services/books';
import { BookDetail } from '@/components/books/book-detail';
import SiteLayout from '@/app/(site)/layout';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'წიგნის კერძო წინასწარი ნახვა',robots:{index:false,follow:false}};
export default async function BookPreview({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{revision?:string}>}){
  await requireUser();const [{id},{revision}]=await Promise.all([params,searchParams]);
  if(!z.uuid().safeParse(id).success||revision&&!z.uuid().safeParse(revision).success)notFound();
  const data=await previewBook(prisma,id,revision);if(!data)notFound();
  return <SiteLayout><BookDetail book={data.book} previewBasePath={`/admin/book-preview/${id}`} previewQuery={revision?`?bookRevision=${revision}`:''}/></SiteLayout>;
}
