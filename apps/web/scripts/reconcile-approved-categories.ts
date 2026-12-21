import assert from 'node:assert/strict';
import {createPrismaClient} from '../src/server/sql-client.mjs';
import {sqlConfig} from '../src/server/sql-config.mjs';
import {APPROVED_CATEGORIES} from './approved-categories';
/** Reviewed local reconciliation. Production data changes require separate approval. */
async function main(){
 if(!process.env.DATABASE_URL)process.loadEnvFile('.env');
 assert(['localhost','127.0.0.1'].includes(sqlConfig(process.env.DATABASE_URL).server??''),'Local database only');
 const db=createPrismaClient();try{
 const result=await db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT [id] FROM [article_categories] WITH (UPDLOCK,HOLDLOCK) ORDER BY [id]`;
  const before=await tx.post.count(),rows=await tx.articleCategory.findMany({orderBy:{id:'asc'}}),kept:string[]=[];
  for(const [position,definition]of APPROVED_CATEGORIES.entries()){
   const existing=rows.find(c=>c.name===definition.name);
   const data={name:definition.name,position,isActive:true,isPublic:true,noindex:existing?.description?existing.noindex:true};
   const row=existing?await tx.articleCategory.update({where:{id:existing.id},data:{...data,version:{increment:1}}})
    :await tx.articleCategory.create({data:{...data,slug:definition.slug}});
   kept.push(row.id);
  }
  await tx.articleCategory.updateMany({where:{id:{notIn:kept},OR:[{isActive:true},{isPublic:true}]},data:{isActive:false,isPublic:false,noindex:true,version:{increment:1}}});
  assert.equal(await tx.post.count(),before);return{approved:APPROVED_CATEGORIES.map(c=>c.name),articlesPreserved:before};
 });console.log(JSON.stringify(result));
 }finally{await db.$disconnect()}
}main().catch(()=>{console.error('Category reconciliation stopped; transaction rolled back.');process.exitCode=1});
