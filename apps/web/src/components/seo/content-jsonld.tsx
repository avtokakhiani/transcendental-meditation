import {contentGraph,jsonLdString} from '@/lib/seo/structured-data';
import type {PublicContent} from '@/lib/seo/public-content';
import {contentContributors} from '@/server/contributors';
import {publicCategories} from '@/server/public-taxonomy';
export async function ContentJsonLd({content,contributions}:{content:PublicContent;contributions?:unknown}){
 const enriched=await contentContributors(content,contributions);
 const collections=content.kind==='Article'?(await publicCategories()).filter(c=>content.categoryIds?.includes(c.id)||!content.categoryIds?.length&&c.name===content.categoryLabel).map(c=>({path:'/blog/category/'+c.slug,title:c.name})):undefined;
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdString(contentGraph({...enriched,collections}))}}/>;
}
