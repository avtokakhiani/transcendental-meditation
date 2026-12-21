'use client';

import Image, { type ImageLoaderProps, type ImageProps } from 'next/image';
import { heroImages } from './hero-image-manifest';
import { staticImages } from './static-image-manifest';

function preparedVariants(src: string, quality = 75) {
  return heroImages[`${src}|${quality}`] ?? staticImages[src];
}

function staticHeroLoader({ src, width, quality }: ImageLoaderProps) {
  const variants = preparedVariants(src, quality)!;
  // Next also probes custom loaders at width 400 during development validation.
  const widths = Object.keys(variants).map(Number).sort((a, b) => a - b);
  const selected = widths.find(candidate => candidate >= width) ?? widths[widths.length - 1]!;
  return variants[selected]!.src;
}

/** Reuse prepared photographs at the existing responsive sizes and priority. */
export function PreparedStaticImage(props: ImageProps) {
  const prepared = typeof props.src === 'string' && preparedVariants(props.src, Number(props.quality ?? 75));
  if (!prepared || props.loader || props.unoptimized) return <Image {...props} />;
  if (props.preload || props.priority) {
    const { preload, priority, ...imageProps } = props;
    return <Image {...imageProps} loader={staticHeroLoader} loading="eager" fetchPriority="high" />;
  }
  return <Image {...props} loader={staticHeroLoader} />;
}

/** Keep the established high-priority behavior of public page heroes. */
export default function HeroImage(props: ImageProps) {
  const { preload, priority, ...imageProps } = props;
  if (!preload && !priority) return <PreparedStaticImage {...props} />;
  return (
    <PreparedStaticImage
      {...imageProps}
      loading="eager"
      fetchPriority="high"
    />
  );
}

