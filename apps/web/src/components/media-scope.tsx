import type { ReactNode } from 'react';
import { prisma } from '@/server/db';
import { loadMediaImages } from '@/server/services/media';
import { MediaImageProvider } from './media-image';
import { PublicMediaImages } from './public-media-images';

export async function MediaScope({ sources, children }: { sources: (string | null | undefined)[]; children: ReactNode }) {
  const images = await loadMediaImages(prisma, sources);
  return <PublicMediaImages><MediaImageProvider images={images}>{children}</MediaImageProvider></PublicMediaImages>;
}
