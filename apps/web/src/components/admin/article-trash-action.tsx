import { ConfirmButton } from './confirm-button';
import { Trash2, Undo2 } from 'lucide-react';
import { deletePostAction } from '@/app/admin/(panel)/posts/actions';
import { INTRODUCTION_SLUG } from '@/lib/articles/authoring';

export function ArticleTrashAction({ post, token }: {
  post: { id: string; version: number; status: string; slug: string };
  token: string;
}) {
  if (post.slug === INTRODUCTION_SLUG) return null;
  const restore = post.status.startsWith('trash-');
  const published = post.status.endsWith('published');
  const message = restore
    ? published ? 'აღვადგინოთ სტატია? გამოქვეყნებული ვერსია კვლავ საჯარო გახდება.' : 'აღვადგინოთ მონახაზი?'
    : published ? 'მოვხსნათ სტატია საიტიდან და გადავიტანოთ სანაგვეში? ყველა ვერსია შენარჩუნდება.' : 'გადავიტანოთ მონახაზი სანაგვეში? მისი აღდგენა შესაძლებელია.';
  const Icon = restore ? Undo2 : Trash2;
  return <form action={deletePostAction}>
    <input type="hidden" name="id" value={post.id} />
    <input type="hidden" name="version" value={post.version} />
    <input type="hidden" name="legacyToken" value={token} />
    <input type="hidden" name="intent" value={restore ? 'recover' : 'delete'} />
    <ConfirmButton message={message} requireHydration className={`inline-flex items-center gap-2 rounded-xl p-3 text-sm hover:bg-cream-100 ${restore ? 'text-plum-800' : 'text-rose-700'}`}>
      <Icon aria-hidden className="size-4" />{restore ? 'აღდგენა' : 'წაშლა'}
    </ConfirmButton>
  </form>;
}
