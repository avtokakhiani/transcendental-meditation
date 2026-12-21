import {cache} from 'react';
import {prisma} from './db';
import {publicArticleCatalog} from './public-articles';
import type {PublishedArticle} from './services/published-articles';
import {articleDescriptor} from './article-metadata';
import {isCanonicalContent} from '../lib/seo/public-content';
export function articleInCategory(article:PublishedArticle,category:{id:string;name:string}){
  return article.categoryIds?.some(id=>id.toLowerCase()===category.id.toLowerCase())
    ||article.primaryCategoryId?.toLowerCase()===category.id.toLowerCase()||!article.categoryIds?.length&&article.category===category.name;
}
export const publicCategories=cache(async()=>{
  const [categories,articles]=await Promise.all([prisma.articleCategory.findMany({where:{isActive:true,isPublic:true},orderBy:[{position:'asc'},{slug:'asc'}]}),publicArticleCatalog()]);
  return categories.flatMap(category => {
    const published = articles.filter(article => articleInCategory(article, category));
    if (!published.length) return [];
    return [{ ...category, noindex: category.noindex || !category.description ||
      !published.some(article => isCanonicalContent(articleDescriptor(article))) }];
  });
});
export async function resolvePublicCategory(slug:string){
  const categories=await publicCategories();const direct=categories.find(c=>c.slug===slug);if(direct)return{category:direct,isAlias:false};
  const alias=await prisma.articleCategoryAlias.findUnique({where:{slug}});const target=alias?categories.find(c=>c.id===alias.categoryId):null;return target?{category:target,isAlias:true}:null;
}
