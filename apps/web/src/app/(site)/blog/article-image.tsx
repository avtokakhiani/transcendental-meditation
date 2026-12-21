import { PreparedStaticImage as Image } from '@/components/site/hero-image';
import { ImageIcon } from 'lucide-react';
import type { Article } from '@/lib/articles/presentation';
import styles from './latest-articles.module.css';
import { MediaImage } from '@/components/media-image';
import { mediaId } from '@/lib/media-images';

export function ArticleImage({ image }: { image: Article['image'] }) {
  if (image) {
    if (image.manifest || mediaId(image.src)) return <MediaImage src={image.src} image={image.manifest} alt={image.alt} loading="lazy"
      sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 767px) calc(100vw - 48px), (max-width: 1023px) 200px, 240px"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} className={styles.image} />;
    return <Image src={image.src} alt={image.alt} fill sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 767px) calc(100vw - 48px), (max-width: 1023px) 200px, 240px" className={styles.image} />;
  }

  return (
    <span className={styles.placeholder} role="img" aria-label="სტატიის ფოტოს ადგილი">
      <ImageIcon aria-hidden="true" size={28} strokeWidth={1} />
      <span>ფოტო დაემატება</span>
    </span>
  );
}
