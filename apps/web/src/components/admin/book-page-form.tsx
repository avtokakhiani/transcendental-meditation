'use client';

import { useActionState, useState } from 'react';
import { saveBookPageAction } from '@/app/admin/(panel)/books/actions';
import { FormMessages, type FormState } from './form-feedback';
import { RichTextEditor } from './rich-text-editor';
import { BookPublishingControls, BookSeoFields, PublishingButton } from './book-publishing-controls';
import { useBookUnsavedChanges } from './use-book-unsaved-changes';
import type { PublishingContext } from '@/lib/books/publishing';
import { cardClass, inputClass, labelClass } from './ui';
import type { MediaOption } from './article-document-editor';

const INITIAL: FormState = { error: null };

export function BookPageForm({
  bookId,
  bookSlug,
  bookTitle,
  chapterPosition,
  page,
  saved,
  media = [],
}: {
  bookId: string;bookSlug?:string;bookTitle?:string;chapterPosition?:number;
  page?: { numbering?: 'auto' | 'none' | 'custom'; customNumber?: string; id: string; number: number; title: string | null; content: string; contentFormat: string; status: string; context: PublishingContext; seoTitle?: string | null; seoDescription?: string | null; socialImageUrl?: string | null;noindex?:boolean };
  saved?: boolean;
  media?: MediaOption[];
}) {
  const [state, action] = useActionState(saveBookPageAction, INITIAL);
  const [numbering, setNumbering] = useState<string>(page?.numbering ?? 'auto');
  const formRef = useBookUnsavedChanges();

  return (
    <form ref={formRef} action={action} className="space-y-6">
      <input type="hidden" name="bookId" value={bookId} />
      {page !== undefined ? <input type="hidden" name="pageId" value={page.id} /> : null}
      <FormMessages state={state} saved={saved} />
      <div className={cardClass}>
        <label className={labelClass}>
          თავის სათაური <span className="text-plum-400">(არასავალდებულო — სათაურიანი გვერდები სარჩევში ჩანს)</span>
          <input name="title" defaultValue={page?.title ?? ''} placeholder="მაგ. დასაწყისი" className={inputClass} />
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>თავის ნუმერაცია
            <select className={inputClass} name="numbering" value={numbering} onChange={e => setNumbering(e.target.value)}>
              <option value="auto">ავტომატური ნუმერაცია</option>
              <option value="none">ნუმერაციის გარეშე</option>
              <option value="custom">ინდივიდუალური ნომერი</option>
            </select>
          </label>
          <label hidden={numbering !== 'custom'} className={labelClass}>თავის ნომერი
            <input className={inputClass} name="customNumber" defaultValue={page?.customNumber}
              disabled={numbering !== 'custom'} required={numbering === 'custom'} maxLength={24} placeholder="02.1" />
          </label>
        </div>
      </div>
      <RichTextEditor name="content" defaultValue={page?.content} defaultFormat={page?.contentFormat ?? 'html'} minHeight="30rem" media={media} imageCaptions />
      <BookSeoFields values={page} bookTitle={bookTitle} chapterPosition={chapterPosition??page?.number} path={bookSlug&&page?`/books/${bookSlug}/${page.number}`:undefined}/>
      <BookPublishingControls context={page?.context} previewUrl={page ? `/admin/book-preview/${bookId}/${page.number}` : undefined}/>
      <div className="flex flex-wrap gap-3">
        {page === undefined ? (
          <PublishingButton intent="next">
            შენახვა და შემდეგი გვერდი
          </PublishingButton>
        ) : null}
      </div>
    </form>
  );
}
