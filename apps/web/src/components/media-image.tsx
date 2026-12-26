'use client';

import { createContext, useContext, useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { preload } from 'react-dom';
import type { ImageProps } from 'next/image';
import { PreparedStaticImage } from './site/hero-image';
import { mediaId, mediaImageAttributes, type MediaImageMetadata, type MediaImages } from '@/lib/media-images';

const Images = createContext<MediaImages>({});
const CloudflareImages = createContext<boolean | undefined>(undefined);
export function MediaImageProvider({ images, children }: { images: MediaImages; children: ReactNode }) {
  return <Images.Provider value={images}>{children}</Images.Provider>;
}

/** Image scopes share a listener for server-rendered and progressively inserted rich HTML. */
export function CloudflareImageProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const parent = useContext(CloudflareImages);
  useEffect(() => {
    if (parent !== undefined) return;
    function restore(element: HTMLImageElement) {
      const original = element.dataset.originalSrc;
      if (!original || !mediaId(original)) return;
      delete element.dataset.originalSrc;
      restoreOriginal(element, original);
    }
    function onError(event: Event) {
      if (event.target instanceof HTMLImageElement) restore(event.target);
    }
    document.addEventListener('error', onError, true);
    // An eager image may have failed before React hydrated the page.
    document.querySelectorAll<HTMLImageElement>('img[data-original-src]').forEach(element => {
      if (element.complete && !element.naturalWidth) restore(element);
    });
    return () => document.removeEventListener('error', onError, true);
  }, [parent]);
  return <CloudflareImages.Provider value={enabled}>{children}</CloudflareImages.Provider>;
}

/** Prepared public photographs reuse static files; uploaded media uses its own manifest. */
export function EditorialImage({ fill, preload: eager, priority, quality: _quality, loader: _loader, unoptimized: _unoptimized, placeholder: _placeholder, blurDataURL: _blur, ...props }: ImageProps) {
  if (typeof props.src !== 'string' || !mediaId(props.src)) return <PreparedStaticImage {...props} fill={fill} preload={eager} priority={priority} quality={_quality} loader={_loader} unoptimized={_unoptimized} placeholder={_placeholder} blurDataURL={_blur} />;
  return <MediaImage {...props} src={props.src} width={fill ? undefined : Number(props.width) || undefined} height={fill ? undefined : Number(props.height) || undefined}
    loading={eager || priority ? 'eager' : props.loading ?? 'lazy'} fetchPriority={eager || priority ? 'high' : props.fetchPriority}
    style={{ ...(fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const : {}), ...props.style }} />;
}

/** Server-seeded metadata means the first HTML already contains srcset; no client fetch/encoding. */
export function MediaImage({ image, sizes, onError, ...props }: ImgHTMLAttributes<HTMLImageElement> & { image?: MediaImageMetadata }) {
  const images = useContext(Images);
  const edgeEnabled = useContext(CloudflareImages) ?? false;
  const elementRef = useRef<HTMLImageElement>(null);
  const [failedSource, setFailedSource] = useState<string>();
  const src = typeof props.src === 'string' ? props.src : undefined;
  const resolved = image ?? images[mediaId(src) ?? ''];
  const attributes = src ? mediaImageAttributes(src, resolved, sizes, edgeEnabled) : {};
  const optimized = attributes.src !== undefined && failedSource !== src;
  useEffect(() => {
    const element = elementRef.current;
    if (optimized && element?.complete && !element.naturalWidth) {
      restoreOriginal(element, src);
      setFailedSource(src);
    }
  }, [src, optimized, attributes.src, attributes.srcSet]);
  if (optimized && attributes.src && props.fetchPriority === 'high') preload(attributes.src, { as: 'image', imageSrcSet: attributes.srcSet, imageSizes: attributes.sizes, fetchPriority: 'high' });
  return <img ref={elementRef} decoding="async" {...attributes} {...props} onError={event => {
    onError?.(event);
    if (optimized) {
      restoreOriginal(event.currentTarget, src);
      setFailedSource(src);
    }
  }} src={optimized ? attributes.src : props.src} srcSet={optimized ? attributes.srcSet : failedSource === src && src ? undefined : props.srcSet}
    sizes={optimized ? attributes.sizes : sizes} />;
}

function restoreOriginal(element: HTMLImageElement, src?: string) {
  if (src && mediaId(src) && element.getAttribute('src') !== src) {
    element.removeAttribute('srcset');
    element.removeAttribute('sizes');
    element.src = src;
  }
}
