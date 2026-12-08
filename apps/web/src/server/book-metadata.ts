import type { Metadata } from 'next';
import { contentToText } from '@tm/shared';
import type { BookDetail, ReaderBook } from './services/books';

export function bookMetadata(book: BookDetail, page?: ReaderBook['pages'][number]): Metadata {
  const canonical=`/books/${book.slug}${page?`/${page.number}`:''}`;
  const title=page?(page.seoTitle??`${page.title??`გვერდი ${book.pageNumbers.indexOf(page.number)+1}`} — ${book.title}`):(book.seoTitle??book.title);
  const description=page?(page.seoDescription??contentToText(page.content,page.contentFormat).slice(0,300)):(book.seoDescription??book.description??'');
  const image=page?.socialImageUrl??book.socialImageUrl??book.coverImageUrl;
  return {title,description,alternates:{canonical},...(book.author?{authors:[{name:book.author}]}:{}),
    openGraph:{title,description,url:canonical,type:page?'article':'book',...(image?{images:[image]}:{})},
    twitter:{card:image?'summary_large_image':'summary',title,description,...(image?{images:[image]}:{})}};
}
