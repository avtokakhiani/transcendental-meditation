import type { HeroFocus } from '@/lib/articles/authoring';
import type { CSSProperties } from 'react';
import { articleHeroOverlay } from '@/lib/articles/hero';
import hero from '@/app/(site)/stress-and-anxiety/stress-and-anxiety.module.css';
import benefitHero from '@/components/site/benefit-hero.module.css';
import styles from './article-hero.module.css';
import { MediaImage } from '../media-image';

/** Identical non-destructive hero rendering for published revisions and previews. */
export function ArticleHero({ image, alt, title, focus, crop = 'center', overlay, preview, expanded }: {
  image: string; alt: string; title: string; focus?: HeroFocus; crop?: string;
  overlay?: number; preview?: keyof HeroFocus; expanded?: boolean;
}) {
  const Heading = preview ? 'h3' : 'h1';
  const headingId = preview ? 'article-hero-preview-' + preview + (expanded ? '-expanded' : '') : 'standard-article-heading';
  const position = (device: keyof HeroFocus) => {
    const point = focus?.[device];
    return point ? point.x + '% ' + point.y + '%' : ['top', 'bottom'].includes(crop) ? crop : 'center';
  };
  return <header data-preview={preview || undefined} aria-labelledby={headingId} data-standard-article-hero
    className={`${hero.hero} ${benefitHero.hero} ${benefitHero.benefits}`}
    style={{ '--hero-shade': articleHeroOverlay(overlay) / 100 } as CSSProperties}>
    <MediaImage src={image} alt={alt} sizes="100vw" fetchPriority={preview ? undefined : 'high'} loading="eager" className={`${hero.photograph} ${styles.image}`}
      style={{ '--desktop-focus': position('desktop'), '--mobile-focus': position('mobile') } as CSSProperties} />
    <div className={styles.copy}>
      <Heading id={headingId} className={`${hero.heading} ${styles.heading}`}>{title}</Heading>
    </div>
  </header>;
}
