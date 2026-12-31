'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Lay out at the target width first. Scale the complete result, including text. */
export function ArticleProof({ width, children }: { width?: number; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outer = frame.current!;
    const inner = outer.firstElementChild as HTMLElement;
    function resize() {
      const target = width ?? Math.min(document.documentElement.clientWidth,
        parseFloat(getComputedStyle(outer).getPropertyValue('--research-content-width')));
      inner.style.width = target + 'px';
      const scale = outer.clientWidth / target;
      inner.style.transform = 'scale(' + scale + ')';
      outer.style.height = inner.offsetHeight * scale + 'px';
    }
    const observer = new ResizeObserver(resize);
    observer.observe(outer);
    observer.observe(inner);
    window.addEventListener('resize',resize);
    return () => { observer.disconnect(); window.removeEventListener('resize',resize); };
  }, [width]);
  return <div ref={frame} className="relative h-0 overflow-hidden rounded-xl">
    <div className="absolute left-0 top-0 origin-top-left" style={{width}}>{children}</div>
  </div>;
}
