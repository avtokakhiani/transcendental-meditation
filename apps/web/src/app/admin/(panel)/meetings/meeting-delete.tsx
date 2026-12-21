'use client';

import { useActionState } from 'react';
import { deleteMeeting } from './actions';

export function MeetingDelete({ id, label, blockedReason }: { id: string; label: string; blockedReason?: string }) {
  const [state, action, pending] = useActionState(deleteMeeting, {});
  return <form action={action} className="mt-5 space-y-3 text-sm" onSubmit={event => {
    const confirmation = event.currentTarget.elements.namedItem('confirmed') as HTMLInputElement;
    confirmation.value = '';
    if (window.confirm(`ნამდვილად გსურს შეხვედრის სამუდამოდ წაშლა?\n${label}\n\nეს მოქმედება შეუქცევადია. დაკავშირებული ჩანაწერების არსებობისას წაშლა დაიბლოკება.`)) confirmation.value = 'yes';
    else event.preventDefault();
  }}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="confirmed" defaultValue="" />
    <p className="text-xs leading-6 text-plum-600">{blockedReason || 'სამუდამო წაშლა შეუქცევადია.'}</p>
    <button type="submit" disabled={pending || Boolean(blockedReason)} className="rounded-full border border-red-800 px-5 py-3 text-red-800 disabled:cursor-not-allowed disabled:opacity-50">{pending ? 'იშლება…' : 'შეხვედრის წაშლა'}</button>
    {state.error && <p role="alert" className="text-red-800">{state.error}</p>}
    {state.success && <p role="status">{state.success}</p>}
  </form>;
}
