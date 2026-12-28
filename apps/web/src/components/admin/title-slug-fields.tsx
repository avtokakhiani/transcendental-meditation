'use client';

import { slugify } from '@tm/shared';
import { useState } from 'react';
import { inputClass, labelClass } from './ui';

/** Slug follows the title until the editor types into it, so renaming a published item never breaks its link. */
export function TitleSlugFields({ defaultTitle = '', defaultSlug = '', urlPrefix, onTitleChange, onSlugChange }: { defaultTitle?: string; defaultSlug?: string; urlPrefix: string; onTitleChange?: (title: string) => void; onSlugChange?: (slug: string) => void }) {
  const [title, setTitle] = useState(defaultTitle);
  const [slug, setSlug] = useState(defaultSlug);
  const [slugTouched, setSlugTouched] = useState(defaultSlug.length > 0);

  function updateSlug(next: string) {
    setSlug(next);
    onSlugChange?.(next);
  }

  return (
    <div className="space-y-4">
      <label className={labelClass}>
        სათაური
        <input
          name="title"
          required
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            onTitleChange?.(event.target.value);
            if (!slugTouched) updateSlug(slugify(event.target.value));
          }}
          className={`${inputClass} text-lg`}
        />
      </label>
      <label className={labelClass}>
        მისამართი (URL)
        <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-cream-300 bg-white focus-within:border-plum-400">
          <span className="shrink-0 border-r border-cream-300 bg-cream-50 px-3 py-2.5 text-sm text-plum-400">{urlPrefix}</span>
          <input
            name="slug"
            required
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              updateSlug(event.target.value);
            }}
            onBlur={() => updateSlug(slugify(slug))}
            className="min-w-0 flex-1 px-3 py-2.5 text-[15px] text-plum-900 outline-none"
          />
        </div>
      </label>
    </div>
  );
}
