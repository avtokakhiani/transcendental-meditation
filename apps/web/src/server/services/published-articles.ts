import {articleDocumentText} from '../../lib/articles/plain-text';
import type { Post, PostRevision, PrismaClient } from '../../generated/prisma/client.ts';
import { contentToText, excerpt as buildExcerpt, readingMinutes } from '@tm/shared';
import { parseArticleDocument, type ArticleDocument } from '../../lib/articles/document';
import {validatePublicationLayout} from '../../lib/articles/layout-contract';
import { validateRevisionBody } from '../../lib/articles/revision-contract';
import type { PostCard } from './posts';
import { ARTICLES_PER_PAGE, type ArticleListingPage } from '../../lib/articles/pagination';
import { loadMediaImages } from './media';
import { mediaId } from '../../lib/media-images';
import {resolvePublicTagSets} from './public-tag-resolution';
import {applyPublicCategories} from './public-category-resolution';
const teacherByline = 'ავთანდილ კახიანი';
const teacherNames = new Set([teacherByline, 'avtandil kakhiani']);
function matchesTeacher(name: string) {
  return teacherNames.has(name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase());
}

// Only resolve a whole byline against one existing, teacher-linked editorial identity.
// The stored revision and any explicitly assigned contributors remain authoritative.
async function resolvePublicBylines(db: PrismaClient, articles: PublishedArticle[]) {
  const matches = articles.filter(article => article.kind === 'article' && matchesTeacher(article.author));
  if (!matches.length) return;
  const people = await db.contributor.findMany({
    where: { isActive: true, teacherId: { not: null } },
    select: { id: true, name: true, teacherId: true },
  });
  const candidates = people.filter(person => matchesTeacher(person.name));
  const person = candidates[0];
  if (candidates.length !== 1 || !person?.teacherId) return;
  const teacher = await db.teacher.findUnique({ where: { id: person.teacherId }, select: { fullName: true } });
  if (!teacher || !matchesTeacher(teacher.fullName)) return;
  for (const article of matches) {
    article.author = teacherByline;
    article.authorIdentity = { id: person.id, teacherId: person.teacherId };
  }
}

async function resolvePublicDetails(db:PrismaClient,articles:PublishedArticle[]){
  await resolvePublicBylines(db, articles);
  return applyPublicCategories(articles,await db.articleCategory.findMany({select:{id:true,name:true,isActive:true}}));
}

export interface PublishedArticle {
  id: string; postId: string; slug: string; canonicalSlug: string; isAlias: boolean;
  kind: string; title: string; description: string; author: string; category: string;
  publishedAt: string; modifiedAt?: string | null; readingMinutes: number; image: {src: string; alt: string} | null;
  card: PostCard; revision: PostRevision; document: ArticleDocument | null;
  authorIdentity?: { id: string; teacherId: string };
  tagIds?:string[]; categoryIds?:string[]; primaryCategoryId?:string|null;
}
type Row = Pick<Post, 'id'|'slug'|'kind'|'status'|'publishedAt'|'publishedRevisionId'|'publishedRevisionPostId'> & {publicModifiedAt?: Date|null; publishedRevision: PostRevision | null};
const select = {id: true, slug: true, kind: true, status: true, publishedAt: true, publicModifiedAt:true, publishedRevisionId: true, publishedRevisionPostId: true, publishedRevision: true} as const;
const eligibility = (now: Date) => ({status: 'published', publishedAt: {not: null, lte: now}, publishedRevisionId: {not: null}});


/** No legacy column or draft pointer supplies editorial output. Invalid publication fails closed. */
export function validatedPublishedArticle(row: Row, now = new Date()): PublishedArticle | null {
  const revision = row.publishedRevision;
  if (row.status !== 'published' || !row.publishedAt || row.publishedAt > now || !revision || revision.id !== row.publishedRevisionId || revision.postId !== row.id || row.publishedRevisionPostId !== row.id) return null;
  try {
    const presentation=JSON.parse(revision.presentation??'{}');
    if(presentation.version!==1||presentation.legacyMetadata&&(!Array.isArray(presentation.legacyMetadata.meta)||presentation.legacyMetadata.meta.some((entry:{name:unknown})=>typeof entry.name!=='string')))return null;
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug))return null;
    validateRevisionBody({contentFormat: revision.contentFormat, content: revision.content, document: revision.document, documentVersion: revision.documentVersion});
    const document = revision.document ? parseArticleDocument(revision.document) : null;
    validatePublicationLayout(revision.layoutKey,document,row);
    if (!['article','evergreen'].includes(row.kind) || !revision.title.trim()) return null;
    const text = document ? articleDocumentText(document) : contentToText(revision.content, revision.contentFormat as 'html'|'markdown');
    const description = revision.excerpt ?? buildExcerpt(text, 180);
    const title = revision.cardTitle ?? revision.title, cardExcerpt = revision.cardExcerpt ?? description;
    const minutes = revision.readingMinutes ?? readingMinutes(text);
    const image = revision.coverImageUrl ? {src: revision.coverImageUrl, alt: revision.coverImageAlt ?? ''} : null;
    return {id: row.slug, postId: row.id, slug: row.slug, canonicalSlug: row.slug, isAlias: false, kind: row.kind,
      title, description: cardExcerpt, author: revision.editorialByline ?? '', category: revision.category ?? '', image,
      tagIds:presentation.discovery?.tagIds??[],categoryIds:presentation.discovery?.categoryIds??[],primaryCategoryId:presentation.discovery?.primaryCategoryId,
      publishedAt: row.publishedAt.toISOString(), modifiedAt:row.publicModifiedAt?.toISOString()??null, readingMinutes: minutes, revision, document,
      card: {id: row.slug, slug: row.slug, title, excerpt: cardExcerpt, coverImageUrl: revision.coverImageUrl, publishedAt: row.publishedAt, readingMinutes: minutes}};
  } catch { return null; }
}
export async function listPublishedArticles(db: PrismaClient, now = new Date()) {
  const rows = await db.post.findMany({where: {...eligibility(now), kind: 'article'}, select, orderBy: [{publishedAt:'desc'},{slug:'asc'}]});
  const articles=rows.map(row => validatedPublishedArticle(row,now)).filter((row): row is PublishedArticle => row !== null)
    .sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)||a.slug.localeCompare(b.slug));
  const tags = await resolvePublicTagSets(ids => db.editorialTag.findMany({where:{id:{in:ids}},select:{id:true,mergedIntoId:true}}),articles.map(article=>article.tagIds??[]));
  articles.forEach((article,index)=>{article.tagIds=tags[index]!;});
  return resolvePublicDetails(db,articles);
}
/** Evergreen educational routes are public, but deliberately absent from the blog feed. */
export async function listPublishedEvergreen(db:PrismaClient,now=new Date()){
 const rows=await db.post.findMany({where:{...eligibility(now),kind:'evergreen'},select,orderBy:{slug:'asc'}});
 return rows.map(row=>validatedPublishedArticle(row,now)).filter((row):row is PublishedArticle=>row!==null);
}
/** Bounded listing query; use the same published revision validation as article pages. */
export async function listPublishedArticlePage(db: PrismaClient, requestedPage = 1, now = new Date()): Promise<ArticleListingPage> {
  const where = { ...eligibility(now), kind: 'article', publishedRevisionPostId: { equals: db.post.fields.id } };
  const total = await db.post.count({ where });
  const pages = Math.max(1, Math.ceil(total / ARTICLES_PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.isSafeInteger(requestedPage) ? requestedPage : 1));
  const rows = await db.post.findMany({ where, select, orderBy: [{ publishedAt: 'desc' }, { slug: 'asc' }],
    skip: (page - 1) * ARTICLES_PER_PAGE, take: ARTICLES_PER_PAGE });
  const published=rows.map(row => validatedPublishedArticle(row, now)).filter((article): article is PublishedArticle => article !== null);
  const items = await articleListItems(db, await resolvePublicDetails(db, published));
  return { items, page, pages, total };
}

export async function articleListItems(db: PrismaClient, articles: PublishedArticle[]) {
  const items = articles
    .map(({ slug, publishedAt, title, description, author, readingMinutes, category, image }) =>
      ({ slug, publishedAt, title, description, author, readingMinutes, category, image }));
  const images = await loadMediaImages(db, items.map(item => item.image?.src));
  return items.map(item => ({ ...item, image: item.image ? { ...item.image, manifest: images[mediaId(item.image.src) ?? ''] } : null }));
}
export async function getPublishedArticle(db: PrismaClient, slug: string, now = new Date()): Promise<PublishedArticle|null> {
  const row = await db.post.findFirst({where: {...eligibility(now),slug},select});
  if (row) {const article=validatedPublishedArticle(row,now);if(article)await resolvePublicDetails(db,[article]);return article&&row.slug!==slug?{...article,isAlias:true}:article;}
  // Aliases never reveal the existence or target of a draft/unpublished/invalid article.
  const alias = await db.postSlugAlias.findUnique({where:{slug},select:{post:{select}}});
  if (!alias) return null;
  const article = validatedPublishedArticle(alias.post,now);
  if(article)await resolvePublicDetails(db,[article]);
  return article ? {...article,isAlias:true} : null;
}
export function relatedPublishedArticles(currentSlug: string, catalog: readonly PublishedArticle[]) {
  const current = catalog.find(article=>article.slug===currentSlug);
  if (!current) return [];
  const categories=(article:PublishedArticle)=>new Set([
    ...(article.categoryIds??[]),...(article.primaryCategoryId?[article.primaryCategoryId]:[]),
  ]);
  const currentCategories=categories(current);
  const matches=(article:PublishedArticle)=>({
    tags:[...new Set(article.tagIds??[])].filter(id=>current.tagIds?.includes(id)).length,
    categories:[...categories(article)].filter(id=>currentCategories.has(id)).length
      || Number(Boolean((!currentCategories.size||!categories(article).size)&&current.category&&article.category===current.category)),
  });
  const ranked=catalog.filter(article=>article.slug!==currentSlug&&article.postId!==current.postId
    &&(article.canonicalSlug||article.slug)!==(current.canonicalSlug||current.slug)).map(article=>({article,...matches(article)}))
    .sort((a,b)=>b.tags-a.tags||b.categories-a.categories
      ||Date.parse(b.article.publishedAt)-Date.parse(a.article.publishedAt)||a.article.slug.localeCompare(b.article.slug));
  const posts=new Set<string>(),slugs=new Set<string>();
  return ranked.filter(({article})=>{
    const slug=article.canonicalSlug||article.slug;
    if(posts.has(article.postId)||slugs.has(slug))return false;
    posts.add(article.postId);slugs.add(slug);return true;
  }).map(({article})=>article);
}
