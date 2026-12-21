'use client';

import { createContext, useContext, useEffect, useRef, type ImgHTMLAttributes, type ReactNode } from 'react';
import { preload } from 'react-dom';
import type { ImageProps } from 'next/image';
import { PreparedStaticImage } from './site/hero-image';
import { mediaId, mediaImageAttributes, type ImageManifest, type MediaImages } from '@/lib/media-images';

const Images = createContext<MediaImages>({});
export function MediaImageProvider({ images, children }: { images: MediaImages; children: ReactNode }) {
  return <Images.Provider value={images}>{children}</Images.Provider>;
}

/** Prepared public photographs reuse static files; uploaded media uses its own manifest. */
export function EditorialImage({ fill, preload: eager, priority, quality: _quality, loader: _loader, unoptimized: _unoptimized, placeholder: _placeholder, blurDataURL: _blur, ...props }: ImageProps) {
  if (typeof props.src !== 'string' || !mediaId(props.src)) return <PreparedStaticImage {...props} fill={fill} preload={eager} priority={priority} quality={_quality} loader={_loader} unoptimized={_unoptimized} placeholder={_placeholder} blurDataURL={_blur} />;
  return <MediaImage {...props} src={props.src} width={fill ? undefined : Number(props.width) || undefined} height={fill ? undefined : Number(props.height) || undefined}
    loading={eager || priority ? 'eager' : props.loading ?? 'lazy'} fetchPriority={eager || priority ? 'high' : props.fetchPriority}
    style={{ ...(fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const : {}), ...props.style }} />;
}

/** Server-seeded metadata means the first HTML already contains srcset; no client fetch/encoding. */
export function MediaImage({ image, sizes, onError, ...props }: ImgHTMLAttributes<HTMLImageElement> & { image?: ImageManifest }) {
  const images = useContext(Images);
  const elementRef = useRef<HTMLImageElement>(null);
  const src = typeof props.src === 'string' ? props.src : undefined;
  const resolved = image ?? images[mediaId(src) ?? ''];
  const attributes = src ? mediaImageAttributes(src, resolved, sizes) : {};
  useEffect(() => {
    const element = elementRef.current;
    if (element?.complete && !element.naturalWidth) restoreOriginal(element, src);
  }, [src, attributes.src, attributes.srcSet]);
  if (attributes.src && props.fetchPriority === 'high') preload(attributes.src, { as: 'image', imageSrcSet: attributes.srcSet, imageSizes: attributes.sizes, fetchPriority: 'high' });
  return <img ref={elementRef} decoding="async" {...attributes} {...props} onError={event => {
    onError?.(event);
    restoreOriginal(event.currentTarget, src);
  }} src={attributes.src ?? props.src} srcSet={attributes.srcSet ?? props.srcSet}
    sizes={attributes.sizes ?? sizes} />;
}

function restoreOriginal(element: HTMLImageElement, src?: string) {
  if (src && mediaId(src) && element.getAttribute('src') !== src) {
    element.removeAttribute('srcset'); element.src = src;
  }
}
