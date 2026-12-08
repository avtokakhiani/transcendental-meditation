import { inputClass, labelClass, primaryButton, secondaryButton } from './ui';

export function AdminSearchField({query, label, placeholder}: {query: string; label: string; placeholder: string}) {
  return <label className={`${labelClass} min-w-0 flex-1`}>{label}<input type="search" name="q" defaultValue={query} placeholder={placeholder} maxLength={260} className={inputClass}/></label>;
}
export function AdminSearchButton({disabled = false}: {disabled?: boolean}) {
  return <button type="submit" className={primaryButton} disabled={disabled}>ძებნა</button>;
}
export function AdminPageSummary({page, pages, total}: {page: number; pages: number; total: number}) {
  return <p className="text-sm text-plum-500" role="status">სულ: {total} · გვერდი {page} / {pages}</p>;
}
export function AdminPageButton({page, disabled, children}: {page: number; disabled: boolean; children: React.ReactNode}) {
  return <button type="submit" name="page" value={page} disabled={disabled} className={`${secondaryButton} disabled:opacity-40`}>{children}</button>;
}
