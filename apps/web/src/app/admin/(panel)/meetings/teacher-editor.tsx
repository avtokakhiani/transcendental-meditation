'use client';

import { primaryButton } from '@/components/admin/ui';
import { useActionState } from 'react';
import type { TeacherOption } from '@/lib/meeting-teachers';
import { saveTeacher } from './actions';

export function TeacherEditor({ teacher }: { teacher?: TeacherOption }) {
  const [state, action, pending] = useActionState(saveTeacher, {});
  return <form action={action} className="grid gap-4 text-sm text-plum-800 sm:grid-cols-[minmax(0,1fr)_auto]">
    <input type="hidden" name="id" value={teacher?.id || ''} />
    <label>სახელი და გვარი<input name="fullName" required maxLength={201} defaultValue={teacher?.fullName || ''}
      className="mt-2 block w-full rounded-lg border border-plum-300 bg-cream-50 px-3 py-2 text-base" /></label>
    <label className="flex items-center gap-2 self-center"><input type="checkbox" name="isActive" defaultChecked={teacher?.isActive ?? true} className="size-4 accent-plum-800" />მოქმედი მასწავლებელი</label>
    <div className="sm:col-span-2">
      {state.error && <p role="alert" className="mb-3 text-red-800">{state.error}</p>}
      {state.success && <p role="status" className="mb-3">{state.success}</p>}
      <button type="submit" disabled={pending} className={primaryButton}>{pending ? 'ინახება…' : teacher ? 'შენახვა' : 'მასწავლებლის დამატება'}</button>
    </div>
  </form>;
}
