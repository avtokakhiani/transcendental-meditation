import {prisma} from './db';
import {publicArticleCatalog} from './public-articles';
import {publicCategories} from './public-taxonomy';
import {listPublishedBooks,getPublishedChapter,type BookDetail} from './services/books';
import {articleDescriptor} from './article-metadata';
import {listPublishedEvergreen} from './services/published-articles';
import {bookDescriptor} from './book-metadata';
import {staticDescriptor} from '../lib/seo/static-content';
import {PUBLIC_LANDINGS,isCanonicalContent,type PublicContent} from '../lib/seo/public-content';
export async function publicInventory():Promise<PublicContent[]>{
 const result:PublicContent[]=PUBLIC_LANDINGS.flatMap(p=>{const c=staticDescriptor(p||'/');return c?[c]:[]});
 const articles=await publicArticleCatalog();result.push(...articles.map(articleDescriptor),...(await listPublishedEvergreen(prisma)).map(articleDescriptor));
 const categories=await publicCategories();result.push(...categories.map(categoryDescriptor));
 const books=await listPublishedBooks(prisma) as BookDetail[];
 for(const book of books){result.push(bookDescriptor(book));for(const number of book.pageNumbers){const chapter=await getPublishedChapter(prisma,book.slug,number,book);if(chapter)result.push(bookDescriptor(book,chapter.selected));}}
 return [...new Map(result.filter(isCanonicalContent).map(c=>[c.path,c])).values()];
}
export function categoryDescriptor(c:{slug:string;name:string;description:string|null;seoTitle:string|null;seoDescription:string|null;noindex:boolean;publicModifiedAt:Date|null}):PublicContent{return{path:'/blog/category/'+c.slug,title:c.seoTitle??c.name,description:c.seoDescription??c.description??'',kind:'CollectionPage',noindex:c.noindex,modifiedAt:c.publicModifiedAt?.toISOString()};}
