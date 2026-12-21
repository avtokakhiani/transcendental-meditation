import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { externalLinkProps } from '@/lib/links';
import { MediaImage } from './media-image';

/**
 * Raw HTML in the source is escaped (react-markdown's default), so editor content can never
 * inject scripts. Images are lazy so long book pages stay cheap.
 */
export function Markdown({ source, className = '' }: { source: string; className?: string }) {
  return (
    <div className={`prose prose-tm max-w-none ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => <MediaImage src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" />,
          a: ({ href, children }) => {
            return (
              <a href={href} {...externalLinkProps(href)}>
                {children}
              </a>
            );
          },
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
