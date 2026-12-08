'use client';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { searchInquiriesAction } from '@/app/admin/(panel)/inquiries/actions';
import type { InquirySearchResult } from '@/server/services/admin-inquiries';
import { deliveryKindLabel, deliveryStateLabel } from '@/lib/delivery-labels';
import { AdminSearchField, AdminSearchButton, AdminPageSummary, AdminPageButton } from './list-controls';
import { secondaryButton } from './ui';

export function InquiryList({initial}: {initial: InquirySearchResult}) {
  const [result, setResult] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const search = (data: FormData) => startTransition(async()=>{
    setError('');
    try { setResult(await searchInquiriesAction(data)); }
    catch { setError('ძებნა ვერ დასრულდა. სცადეთ ხელახლა.'); }
  });
  return <div className="space-y-6" aria-busy={pending}>
    <form action={search} className="flex flex-wrap items-end gap-3">
      <AdminSearchField query={result.query} label="მოთხოვნების ძებნა" placeholder="ორგანიზაცია, სახელი, ელფოსტა ან ტელეფონი"/>
      <AdminSearchButton disabled={pending}/>
    </form>
    {result.query ? <form action={search}><input type="hidden" name="q" value=""/><button type="submit" disabled={pending} className={secondaryButton}>გასუფთავება</button></form> : null}
    {error ? <p role="alert" className="text-sm text-rose-700">{error}</p> : null}
    {!result.items.length ? <p>{result.query ? 'შესაბამისი მოთხოვნები ვერ მოიძებნა.' : 'მოთხოვნები ჯერ არ არის.'}</p> : null}
    {result.items.map(inquiry=><section key={inquiry.id} className="space-y-3 break-words rounded-2xl border border-cream-300 bg-cream-50 p-6">
      <h2 className="text-lg"><Link href={`/admin/inquiries/${inquiry.id}`} className="underline">{inquiry.organization}</Link></h2>
      <p>{inquiry.name} — {inquiry.email}</p><time dateTime={inquiry.createdAt}>{inquiry.createdAtLabel}</time>
      <p>დამუშავება: {inquiry.restricted ? 'შეზღუდულია' : 'აქტიურია'}</p>
      {inquiry.deliveries.map(job=><p key={job.id}>{deliveryKindLabel(job.kind)}: {deliveryStateLabel(job.state)}</p>)}
    </section>)}
    <nav aria-label="მოთხოვნების გვერდები" className="flex flex-wrap items-center justify-between gap-4">
      <AdminPageSummary {...result}/>
      <form action={search} className="flex flex-wrap gap-3"><input type="hidden" name="q" value={result.query}/>
        <AdminPageButton page={result.page-1} disabled={pending || result.page<=1}>წინა</AdminPageButton>
        <AdminPageButton page={result.page+1} disabled={pending || result.page>=result.pages}>შემდეგი</AdminPageButton>
      </form>
    </nav>
  </div>;
}
