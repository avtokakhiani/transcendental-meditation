import type { Metadata } from 'next';
import { contentToText } from '@tm/shared';
import type { BookDetail, ReaderBook } from './services/books';
import {contentMetadata} from './content-metadata';
import type {PublicContent} from '../lib/seo/public-content';

export function bookDescriptor(book: BookDetail, page?: ReaderBook['pages'][number]&{publishedAt?:string|null;modifiedAt?:string|null}): PublicContent {
  const canonical=`/books/${book.slug}${page?`/${page.number}`:''}`;
  const title=page?(page.seoTitle??`${page.title??`თავი ${book.pageNumbers.indexOf(page.number)+1}`} — ${book.title}`):(book.seoTitle??book.title);
  const description=page?(page.seoDescription??contentToText(page.content,page.contentFormat).slice(0,300)):(book.seoDescription??book.description??'');
  const image=page?.socialImageUrl??book.socialImageUrl??book.coverImageUrl;
  return {path:canonical,title,description,kind:page?'Chapter':'Book',image,noindex:book.noindex||page?.noindex,
    publishedAt:page?page.publishedAt:book.publishedAt,modifiedAt:page?page.modifiedAt:book.modifiedAt,
    ...(page?{parent:{path:'/books/'+book.slug,title:book.title}}:{}),...(book.author?{authors:[{name:book.author}]}:{})};
}
export function bookMetadata(book:BookDetail,page?:ReaderBook['pages'][number]):Metadata{return contentMetadata(bookDescriptor(book,page));}
