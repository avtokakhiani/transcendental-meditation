'use client';

import { useActionState } from 'react';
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
  page,
  saved,
  media = [],
}: {
  bookId: string;
  page?: { id: string; number: number; title: string | null; content: string; contentFormat: string; status: string; context: PublishingContext; seoTitle?: string | null; seoDescription?: string | null; socialImageUrl?: string | null };
  saved?: boolean;
  media?: MediaOption[];
}) {
  const [state, action] = useActionState(saveBookPageAction, INITIAL);
  const formRef = useBookUnsavedChanges();

  return (
    <form ref={formRef} action={action} className="space-y-6">
      <input type="hidden" name="bookId" value={bookId} />
      {page !== undefined ? <input type="hidden" name="pageId" value={page.id} /> : null}
      <FormMessages state={state} saved={saved} />
      <div className={cardClass}>
        <label className={labelClass}>
          თავის სათაური <span className="text-plum-400">(არასავალდებულო — სათაურიანი გვერდები სარჩევში ჩანს)</span>
          <input name="title" defaultValue={page?.title ?? ''} placeholder="მაგ. თავი 1. დასაწყისი" className={inputClass} />
        </label>
      </div>
      <RichTextEditor name="content" defaultValue={page?.content} defaultFormat={page?.contentFormat ?? 'html'} minHeight="30rem" media={media} imageCaptions />
      <BookSeoFields values={page}/>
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
