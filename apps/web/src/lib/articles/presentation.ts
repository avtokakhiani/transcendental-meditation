import type {ArticleSection} from '../../content/article-sections';
import type { MediaImageMetadata } from '../media-images';

export interface Article {
  slug: string;
  publishedAt: string;
  title: string;
  description: string;
  author: string;
  readingMinutes: number;
  category: string;
  image: { src: string; alt: string; manifest?: MediaImageMetadata } | null;
  sections?: readonly ArticleSection[];
}

