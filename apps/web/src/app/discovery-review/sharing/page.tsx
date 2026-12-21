import {notFound} from 'next/navigation';
import {ArticleContent,ArticleCta,ArticleText} from '@/components/article-layout';
import {ArticleShare} from '@/components/articles/article-share';
import {StructuredDocument} from '@/components/articles/document-renderer';
import type {ArticleDocument} from '@/lib/articles/document';

export const metadata={title:'Local article sharing layout review',robots:{index:false,follow:false}};
const share=<ArticleShare title="Local layout fixture" url="https://www.learntm.ge/blog/meditatsia-uketesi-dzilistvis"/>;
const prose={type:'prose' as const,id:'copy',content:'A short final text block for checking article closing spacing.',format:'markdown' as const};
const research:ArticleDocument={version:1,sources:[],blocks:[{type:'research',id:'research',chartSide:'right',prose,visual:{type:'figure',id:'chart',asset:{kind:'static',path:'/images/meditation-eeg-comparison-en.svg'},alt:'Layout fixture',width:240,height:120,sourceIds:[]}}]};
const references:ArticleDocument={version:1,blocks:[prose],sources:[{id:'reference',title:'Local layout reference'}]};

/** Development-only fixtures use the real renderers without changing published content. */
export default function SharingLayoutReview(){
 if(process.env.NODE_ENV!=='development')notFound();
 return <main>
  <article data-sharing-fixture="reading"><h1 className="px-5 py-4">Narrow text layout</h1><ArticleContent sharing={share}><ArticleText><p>{prose.content}</p></ArticleText></ArticleContent><ArticleCta headingId="fixture-reading-cta"/></article>
  <article data-sharing-fixture="structured-reading"><h1 className="px-5 py-4">Structured text layout</h1><StructuredDocument document={{version:1,blocks:[prose],sources:[]}} sharing={share}/><ArticleCta headingId="fixture-structured-cta"/></article>
  <article data-sharing-fixture="research"><h1 className="px-5 py-4">Structured two-column layout</h1><StructuredDocument document={research} sharing={share}/><ArticleCta headingId="fixture-research-cta"/></article>
  <article data-sharing-fixture="references"><h1 className="px-5 py-4">Reference closing layout</h1><StructuredDocument document={references} sharing={share}/><ArticleCta headingId="fixture-references-cta"/></article>
  <article data-sharing-fixture="legacy" className="mx-auto max-w-4xl px-6"><h1 className="py-4">Nested legacy text layout</h1><ArticleContent sharing={share}><ArticleText><p>{prose.content}</p></ArticleText></ArticleContent></article>
 </main>;
}
