import type { CSSProperties } from 'react';
import { articleHeroOverlay } from '@/lib/articles/hero';
import hero from '@/app/(site)/stress-and-anxiety/stress-and-anxiety.module.css';
import benefitHero from '@/components/site/benefit-hero.module.css';
import styles from './article-hero.module.css';
import { MediaImage } from '../media-image';

/** Identical non-destructive hero rendering for published revisions and previews. */
export function ArticleHero({ image, alt, title, byline, crop = 'center', overlay, preview = false }: {
  image: string; alt: string; title: string; byline?: string; crop?: string;
  overlay?: number; preview?: boolean;
}) {
  const Heading = preview ? 'h3' : 'h1';
  const headingId = preview ? 'article-hero-preview-heading' : 'standard-article-heading';
  return <header aria-labelledby={headingId} data-standard-article-hero
    className={`${hero.hero} ${benefitHero.hero} ${benefitHero.benefits} ${preview ? styles.preview : ''}`}
    style={{ '--hero-shade': articleHeroOverlay(overlay) / 100 } as CSSProperties}>
    <MediaImage src={image} alt={alt} sizes="100vw" fetchPriority={preview ? undefined : 'high'} loading="eager" className={`${hero.photograph} ${styles.image}`}
      style={{ objectPosition: ['top', 'bottom'].includes(crop) ? crop : 'center' }} />
    <div className={styles.copy}>
      <Heading id={headingId} className={`${hero.heading} ${styles.heading}`}>{title}</Heading>
      {byline ? <p className={styles.byline}>{byline}</p> : null}
    </div>
  </header>;
}
