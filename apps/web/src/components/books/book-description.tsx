'use client';

import { ChevronDown, ChevronUp } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import styles from './book-detail.module.css';

/** Keep the complete published text in HTML; only its visual height is collapsed. */
export function BookDescription({ description }: { description: string }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const paragraphs = description.replace(/\r\n?/g, '\n').trim().split(/\n(?:[^\S\n]*\n)+/).filter(Boolean);
  const control = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [collapse, setCollapse] = useState<{ height: number; needed: boolean } | null>(null);

  useLayoutEffect(() => {
    const paragraph = text.current;
    const copy = root.current?.parentElement;
    const cover = root.current?.closest('[data-book-layout]')?.querySelector('[data-book-cover-frame]');
    if (!paragraph || !copy || !cover) return;
    let active = true;
    function measure() {
      if (!active || !paragraph || !copy || !cover) return;
      const lineHeight = parseFloat(getComputedStyle(paragraph).lineHeight);
      const offset = paragraph.getBoundingClientRect().top - copy.getBoundingClientRect().top;
      const controlHeight = control.current?.getBoundingClientRect().height || 44;
      const controlGap = control.current ? parseFloat(getComputedStyle(control.current).marginTop) : 0;
      const available = window.matchMedia('(min-width: 48rem)').matches
        ? cover.getBoundingClientRect().height - offset - controlHeight - controlGap
        : lineHeight * 6;
      const limit = Math.max(lineHeight * 2, available);
      let height = 0;
      // A description that fits beside the cover needs no space reserved for a toggle.
      const fullAvailable = window.matchMedia('(min-width: 48rem)').matches
        ? cover.getBoundingClientRect().height - offset
        : lineHeight * 6;
      const needed = paragraph.scrollHeight > Math.max(lineHeight * 2, fullAvailable) + 1;
      if (needed) {
        // Count complete lines within each paragraph. Gaps are not multiples of the line height.
        const top = paragraph.getBoundingClientRect().top;
        for (const child of paragraph.children) {
          const rect = child.getBoundingClientRect();
          const start = rect.top - top;
          const lines = Math.floor((limit - start) / lineHeight);
          if (lines < 1) break;
          height = start + Math.min(rect.height, lines * lineHeight);
          if (rect.bottom - top >= limit) break;
        }
      }
      setCollapse(previous => previous?.height === height && previous.needed === needed ? previous : { height, needed });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(cover);
    observer.observe(copy);
    window.addEventListener('resize', measure);
    void document.fonts.ready.then(measure);
    measure();
    return () => { active = false; observer.disconnect(); window.removeEventListener('resize', measure); };
  }, [description]);

  function toggle() {
    setExpanded(value => !value);
    if (expanded) requestAnimationFrame(() => control.current?.scrollIntoView({ block: 'nearest' }));
  }

  return <div ref={root} className={styles.descriptionBlock}>
    <div ref={text} id={id} className={`${styles.description} mt-5 max-w-2xl text-[15px] leading-8 whitespace-pre-line text-plum-500`}
      style={{ maxHeight: collapse?.needed && !expanded ? collapse.height : undefined }}>
      {paragraphs.map((part, index) => <p key={index}>{part}</p>)}
    </div>
    <button ref={control} type="button" hidden={!collapse?.needed} aria-expanded={expanded} aria-controls={id}
      className={styles.descriptionToggle} onClick={toggle}>
      {expanded ? 'აღწერის შეკეცვა' : 'სრული აღწერა'}
      {expanded ? <ChevronUp aria-hidden="true" size={16} /> : <ChevronDown aria-hidden="true" size={16} />}
    </button>
  </div>;
}
