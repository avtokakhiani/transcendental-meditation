'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import styles from './carousel-controls.module.css';

export function CarouselControls({ active, labels, select, controls, label, loop = false }: {
  active: number; labels: readonly string[]; select: (index: number) => void;
  controls: string; label: string; loop?: boolean;
}) {
  return <div className={styles.controls} role="group" aria-label={label}>
    <button type="button" className={styles.arrow} aria-label="წინა ბარათი" aria-controls={controls} disabled={!loop && active === 0} onClick={() => select((active - 1 + labels.length) % labels.length)}><ArrowLeft aria-hidden="true" size={18} /></button>
    <div className={styles.positions}>
      {labels.map((name, index) => <button key={name} type="button" className={styles.position} aria-label={`${name} · ${index + 1} / ${labels.length}`} aria-current={index === active ? 'true' : undefined} aria-controls={controls} onClick={() => select(index)}><span /></button>)}
    </div>
    <button type="button" className={styles.arrow} aria-label="შემდეგი ბარათი" aria-controls={controls} disabled={!loop && active === labels.length - 1} onClick={() => select((active + 1) % labels.length)}><ArrowRight aria-hidden="true" size={18} /></button>
    <span className="sr-only" role="status">{labels[active]} · {active + 1} / {labels.length}</span>
  </div>;
}
