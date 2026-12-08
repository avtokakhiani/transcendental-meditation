'use client';

import { ArticleHero } from '@/components/articles/article-hero';
import { articleHeroOverlay, DEFAULT_HERO_OVERLAY, MAX_HERO_OVERLAY } from '@/lib/articles/hero';
import type { ArticleInput } from '@/lib/articles/authoring';
import { labelClass, secondaryButton } from './ui';

export function ArticleHeroControls({ values, onChange }: { values: ArticleInput; onChange: (value: number) => void }) {
  const intensity = articleHeroOverlay(values.heroOverlay);
  return <div className="space-y-4">
    <label className={labelClass}>მთავარი სურათის გამუქება — {intensity}%
      <input type="range" name="heroOverlay" min={DEFAULT_HERO_OVERLAY} max={MAX_HERO_OVERLAY} step="1"
        value={intensity} onChange={event => onChange(Number(event.target.value))} className="mt-3 block w-full accent-plum-700" />
    </label>
    <button type="button" className={secondaryButton} onClick={() => onChange(DEFAULT_HERO_OVERLAY)}>ნაგულისხმევზე დაბრუნება</button>
    <p className="text-xs leading-6 text-plum-500">ნაგულისხმევი გამუქება: {DEFAULT_HERO_OVERLAY}%. საჭიროებისამებრ გაზარდეთ ინტენსივობა თეთრი ტექსტის უკეთ წასაკითხად.</p>
    {values.coverImageUrl ? <ArticleHero image={values.coverImageUrl} alt={values.coverImageAlt ?? ''}
      title={values.displayHeading || values.title || 'სტატიის სათაური'}
      byline={[values.editorialByline, values.category].filter(Boolean).join(' · ')} crop={values.coverCrop} overlay={intensity} preview />
      : <p className="text-sm text-plum-500">წინასწარი ნახვისთვის ატვირთეთ მთავარი სურათი.</p>}
  </div>;
}
