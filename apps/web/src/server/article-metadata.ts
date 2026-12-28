import type {PublishedArticle} from './services/published-articles';
import {contentMetadata} from './content-metadata';
import {CANONICAL_ORIGIN,type PublicContent} from '../lib/seo/public-content';
export function articleDescriptor(article:PublishedArticle):PublicContent {
  const r=article.revision,p=JSON.parse(r.presentation??'{}');
  return {path:'/blog/'+article.canonicalSlug,kind:'Article',title:r.seoTitle??r.title,
    description:r.seoDescription??r.excerpt??article.description,canonical:p.legacyMetadata?.canonical,
    noindex:p.discovery?.noindex===true,image:r.socialImageUrl??r.coverImageUrl,imageAlt:r.coverImageAlt??undefined,
    publishedAt:article.publishedAt,modifiedAt:article.modifiedAt,categoryIds:[...(article.categoryIds??[]),...(article.primaryCategoryId?[article.primaryCategoryId]:[])],categoryLabel:article.category,
    ...(article.author?{authors:[{name:article.author,...(article.authorIdentity ? {
      id: CANONICAL_ORIGIN+'/#person-'+article.authorIdentity.id, url:'/about#teacher-'+article.authorIdentity.teacherId,
    } : {})}]}:{})};
}
export function publishedArticleMetadata(article:PublishedArticle){return contentMetadata(articleDescriptor(article));}
