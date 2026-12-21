import type { ContentFormat } from '@tm/shared';
import { renderRichHtmlWithImages } from '@/server/sanitize';
import { loadMediaImages } from '@/server/services/media';
import { prisma } from '@/server/db';
import { MediaScope } from './media-scope';
import { Markdown } from './markdown';

/** Renders stored content in whichever format it was saved in. */
export async function RichContent({
  content,
  format,
  className = '',
}: {
  content: string;
  format: ContentFormat | string;
  className?: string;
}) {
  if (format === 'html') {
    return (
      <div
        className={`prose prose-tm rich-content max-w-none ${className}`}
        dangerouslySetInnerHTML={{ __html: renderRichHtmlWithImages(content, await loadMediaImages(prisma, [content])) }}
      />
    );
  }
  return <MediaScope sources={[content]}><Markdown source={content} className={className} /></MediaScope>;
}
