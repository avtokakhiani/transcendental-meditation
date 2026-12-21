'use client';

import Link from 'next/link';
import { useEffect,useRef,useState } from 'react';
import { useFormStatus } from 'react-dom';
import type { PublishingContext } from '@/lib/books/publishing';
import { cardClass, inputClass, labelClass, primaryButton, secondaryButton } from './ui';
import {contentToText} from '@tm/shared';
import {SeoPreview} from './seo-preview';

export function PublishingButton({intent, children, disabled = false, confirmation}: {intent: string; children: React.ReactNode; disabled?: boolean; confirmation?: string}) {
  const {pending} = useFormStatus();
  return <button type="submit" name="intent" value={intent} formNoValidate={['restore','unpublish','alias'].includes(intent)} disabled={disabled || pending} className={intent === 'publish' ? primaryButton : secondaryButton}
    onClick={event => {if (confirmation && !confirm(confirmation)) event.preventDefault();}}>{pending ? 'მუშავდება…' : children}</button>;
}
export function BookPublishingControls({context, previewUrl}: {context?: PublishingContext; previewUrl?: string}) {
  const [revision, setRevision] = useState('');
  return <div className={`${cardClass} space-y-4`}>
    <input type="hidden" name="version" value={context?.version ?? 0}/>
    <p className="text-sm leading-6 text-plum-500">{context?.status === 'published' ? 'გამოქვეყნებულია. მონახაზის შენახვა საჯარო ვერსიას არ ცვლის.' : 'მონახაზი მხოლოდ ავტორიზებული რედაქტორებისთვისაა ხელმისაწვდომი.'}</p>
    {context && context.draftRevisionId !== context.publishedRevisionId ? <p className="text-xs text-plum-500">არის გამოუქვეყნებელი ცვლილებები</p> : null}
    <div className="flex flex-wrap gap-3">
      <PublishingButton intent="save">მონახაზის შენახვა</PublishingButton>
      <PublishingButton intent="publish" confirmation="გამოვაქვეყნოთ ეს ვერსია?">გამოქვეყნება</PublishingButton>
      {previewUrl ? <Link href={previewUrl as never} prefetch={false} target="_blank" className={secondaryButton}>შენახული მონახაზის წინასწარი ნახვა</Link> : <p className="text-xs text-plum-500">წინასწარი ნახვისთვის ჯერ შეინახეთ მონახაზი.</p>}
      {context?.status === 'published' ? <PublishingButton intent="unpublish" confirmation="მოვხსნათ საჯარო ვერსია? მონახაზები და ისტორია შენარჩუნდება.">გამოქვეყნების გაუქმება</PublishingButton> : null}
    </div>
    {context ? <>
      <label className={labelClass}>ვერსიების ისტორია<select name="revisionId" value={revision} onChange={event=>setRevision(event.target.value)} className={inputClass}>
        <option value="">აირჩიეთ ვერსია</option>
        {context.revisions.map(item=><option key={item.id} value={item.id}>#{item.number} · {new Intl.DateTimeFormat('en-GB',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Tbilisi'}).format(new Date(item.createdAt))}{item.id===context.publishedRevisionId?' · საჯარო':''}{item.id===context.draftRevisionId?' · მონახაზი':''}</option>)}
      </select></label>
      {revision && previewUrl ? <Link href={`${previewUrl}?revision=${revision}` as never} prefetch={false} target="_blank" className="block text-sm underline">არჩეული ვერსიის ნახვა</Link> : null}
      <PublishingButton intent="restore" disabled={!revision} confirmation="აღვადგინოთ არჩეული ვერსია ახალ მონახაზად? საჯარო ვერსია არ შეიცვლება.">ვერსიის მონახაზად აღდგენა</PublishingButton>
    </> : null}
  </div>;
}
export function BookSeoFields({values,path,bookTitle,chapterPosition}: {path?:string;bookTitle?:string;chapterPosition?:number;values?: {seoTitle?: string | null; seoDescription?: string | null; socialImageUrl?: string | null;noindex?:boolean;title?:string|null;slug?:string;description?:string|null;content?:string;contentFormat?:string}}) {
  const automaticTitle=(title:string)=>bookTitle?(title||('\u10d7\u10d0\u10d5\u10d8 '+String(chapterPosition??'')))+' \u2014 '+bookTitle:title;
  const container=useRef<HTMLDivElement>(null);
  const [preview,setPreview]=useState({title:values?.seoTitle??automaticTitle(values?.title??''),description:values?.seoDescription??values?.description??contentToText(values?.content??'',values?.contentFormat==='markdown'?'markdown':'html').slice(0,300),path:path??'/books/'+(values?.slug??''),noindex:values?.noindex??false});
  useEffect(()=>{const form=container.current?.closest('form');if(!form)return;const update=()=>{const data=new FormData(form);const value=(name:string)=>String(data.get(name)??'');setPreview({title:value('seoTitle')||automaticTitle(value('title')),description:value('seoDescription')||value('description')||contentToText(value('content'),value('contentFormat')==='markdown'?'markdown':'html').slice(0,300),path:path??'/books/'+(value('slug')||values?.slug||''),noindex:data.has('noindex')});};form.addEventListener('input',update);form.addEventListener('change',update);return()=>{form.removeEventListener('input',update);form.removeEventListener('change',update);};},[path,values?.slug,bookTitle,chapterPosition]);
  return <div ref={container} className={`${cardClass} space-y-4`}><h2 className="text-lg text-plum-800">საძიებო სისტემები და გაზიარება</h2>
    <label className={labelClass}>SEO სათაური<input name="seoTitle" maxLength={300} defaultValue={values?.seoTitle ?? ''} className={inputClass}/></label>
    <label className={labelClass}>SEO აღწერა<textarea name="seoDescription" maxLength={2000} rows={3} defaultValue={values?.seoDescription ?? ''} className={inputClass}/></label>
    <label className={labelClass}>გაზიარების სურათის მისამართი<input name="socialImageUrl" defaultValue={values?.socialImageUrl ?? ''} className={inputClass}/></label>
    <label className="flex gap-2 text-sm"><input name="noindex" type="checkbox" defaultChecked={values?.noindex??false}/> საძიებო სისტემებიდან გამორიცხვა</label><SeoPreview {...preview}/>
    <p className="text-xs leading-6 text-plum-500">ცარიელი ველები იყენებს სათაურს, აღწერას და წიგნის ყდას. გაზიარების სურათის ბმული შეგიძლიათ მედიის ბიბლიოთეკიდან ჩასვათ.</p>
  </div>;
}
