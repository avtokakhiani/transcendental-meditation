import { useEffect, useRef } from 'react';
import type { FormState } from './form-feedback';

// Document controls serialize together, so locate the offending field inside its block.
export function useArticleErrors(state: FormState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const form = ref.current;
    if (!form || !state.error) return;
    const cleanups: (() => void)[] = [];
    let first: HTMLElement | undefined;
    for (const {path, message} of state.issues ?? []) {
      const [root, index] = path.split('.');
      const group = root === 'blocks' ? '[data-article-block]' : root === 'sources' ? '[data-article-source]' : '';
      const scope = group ? form.querySelectorAll(group)[Number(index)] : form;
      const field = CSS.escape(path.split('.').at(-1) ?? '');
      const row = Number(path.match(/\.rows\.(\d+)\./)?.[1] ?? 0);
      const input = group ? scope?.querySelectorAll<HTMLElement>(`[data-field="${field}"]`)[row]
        : form.querySelector<HTMLElement>(root === 'body' ? '[contenteditable=true]' : `[name="${field}"]:not([type=hidden]), [data-field="${field}"]`);
      if (!input || input.hasAttribute('aria-errormessage')) continue;
      for (let detail = input.closest('details'); detail; detail = detail.parentElement?.closest('details') ?? null) detail.open = true;
      const note = document.createElement('span');
      note.className = 'mt-1 block text-xs text-rose-700';
      note.id = 'article-error-' + cleanups.length;
      note.textContent = message;
      input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-errormessage',note.id);
      (input.closest('label') ?? input).after(note);
      const clear = () => {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-errormessage');
        note.remove();
        input.removeEventListener('input',clear);
      };
      input.addEventListener('input',clear);
      cleanups.push(clear);
      first ??= input;
    }
    first?.focus({preventScroll:true});
    (first ?? form.querySelector('[role=alert]') ?? form).scrollIntoView({block:'center'});
    return () => cleanups.forEach(clear => clear());
  }, [state]);
  return ref;
}
