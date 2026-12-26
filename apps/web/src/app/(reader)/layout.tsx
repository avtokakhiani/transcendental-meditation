import type { ReactNode } from 'react';
import { PublicMediaImages } from '@/components/public-media-images';

export default function ReaderLayout({ children }: { children: ReactNode }) {
  return <PublicMediaImages>{children}</PublicMediaImages>;
}
