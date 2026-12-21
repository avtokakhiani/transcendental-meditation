import type {ArticleSection} from '../../content/article-sections';
import type { ImageManifest } from '../media-images';

export interface Article {
  slug: string;
  publishedAt: string;
  title: string;
  description: string;
  author: string;
  readingMinutes: number;
  category: string;
  image: { src: string; alt: string; manifest?: ImageManifest } | null;
  sections?: readonly ArticleSection[];
}

