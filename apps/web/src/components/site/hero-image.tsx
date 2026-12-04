'use client';

import Image, { type ImageLoaderProps, type ImageProps } from 'next/image';
import { heroImages } from './hero-image-manifest';

function staticHeroLoader({ src, width, quality }: ImageLoaderProps) {
  const variants = heroImages[`${src}|${quality ?? 75}`]!;
  // Next also probes custom loaders at width 400 during development validation.
  const widths = Object.keys(variants).map(Number).sort((a, b) => a - b);
  const selected = widths.find(candidate => candidate >= width) ?? widths[widths.length - 1]!;
  return variants[selected]!.src;
}

/** Keep normal Next image handling for non-hero images and dynamic media. */
export default function HeroImage(props: ImageProps) {
  const { preload, priority, ...imageProps } = props;
  if (!preload && !priority) return <Image {...props} />;

  const prepared = typeof props.src === 'string' &&
    heroImages[`${props.src}|${Number(props.quality ?? 75)}`];
  return (
    <Image
      {...imageProps}
      loader={prepared ? staticHeroLoader : props.loader}
      loading="eager"
      fetchPriority="high"
    />
  );
}

