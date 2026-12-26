import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { cloudflareImagesConfigured, cloudflareImagesForPublicPage } from '@/server/cloudflare-images';
import { CloudflareImageProvider } from './media-image';

/** Resolve the public host only for components that actually render uploaded media. */
export async function PublicMediaImages({ children }: { children: ReactNode }) {
  const enabled = cloudflareImagesConfigured() && cloudflareImagesForPublicPage(await headers());
  return <CloudflareImageProvider enabled={enabled}>{children}</CloudflareImageProvider>;
}
