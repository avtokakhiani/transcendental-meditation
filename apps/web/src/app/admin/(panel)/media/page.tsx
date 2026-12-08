import { prisma } from '@/server/db';
import { MediaLibrary } from '@/components/admin/media-library';
import { searchMedia } from '@/server/services/media';
import Link from 'next/link';
import { AdminSearchField, AdminSearchButton, AdminPageSummary } from '@/components/admin/list-controls';
import { secondaryButton } from '@/components/admin/ui';

export default async function MediaPage({ searchParams }: { searchParams: Promise<{q?: string; page?: string}> }) {
  const params = await searchParams;
  const result = await searchMedia(prisma, params.q, params.page);
  const href = (page: number) => `/admin/media?${new URLSearchParams({q: result.query, page: String(page)})}`;

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-normal text-plum-900">მედია</h1>
      <p className="mt-2 text-sm text-plum-500">ატვირთეთ სურათი და დააკოპირეთ ბმული ტექსტში ჩასასმელად.</p>
      <form action="/admin/media" className="mt-6 flex flex-wrap items-end gap-3">
        <AdminSearchField query={result.query} label="მედიის ძებნა" placeholder="ფაილის სახელი ან ტიპი, მაგ. image/png"/>
        <AdminSearchButton/>
        {result.query ? <Link href="/admin/media" className={secondaryButton}>გასუფთავება</Link> : null}
      </form>
      <MediaLibrary items={result.items.map(item => ({ ...item, createdAt: item.createdAt.toISOString() }))} filtered={Boolean(result.query)} />
      <nav aria-label="მედიის გვერდები" className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <AdminPageSummary {...result}/>
        <div className="flex flex-wrap gap-3">
          {result.page > 1 ? <Link href={href(result.page - 1) as never} className={secondaryButton}>წინა</Link> : null}
          {result.page < result.pages ? <Link href={href(result.page + 1) as never} className={secondaryButton}>შემდეგი</Link> : null}
        </div>
      </nav>
    </div>
  );
}
