import type { ReactNode } from 'react';
import { prisma } from '@/server/db';
import { loadMediaImages } from '@/server/services/media';
import { MediaImageProvider } from './media-image';

export async function MediaScope({ sources, children }: { sources: (string | null | undefined)[]; children: ReactNode }) {
  const images = await loadMediaImages(prisma, sources);
  return <MediaImageProvider images={images}>{children}</MediaImageProvider>;
}
