import type {PublishedArticle} from './published-articles';
type Category={id:string;name:string;isActive:boolean};
/** Resolve mutable taxonomy names without changing immutable published revisions. */
export function applyPublicCategories(articles:PublishedArticle[],categories:readonly Category[]){
  const active=categories.filter(c=>c.isActive);
  const byId=new Map(active.map(c=>[c.id.toLowerCase(),c]));
  for(const article of articles){
    const ids=[...new Set([...(article.categoryIds??[]),...(article.primaryCategoryId?[article.primaryCategoryId]:[])])];
    const matched=ids.map(id=>byId.get(id.toLowerCase())).filter((c):c is Category=>!!c);
    const primary=article.primaryCategoryId?byId.get(article.primaryCategoryId.toLowerCase()):undefined;
    const legacy=!ids.length?active.find(c=>c.name===article.category):undefined;
    article.categoryIds=[...new Set(matched.map(c=>c.id))];
    article.primaryCategoryId=primary?.id??matched[0]?.id??legacy?.id??null;
    article.category=primary?.name??matched[0]?.name??legacy?.name??'';
  }
  return articles;
}
