import {ArticleShare} from '@/components/articles/article-share';
import {resolvedCanonical} from '@/lib/seo/public-content';
import {contentContributors} from '@/server/contributors';
import {contentMetadata} from '@/server/content-metadata';
import {ContentJsonLd} from '@/components/seo/content-jsonld';
import {articleDescriptor} from '@/server/article-metadata';
import {notFound,permanentRedirect} from 'next/navigation';
import type {Route} from 'next';
import {preload} from 'react-dom';
import {publicArticle} from '@/server/public-articles';
import {RevisionArticle} from '@/components/articles/document-renderer';
import {INTRODUCTION_SLUG} from '@/lib/articles/authoring';
import {ContributorAttribution} from '@/components/contributor-attribution';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata(props:Props) {

  const {slug}=await props.params,article=await publicArticle(slug);
  if(!article)return {};
  const metadata=contentMetadata(await contentContributors(articleDescriptor(article),JSON.parse(article.revision.presentation??'{}').discovery));
  return metadata;
}
export default async function ArticlePage(props:Props){

  const {slug}=await props.params,article=await publicArticle(slug);
  if(!article)notFound();
  if(article.isAlias)permanentRedirect(('/blog/'+article.canonicalSlug) as Route);
  if(article.slug===INTRODUCTION_SLUG){const first=article.document?.blocks[0];const image=first?.type==='preserved'?first.fields.f1:null;if(image)preload(image,{as:'image',fetchPriority:'high'});}
  const descriptor=articleDescriptor(article),canonical=new URL(resolvedCanonical(descriptor.path,descriptor.canonical));
  const shareUrl=canonical.origin+canonical.pathname;
  return <><ContentJsonLd content={descriptor} contributions={JSON.parse(article.revision.presentation??'{}').discovery}/><ContributorAttribution value={JSON.parse(article.revision.presentation??'{}').discovery}/><RevisionArticle revision={{...article.revision,editorialByline:article.author||null,category:article.category||null}} sharing={article.kind === 'article' && article.slug !== INTRODUCTION_SLUG ? <ArticleShare title={article.revision.title} url={shareUrl}/> : undefined}/></>;
}
