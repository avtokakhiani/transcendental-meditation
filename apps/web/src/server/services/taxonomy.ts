import { z } from 'zod';
import type { PrismaClient, Prisma } from '../../generated/prisma/client';
import { parseDiscovery, type Discovery } from '../../lib/seo/discovery';
import {enqueueIndexNow} from './indexnow';
type Tx = Prisma.TransactionClient;
export const categorySlug = z.string().trim().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const categoryInput = z.object({ name:z.string().trim().min(1).max(150),slug:categorySlug,description:z.string().trim().max(2000).nullable(),position:z.number().int().min(0).max(10000),isActive:z.boolean(),isPublic:z.boolean(),noindex:z.boolean(),seoTitle:z.string().trim().max(300).nullable(),seoDescription:z.string().trim().max(2000).nullable() });
export const normalizeTag = (name:string) => name.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ka');
export class TaxonomyConflict extends Error {}
export async function saveCategory(db:PrismaClient,id:string|undefined,version:number,input:z.infer<typeof categoryInput>) {
  const data=categoryInput.parse(input);if(data.isPublic&&(!data.isActive||!data.noindex&&!data.description))throw new Error('საჯარო კატეგორიას სჭირდება აქტიური სტატუსი და აღწერა.');
  return db.$transaction(async tx=>{
    // One namespace lock order protects current slugs and all historical aliases.
    await tx.$queryRaw`SELECT [id] FROM [article_categories] WITH (UPDLOCK,HOLDLOCK) ORDER BY [id]`;
    await tx.$queryRaw`SELECT [slug] FROM [article_category_aliases] WITH (UPDLOCK,HOLDLOCK) ORDER BY [slug]`;
    const old=id?await tx.articleCategory.findUniqueOrThrow({where:{id}}):null;
    if((old?.version??0)!==version)throw new TaxonomyConflict('კატეგორია სხვა ფანჯარაში შეიცვალა.');
    if(data.isActive&&await tx.articleCategory.findFirst({where:{name:data.name,isActive:true,...(id?{id:{not:id}}:{})}}))throw new Error('ეს კატეგორია უკვე არსებობს.');
    const occupied=await tx.articleCategory.findUnique({where:{slug:data.slug}}),alias=await tx.articleCategoryAlias.findUnique({where:{slug:data.slug}});
    if(occupied&&occupied.id!==id||alias&&alias.categoryId!==id)throw new Error('მისამართი უკვე გამოიყენება.');
    if(alias)await tx.articleCategoryAlias.delete({where:{slug:alias.slug}});
    if(old&&old.slug!==data.slug)await tx.articleCategoryAlias.upsert({where:{slug:old.slug},create:{slug:old.slug,categoryId:old.id},update:{categoryId:old.id}});
    const changed=old&&Object.entries(data).some(([key,value])=>old[key as keyof typeof old]!==value);
    const row=old?await tx.articleCategory.update({where:{id:old.id},data:{...data,version:{increment:1},...(changed?{publicModifiedAt:new Date()}:{})}}):await tx.articleCategory.create({data});
    if(changed&&(old?.isPublic||row.isPublic))await enqueueIndexNow(tx,['/blog',...(old?.isPublic&&!old.noindex?['/blog/category/'+old.slug]:[]),...(row.isPublic&&!row.noindex?['/blog/category/'+row.slug]:[])]);
    return row;
  });
}
export async function resolveTagIds(tx:Pick<Tx,'editorialTag'>,ids:readonly string[]) {
  const resolved=new Set<string>();for(const initial of ids){let id=initial;const visited=new Set<string>();for(let n=0;n<32;n++){if(visited.has(id))throw new Error('Tag merge cycle');visited.add(id);const tag=await tx.editorialTag.findUnique({where:{id}});if(!tag)break;if(!tag.mergedIntoId){resolved.add(tag.id);break;}id=tag.mergedIntoId;if(n===31)throw new Error('Tag merge depth');}}return [...resolved];
}
export async function createTag(db:PrismaClient,name:string){const label=z.string().trim().min(1).max(120).parse(name).normalize('NFKC').replace(/\s+/g,' '),normalized=normalizeTag(label);const row=await db.editorialTag.upsert({where:{normalized},create:{name:label,normalized},update:{}});if(row.mergedIntoId){const [id]=await resolveTagIds(db,[row.id]);return db.editorialTag.findUniqueOrThrow({where:{id}})}return row;}
export async function editTag(db:PrismaClient,id:string,version:number,name:string,mergeInto?:string){return db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT [id] FROM [editorial_tags] WITH (UPDLOCK,HOLDLOCK) ORDER BY [id]`;
  const tag=await tx.editorialTag.findUniqueOrThrow({where:{id}});if(tag.version!==version)throw new TaxonomyConflict('ტეგი სხვა ფანჯარაში შეიცვალა.');
  if(mergeInto){const [target]=await resolveTagIds(tx,[mergeInto]);if(target===id||tag.mergedIntoId)throw new Error('შერწყმა დაუშვებელია.');return tx.editorialTag.update({where:{id},data:{mergedIntoId:target,version:{increment:1}}});}
  if(tag.mergedIntoId)throw new Error('შერწყმული ტეგი დაცულია.');const label=z.string().trim().min(1).max(120).parse(name);return tx.editorialTag.update({where:{id},data:{name:label,normalized:normalizeTag(label),version:{increment:1}}});
});}
/** Historical revisions stay immutable. Missing deleted tags resolve to no tag. */
export async function deleteTag(db:PrismaClient,id:string,version:number){return db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT [id] FROM [editorial_tags] WITH (UPDLOCK,HOLDLOCK) ORDER BY [id]`;
  const all=await tx.editorialTag.findMany();const tag=all.find(t=>t.id.toLowerCase()===id.toLowerCase());
  if(!tag)return {deletedIds:[id]};
  if(tag.version!==version)throw new TaxonomyConflict('ტეგი სხვა ფანჯარაში შეიცვალა.');
  const ids=new Set([tag.id]);let changed=true;
  while(changed){changed=false;for(const row of all)if(row.mergedIntoId&&ids.has(row.mergedIntoId)&&!ids.has(row.id)){ids.add(row.id);changed=true;}}
  await tx.editorialTag.deleteMany({where:{id:{in:[...ids]}}});
  return {deletedIds:[...ids]};
});}
export class DiscoveryValidation extends Error {
  constructor(message: string, readonly field: 'primaryCategoryId' | 'contributions') { super(message); }
}

export async function validateDiscovery(tx:Tx,value:Discovery|undefined,previous?:Discovery):Promise<Discovery|undefined>{
  if(!value)return undefined;const data=parseDiscovery(value);const categories=[...new Set([...(data.categoryIds??[]),...(data.primaryCategoryId?[data.primaryCategoryId]:[])])];
  if(categories.length&&!data.primaryCategoryId)throw new DiscoveryValidation('აირჩიეთ მთავარი კატეგორია.', 'primaryCategoryId');
  if(categories.length&&await tx.articleCategory.count({where:{id:{in:categories},OR:[{isActive:true},{id:{in:[...(previous?.categoryIds??[]),...(previous?.primaryCategoryId?[previous.primaryCategoryId]:[])]}}]}})!==categories.length)throw new DiscoveryValidation('კატეგორია აღარ არის აქტიური.', 'primaryCategoryId');
  const people=[...new Set((data.contributions??[]).map(c=>c.contributorId))];if(people.length&&await tx.contributor.count({where:{id:{in:people},isActive:true}})!==people.length)throw new DiscoveryValidation('ავტორის ჩანაწერი ვერ მოიძებნა.', 'contributions');
  return {...data,categoryIds:categories,tagIds:await resolveTagIds(tx,data.tagIds??[])};
}
