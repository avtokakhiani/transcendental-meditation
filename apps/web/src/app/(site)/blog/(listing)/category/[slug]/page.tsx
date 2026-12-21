import {ContentJsonLd} from '@/components/seo/content-jsonld';
import {categoryDescriptor} from '@/server/public-inventory';
import {notFound,permanentRedirect} from 'next/navigation';
import {publicArticleCatalog} from '@/server/public-articles';
import {articleInCategory,resolvePublicCategory} from '@/server/public-taxonomy';
import {contentMetadata} from '@/server/content-metadata';
import { prisma } from '@/server/db';
import { articleListItems } from '@/server/services/published-articles';
import { LatestArticles } from '../../../latest-articles';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const result=await resolvePublicCategory((await params).slug);if(!result)return{};const c=result.category;return contentMetadata({path:'/blog/category/'+c.slug,kind:'CollectionPage',title:c.seoTitle??c.name,description:c.seoDescription??c.description??'',noindex:c.noindex,modifiedAt:c.publicModifiedAt?.toISOString()});}
export default async function CategoryPage({ params }: Props) {
  const result = await resolvePublicCategory((await params).slug);
  if (!result) notFound();
  const { category } = result;
  if (result.isAlias) permanentRedirect(`/blog/category/${category.slug}` as never);

  const articles = (await publicArticleCatalog()).filter(article => articleInCategory(article, category));
  const items = await articleListItems(prisma, articles);
  return (
    <>
      <ContentJsonLd content={categoryDescriptor(category)} />
      {category.description && <p className="sr-only">{category.description}</p>}
      <LatestArticles category={category.slug} initial={{ items, page: 1, pages: 1, total: items.length }} />
    </>
  );
}
