'use client';
import {articlePreviewDescription} from '@/lib/articles/plain-text';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { useFormStatus } from 'react-dom';
import { isPreservedBody } from '@/lib/articles/preserved';
import type { ArticleInput } from '@/lib/articles/authoring';
import { savePostAction } from '@/app/admin/(panel)/posts/actions';
import { ArticleDocumentEditor, type MediaOption } from './article-document-editor';
import { CoverField } from './cover-field';
import { ArticleHeroControls } from './article-hero-controls';
import {DiscoveryFields} from './discovery-fields';
import {SeoPreview} from './seo-preview';
import { useArticleErrors } from './use-article-errors';
import { FormMessages } from './form-feedback';
import { TitleSlugFields } from './title-slug-fields';
import { cardClass, inputClass, labelClass, primaryButton, secondaryButton } from './ui';

export interface ArticleEditorContext {
  id: string; version: number; legacyToken: string; status: string; protectedPage: boolean; diverged: boolean;
  draftRevisionId: string | null; publishedRevisionId: string | null;
  revisions: { id: string; number: number; title: string; createdAt: string }[];
  essential?: boolean; aliases?: string[];
}
const EMPTY: ArticleInput = { title: '', slug: '', displayHeading: null, cardTitle: null, excerpt: null, cardExcerpt: null,
  editorialByline: null, category: null, coverImageUrl: null, coverImageAlt: null, coverCrop: 'center', seoTitle: null, seoDescription: null, layoutKey: 'standard-v1',
  body: { format: 'document', serialized: JSON.stringify({ version: 1, blocks: [{ type: 'prose', id: 'opening', content: '', format: 'html' }], sources: [] }) },
};
function revisionDate(value: string) {
  // Modern editorial timestamps use Tbilisi UTC+4; do not depend on varying Georgian ICU data.
  const date = new Date(Date.parse(value) + 4 * 60 * 60 * 1000);
  const pad = (number: number) => String(number).padStart(2, '0');
  return `${pad(date.getUTCDate())}.${pad(date.getUTCMonth() + 1)}.${date.getUTCFullYear()}, ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}
function ActionButton({ intent, children, disabled, confirmation }: { intent: string; children: React.ReactNode; disabled?: boolean; confirmation?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" name="intent" value={intent} disabled={disabled || pending} className={intent === 'publish' ? primaryButton : secondaryButton} onClick={e => { if (confirmation && !confirm(confirmation)) e.preventDefault(); }}>{pending ? 'მუშავდება…' : children}</button>;
}
export function PostForm({ initial = EMPTY, context, media = [], saved }: { initial?: ArticleInput; context?: ArticleEditorContext; media?: MediaOption[]; saved?: boolean }) {
  const [state, action] = useActionState(savePostAction, { error: null });
  const formRef = useArticleErrors(state);
  const [fields, setFields] = useState(initial);
  const [historical, setHistorical] = useState('');
  const [aliasError,setAliasError] = useState('');
  const migrated = isPreservedBody(initial.body);
  const protectedPage = context?.protectedPage ?? false;
  const panel = `${cardClass} space-y-4`;
  const summary = 'cursor-pointer font-medium text-plum-800';
  const hint = 'text-xs leading-5 text-plum-600';
  const field = (name: Exclude<keyof ArticleInput, 'discovery' | 'category' | 'body' | 'coverCrop' | 'layoutKey' | 'coverImageUrl' | 'slug' | 'heroOverlay' | 'heroFocus'>, label: string, multiline = false) => <label className={labelClass}>{label}{multiline ? <textarea name={name} rows={3} className={inputClass} value={fields[name] ?? ''} onChange={e => setFields({ ...fields, [name]: e.target.value })} /> : <input name={name} className={inputClass} value={fields[name] ?? ''} onChange={e => setFields({ ...fields, [name]: e.target.value })} />}</label>;
  return <form ref={formRef} noValidate action={action} onSubmit={event=>{const submitter=(event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null;if(submitter?.value==='alias'&&(JSON.stringify(fields)!==JSON.stringify(initial)||String(new FormData(event.currentTarget).get('coverImageUrl')??'')!==(initial.coverImageUrl??''))){event.preventDefault();setAliasError('მისამართის დამატებამდე ჯერ შეინახეთ მონახაზის ცვლილებები.');}}} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]" data-article-authoring>
    <div data-article-actions className="fixed bottom-0 left-0 right-0 z-40 border-t border-cream-300 bg-cream-50 px-4 py-3 shadow-sm lg:left-60"><div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2"><ActionButton intent="save" disabled={context?.diverged}>მონახაზის შენახვა</ActionButton><ActionButton intent="publish" disabled={protectedPage || context?.diverged} confirmation="გამოვაქვეყნოთ სტატიის ეს ვერსია?">გამოქვეყნება</ActionButton>{context?.draftRevisionId?<Link href={`/admin/posts/${context.id}/preview` as never} prefetch={false} target="_blank" className={secondaryButton} title="იხსნება ბოლო შენახული მონახაზი">წინასწარი ნახვა</Link>:<span className="text-xs text-plum-500">წინასწარი ნახვისთვის შეინახეთ მონახაზი.</span>}</div></div>
    <input type="hidden" name="id" value={context?.id ?? ''} /><input type="hidden" name="version" value={context?.version ?? 0} /><input type="hidden" name="legacyToken" value={context?.legacyToken ?? ''} />
    <input type="hidden" name="bodyFormat" value={fields.body.format} /><input type="hidden" name="body" value={fields.body.serialized} />
    <div className="min-w-0 space-y-6"><FormMessages state={state} saved={saved} />
      {aliasError?<p role="alert" className="rounded-xl bg-amber-50 p-5 text-sm">{aliasError}</p>:null}
      {context?.diverged ? <div role="alert" className="rounded-xl bg-amber-50 p-5 text-sm leading-7">ძველ მონაცემებში გარე ცვლილება აღმოჩნდა. მიმდინარე საჯარო ტექსტი დაცულია. შეაჯერეთ ვერსიები გაგრძელებამდე.<div className="mt-3"><ActionButton intent="reconcile">გარე ცვლილებების შეჯერება</ActionButton></div></div> : null}
      <section className={`${cardClass} space-y-5`}><h2 className="text-lg text-plum-800">ძირითადი ინფორმაცია</h2>{context ? <>{field('title', 'სტატიის სათაური')}<label className={labelClass}>მისამართი (უცვლელი)<input name="slug" readOnly className={inputClass} value={initial.slug} /></label></> : <TitleSlugFields defaultTitle={initial.title} defaultSlug={initial.slug} urlPrefix="/blog/" onSlugChange={slug => setFields(current => ({ ...current, slug }))} onTitleChange={title => setFields(current => ({ ...current, title }))} />}
        {!context && <p className={hint}>მისამართი სათაურიდან იქმნება. მისი შეცვლა მხოლოდ პირველ შენახვამდე შეგიძლიათ.</p>}
        {field('editorialByline', 'სტატიის ავტორი')}
        {field('excerpt', 'მოკლე აღწერა', true)}
      </section><ArticleDocumentEditor body={fields.body} onChange={body => setFields(current => ({ ...current, body }))} media={media} protectedBody={protectedPage} />
    </div>
    <aside className="min-w-0 space-y-4">
      <section className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span role="status" className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-3 py-1.5 text-plum-800">
          <span aria-hidden className={`size-2 rounded-full ${context?.status === 'published' ? 'bg-emerald-700' : 'bg-plum-400'}`} />
          {context?.status === 'published'
            ? context.draftRevisionId !== context.publishedRevisionId ? 'გამოქვეყნებული · ახალი მონახაზი' : 'გამოქვეყნებული'
            : 'მონახაზი'}
        </span>
      {context?.status === 'published' ? <ActionButton intent="unpublish" disabled={protectedPage || context.essential || context.diverged} confirmation="მოვხსნათ სტატია საჯარო გვერდიდან? პირველი გამოქვეყნების თარიღი შენარჩუნდება.">გამოქვეყნების გაუქმება</ActionButton> : null}
      {context?.essential?<p className="text-xs leading-6 text-plum-500">აუცილებელი გვერდის მოხსნა შეუძლებელია.</p>:null}
      {protectedPage ? <p className="text-xs leading-6 text-plum-500">დაცული გვერდის სტრუქტურა ვერ დადასტურდა. გამოქვეყნებამდე აღადგინეთ დამტკიცებული განლაგება; არსებული საჯარო ვერსია შენარჩუნებულია.</p> : null}
      </section>
      {/* The legacy label is a public fallback until the editor explicitly removes it. */}
      <DiscoveryFields
        value={fields.discovery}
        legacyCategory={fields.category}
        onChange={discovery => setFields(current => ({ ...current, discovery }))}
        onRemoveCategory={() => setFields(current => ({ ...current, category: null }))}
      >
        {({ taxonomy, indexing, contributors }) => <>
          <input type="hidden" name="category" value={fields.category ?? ''} />
          <section className={`${cardClass} space-y-4`}><h2 className="text-lg text-plum-800">მთავარი სურათი</h2>{fields.layoutKey === 'standard-v1' && !migrated
            ? <ArticleHeroControls values={fields} onChange={patch => setFields(current => ({ ...current, ...patch }))} />
            : <CoverField label="" defaultValue={fields.coverImageUrl ?? ''} onChange={coverImageUrl => setFields(current => ({ ...current, coverImageUrl }))} selector={url => <img src={url} alt="" className="w-full h-auto" />} />}
          {field('coverImageAlt', 'ალტერნატიული ტექსტი')}
          {fields.layoutKey === 'legacy-v1' ? <label className={labelClass}>მოჭრის პოზიცია
            <select name="coverCrop" className={inputClass} value={fields.coverCrop}
              onChange={event => setFields({...fields, coverCrop:event.target.value as ArticleInput['coverCrop']})}>
              <option value="center">ცენტრი</option><option value="top">ზედა ნაწილი</option><option value="bottom">ქვედა ნაწილი</option>
            </select>
          </label> : <input type="hidden" name="coverCrop" value={fields.coverCrop} />}
          {(migrated || fields.layoutKey !== 'standard-v1') && <>
            {fields.heroFocus && <input type="hidden" name="heroFocus" value={JSON.stringify(fields.heroFocus)} />}
            {fields.heroOverlay !== undefined && <input type="hidden" name="heroOverlay" value={fields.heroOverlay} />}
          </>}
          </section>
          <section className={`${cardClass} space-y-4`}>
            {taxonomy}
          </section>
          <details className={panel}>
            <summary className={summary}>ბარათის პარამეტრები</summary>
            <p className={hint}>ცარიელი ველები ავტომატურად შეივსება სტატიის მონაცემებით.</p>
            {field('cardTitle', 'ბარათის სათაური')}
            {field('cardExcerpt', 'ბარათის აღწერა', true)}
          </details>
          <details className={panel}>
            <summary className={summary}>SEO პარამეტრები</summary>
            <p className={hint}>სათაური და აღწერა ავტომატურად იქმნება. შეავსეთ მხოლოდ შესაცვლელად.</p>
            {field('seoTitle', 'SEO სათაური')}
            {field('seoDescription', 'SEO აღწერა', true)}
            <SeoPreview title={fields.seoTitle?.trim() || fields.title} description={articlePreviewDescription(fields)} path={'/blog/'+fields.slug} noindex={fields.discovery?.noindex}/>
            {indexing}
          </details>
          <details className={panel}>
            <summary className={summary}>დამატებითი პარამეტრები</summary>
            {field('displayHeading', 'გვერდზე გამოსაჩენი სათაური')}
            <label className={labelClass}>სტატიის განლაგება<select name="layoutKey" className={inputClass} value={fields.layoutKey} onChange={e => setFields({ ...fields, layoutKey: e.target.value as ArticleInput['layoutKey'] })}>{migrated ? <option value={initial.layoutKey}>დამტკიცებული განლაგება</option> : protectedPage ? <option value="tm-introduction-v1">„რა არის TM?“ — დაცული განლაგება</option> : <><option value="standard-v1">სტანდარტული სტატია</option><option value="legacy-v1">არსებული კლასიკური განლაგება</option></>}</select></label>
            <h3 className="font-medium text-plum-800">ავტორები და მონაწილეები</h3>
            {contributors}
          </details>
        </>}
      </DiscoveryFields>
      {context ? <section className={`${cardClass} space-y-4`}><h2 className="text-lg text-plum-800">ვერსიების ისტორია</h2><label className={labelClass}>შენახული ვერსია<select name="revisionId" className={inputClass} value={historical} onChange={e => setHistorical(e.target.value)}><option value="">აირჩიეთ ვერსია</option>{context.revisions.map(revision => <option key={revision.id} value={revision.id}>#{revision.number} · {revisionDate(revision.createdAt)}{revision.id === context.publishedRevisionId ? ' · საჯარო' : ''}{revision.id === context.draftRevisionId ? ' · მონახაზი' : ''}</option>)}</select></label>{historical ? <Link href={`/admin/posts/${context.id}/preview?revision=${historical}` as never} prefetch={false} target="_blank" className="block text-sm underline">არჩეული ვერსიის ნახვა</Link> : null}<ActionButton intent="restore" disabled={!historical || protectedPage || context.diverged} confirmation="აღვადგინოთ არჩეული ვერსია ახალ მონახაზად? საჯარო ვერსია არ შეიცვლება.">ვერსიის მონახაზად აღდგენა</ActionButton></section> : null}
      {context?<section className={`${cardClass} space-y-4`}><h2 className="text-lg text-plum-800">დამატებითი მისამართები</h2><p className="text-xs leading-6 text-plum-500">მთავარი მისამართი უცვლელია. დამატებითი მისამართი გამოქვეყნებულ სტატიაზე გადამისამართდება.</p>{context.aliases?.map(alias=><p key={alias} className="break-all text-xs">/blog/{alias}</p>)}<label className={labelClass}>დამატებითი მისამართი<input name="aliasSlug" className={inputClass} placeholder="latinuri-misamarti"/></label><ActionButton intent="alias" disabled={context.diverged}>მისამართის დამატება</ActionButton></section>:null}
    </aside><div className="h-36 xl:col-span-2" aria-hidden="true"/></form>;
}
