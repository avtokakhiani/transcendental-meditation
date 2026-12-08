'use client';

import { useActionState } from 'react';
import { saveBookAction } from '@/app/admin/(panel)/books/actions';
import { CoverField } from './cover-field';
import { FormMessages, type FormState } from './form-feedback';
import { BookPublishingControls, BookSeoFields, PublishingButton } from './book-publishing-controls';
import { useBookUnsavedChanges } from './use-book-unsaved-changes';
import type { PublishingContext } from '@/lib/books/publishing';
import { TitleSlugFields } from './title-slug-fields';
import { cardClass, inputClass, labelClass } from './ui';

interface BookFormProps {
  book?: {
    id: string;
    title: string;
    slug: string;
    author: string | null;
    description: string | null;
    coverImageUrl: string | null;
    status: string;
    context: PublishingContext;
    seoTitle?: string | null;
    seoDescription?: string | null;
    socialImageUrl?: string | null;
    slugAliases: { slug: string }[];
  };
  saved?: boolean;
}

const INITIAL: FormState = { error: null };

export function BookForm({ book, saved }: BookFormProps) {
  const [state, action] = useActionState(saveBookAction, INITIAL);
  const formRef = useBookUnsavedChanges();

  return (
    <form ref={formRef} action={action} className="grid gap-6 lg:grid-cols-[1fr_16rem]">
      {book !== undefined ? <input type="hidden" name="id" value={book.id} /> : null}
      <div className="min-w-0 space-y-6">
        <FormMessages state={state} saved={saved} />
        <div className={`${cardClass} space-y-4`}>
          {book ? <><label className={labelClass}>სათაური<input name="title" required defaultValue={book.title} className={inputClass}/></label><label className={labelClass}>მისამართი (უცვლელი)<input name="slug" readOnly value={book.slug} className={inputClass}/></label></> : <TitleSlugFields urlPrefix="/books/" />}
          <label className={labelClass}>
            ავტორი
            <input name="author" defaultValue={book?.author ?? ''} className={inputClass} />
          </label>
          <label className={labelClass}>
            აღწერა
            <textarea name="description" rows={5} maxLength={4000} defaultValue={book?.description ?? ''} className={inputClass} />
          </label>
        </div>
        <BookSeoFields values={book}/>
        <p className="text-xs leading-6 text-plum-500">წიგნის ვერსია ინახავს წიგნის მონაცემებსა და თავების თანმიმდევრობას. თითოეული თავის ტექსტს საკუთარი მონახაზი და ვერსიების ისტორია აქვს.</p>
        {book ? <div className={`${cardClass} space-y-4`}><h2 className="text-lg text-plum-800">დამატებითი მისამართები</h2><p className="text-xs leading-6 text-plum-500">მთავარი მისამართი უცვლელია. დამატებითი მისამართები გამოქვეყნებულ წიგნსა და მის თავებზე გადამისამართდება.</p>{book.slugAliases.map(alias=><p key={alias.slug} className="break-all text-xs">/books/{alias.slug}</p>)}<label className={labelClass}>დამატებითი მისამართი<input name="aliasSlug" className={inputClass}/></label><PublishingButton intent="alias">მისამართის დამატება</PublishingButton></div> : null}
      </div>
      <aside className="space-y-6">
        <BookPublishingControls context={book?.context} previewUrl={book ? `/admin/book-preview/${book.id}` : undefined}/>
        <div className={cardClass}>
          <CoverField defaultValue={book?.coverImageUrl ?? ''} aspect="aspect-[2/3]" />
        </div>
      </aside>
    </form>
  );
}
