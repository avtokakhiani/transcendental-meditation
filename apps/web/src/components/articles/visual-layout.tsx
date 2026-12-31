import type { CSSProperties, ReactNode } from 'react';
import type { ArticleDocument } from '@/lib/articles/document';
import researchLayout from '../research-layout.module.css';
import styles from './document-renderer.module.css';

type Block = ArticleDocument['blocks'][number];
export function VisualFrame({ block, children, sources }: {
  block: Extract<Block, {type:'component'|'figure'}>;
  children: ReactNode;
  sources?: ReactNode;
}) {
  const align = block.align ?? 'center';
  const alignment = align === 'left' ? styles.left : align === 'right' ? styles.right : align === 'wrap-left' ? styles.wrapLeft : align === 'wrap-right' ? styles.wrapRight : '';
  const description = block.type === 'component' && block.summary?.trim();
  return <figure aria-describedby={description ? 'description-' + block.id : undefined} id={block.id} className={`${styles.figure} ${alignment}`} style={{ '--visual-scale': (block.widthPercent ?? 100) / 100 } as CSSProperties}>{children}{description && <span id={'description-' + block.id} className="sr-only">{description}</span>}{block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}{sources}</figure>;
}
export function hasCopy(content: string) {
  return /<img\b|<hr\b|<table\b/i.test(content) || Boolean(content.replace(/<[^>]+>|&nbsp;|\s/g, ''));
}

export function ResearchLayout({block, copy, visual}: {
  block: Extract<Block, {type:'research'}>;
  copy: ReactNode;
  visual: ReactNode;
}) {
  if (!hasCopy(block.prose.content)) return visual;
  return <section id={block.id} data-align-visual={block.verticalAlign ?? 'top'}
    className={`${researchLayout.layout} ${styles.research} ${block.chartSide === 'left' ? styles.chartLeft : ''}`}>
    {copy}{visual}
  </section>;
}
