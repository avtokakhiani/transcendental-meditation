import { formatDateKa } from '@tm/shared';
import { ArticleTrashAction } from '@/components/admin/article-trash-action';
import { requireUser } from '@/server/auth';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { StatusBadge } from '@/components/admin/status-badge';
import { primaryButton } from '@/components/admin/ui';
import { prisma } from '@/server/db';
import { listAllPosts } from '@/server/services/posts';

export default async function AdminPostsPage() {
  const user = await requireUser();
  const rows = await listAllPosts(prisma);
  const posts = rows.filter(row => !row.status.startsWith('trash-'));
  const trash = rows.filter(row => row.status.startsWith('trash-'));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-normal text-plum-900">სტატიები</h1>
        <Link href="/admin/posts/new" className={primaryButton}>
          <Plus aria-hidden="true" className="size-4" />
          ახალი სტატია
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-3xl border border-cream-300 bg-cream-50">
        {posts.length === 0 ? (
          <p className="p-10 text-center text-plum-500">სტატიები ჯერ არ არის.</p>
        ) : (
          <ul className="divide-y divide-cream-300">
            {posts.map((post) => (
              <li key={post.id} className="flex items-center pr-3">
                <Link href={`/admin/posts/${post.id}`} className="flex min-w-0 flex-1 flex-col gap-2 px-6 py-4 transition hover:bg-cream-100 sm:flex-row sm:items-center sm:gap-6">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] text-plum-900">{post.title}</p>
                    <p className="truncate text-xs text-plum-400">/blog/{post.slug}</p>
                    {post.hasDraftChanges ? <p className="mt-1 text-xs text-plum-500">არის გამოუქვეყნებელი ცვლილებები</p> : null}
                  </div>
                  <StatusBadge status={post.status} />
                  <span className="w-36 text-xs text-plum-400 sm:text-right">განახლდა {formatDateKa(post.updatedAt)}</span>
                </Link>
                {user.role === 'admin' && <ArticleTrashAction post={post} token={post.token} />}
              </li>
            ))}
          </ul>
        )}
      </div>
      {user.role === 'admin' && trash.length > 0 && <details className="mt-6 rounded-2xl border border-cream-300 px-5 py-4 text-sm text-plum-800">
        <summary className="cursor-pointer">სანაგვე ({trash.length})</summary>
        <ul className="mt-3 divide-y divide-cream-300">{trash.map(post =>
          <li key={post.id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1"><p className="truncate">{post.title}</p>
              <span className="text-xs text-plum-500">{post.status === 'trash-published' ? 'გამოქვეყნებული' : 'მონახაზი'} · /blog/{post.slug}</span>
            </div>
            <ArticleTrashAction post={post} token={post.token} />
          </li>)}</ul>
      </details>}
    </div>
  );
}
