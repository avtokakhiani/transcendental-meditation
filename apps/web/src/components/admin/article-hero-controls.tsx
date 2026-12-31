'use client';

import { ArticleProof } from './article-proof';
import { useRef, useState } from 'react';
import { ArticleHero } from '@/components/articles/article-hero';
import { articleHeroOverlay, DEFAULT_HERO_OVERLAY, MAX_HERO_OVERLAY } from '@/lib/articles/hero';
import type { ArticleInput, HeroFocus } from '@/lib/articles/authoring';
import { CoverField } from './cover-field';
import { labelClass, secondaryButton } from './ui';

const devices = { desktop: 'კომპიუტერი', mobile: 'მობილური' };
type Device = keyof HeroFocus;

function Proof({ device, values }: { device: Device; values: ArticleInput }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const width = device === 'desktop' ? 1440 : 390;
  const proof = (large = false) => <ArticleProof width={width}>
    <ArticleHero image={values.coverImageUrl!} alt={values.coverImageAlt ?? ''}
      title={values.displayHeading?.trim() || values.title.trim() || 'სტატიის სათაური'}
      focus={values.heroFocus} crop={values.coverCrop} overlay={values.heroOverlay} preview={device} expanded={large} />
  </ArticleProof>;
  return <div>
    <button type="button" onClick={() => { setExpanded(true); dialog.current?.showModal(); }} className="mb-2 text-xs text-plum-600 underline underline-offset-4">
      {devices[device]} · {width} × {device === 'desktop' ? 900 : 844} · გადიდება
    </button>
    {proof()}
    <dialog ref={dialog} onClose={() => setExpanded(false)} className="m-auto w-[94vw] rounded-2xl bg-cream-50 p-3 backdrop:bg-black/60" style={{maxWidth:width + 24}}>
      <button type="button" className={secondaryButton} onClick={() => dialog.current?.close()}>დახურვა</button>
      <div className="mt-3">{expanded && proof(true)}</div>
    </dialog>
  </div>;
}

export function ArticleHeroControls({ values, onChange }: { values: ArticleInput; onChange: (patch: Partial<ArticleInput>) => void }) {
  const intensity = articleHeroOverlay(values.heroOverlay);
  const [device, setDevice] = useState<Device>('desktop');
  const preset = { x: 50, y: { top: 0, center: 50, bottom: 100 }[values.coverCrop] };
  const focus = values.heroFocus ?? { desktop: preset, mobile: preset };
  const point = focus[device];
  const move = (x: number, y: number) => onChange({heroFocus: {...focus, [device]: {x, y}}});
  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const percent = (n: number) => Math.max(0, Math.min(100, Math.round(100 * n)));
    move(percent((event.clientX - rect.left) / rect.width), percent((event.clientY - rect.top) / rect.height));
  };
  return <div className="space-y-4">
    {values.heroFocus && <input type="hidden" name="heroFocus" value={JSON.stringify(focus)} />}
    {values.coverImageUrl && <div className="flex gap-1 rounded-xl bg-cream-100 p-1">
      {(['desktop','mobile'] as const).map(key => <button key={key} type="button" aria-pressed={device === key}
        className="flex-1 rounded-lg py-2 text-xs text-plum-800 aria-pressed:bg-white aria-pressed:shadow-sm"
        onClick={() => setDevice(key)}>{devices[key]}</button>)}
    </div>}
    <CoverField defaultValue={values.coverImageUrl ?? ''} label="ორიგინალი" onChange={coverImageUrl => onChange({coverImageUrl})}
      selector={url => <div data-focus-picker={device} className="relative cursor-crosshair touch-none"
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
        onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); }}>
        <img src={url} draggable={false} className="block h-auto w-full" alt={values.coverImageAlt ?? ''} />
        <span className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-plum-800/70 shadow ring-1 ring-plum-800" style={{left:point.x+'%',top:point.y+'%'}} />
      </div>} />
    {values.coverImageUrl && <>
      <p className="text-xs text-plum-600">ფოკუსის შესარჩევად შეეხეთ სურათს.</p>
      {(['x','y'] as const).map(axis => <label key={axis} className="flex items-center gap-2 text-xs text-plum-700">
        {axis === 'x' ? 'ჰორიზონტალურად' : 'ვერტიკალურად'}
        <input className="min-w-0 flex-1 accent-plum-700" type="range" min="0" max="100" value={point[axis]}
          onChange={e => axis === 'x' ? move(+e.target.value,point.y) : move(point.x,+e.target.value)} />
        {point[axis]}%
      </label>)}
      <button type="button" className={secondaryButton} onClick={() => move(50,50)}>ცენტრში დაბრუნება</button>
    </>}
    <label className={labelClass}>გამუქება — {intensity}%
      <input type="range" name="heroOverlay" min="0" max={MAX_HERO_OVERLAY} step="1"
        value={intensity} onChange={event => onChange({heroOverlay:Number(event.target.value)})} className="mt-3 block w-full accent-plum-700" />
    </label>
    <button type="button" className={secondaryButton} onClick={() => onChange({heroOverlay:DEFAULT_HERO_OVERLAY})}>გამუქების აღდგენა</button>
    {values.coverImageUrl && <><Proof device="desktop" values={values}/><Proof device="mobile" values={values}/></>}
  </div>;
}