'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/server/auth';
import {prisma} from '@/server/db';
import {createTag,editTag,deleteTag,saveCategory,TaxonomyConflict} from '@/server/services/taxonomy';
export async function deleteEditorialTag(id:string,version?:number){
 await requireUser();z.uuid().parse(id);const current=await prisma.editorialTag.findUnique({where:{id}});
 if(!current)return{deletedIds:[id]};
 const result=await deleteTag(prisma,id,version??current.version);
 revalidatePath('/admin/taxonomy');revalidatePath('/blog','layout');return result;
}
export async function createEditorialTag(name:string){await requireUser();const row=await createTag(prisma,name);return{id:row.id,name:row.name};}
export async function manageTaxonomy(_state:{error:string|null;success?:string},form:FormData){
  await requireUser();const text=(key:string)=>String(form.get(key)??'').trim(),nullable=(key:string)=>text(key)||null;
  try{const action=text('action'),id=nullable('id')??undefined,version=z.coerce.number().int().nonnegative().parse(text('version'));
    if(action==='category')await saveCategory(prisma,id,version,{name:text('name'),slug:text('slug'),description:nullable('description'),position:Number(text('position')),isActive:form.has('isActive'),isPublic:form.has('isPublic'),noindex:!form.has('indexable'),seoTitle:nullable('seoTitle'),seoDescription:nullable('seoDescription')});
    else if(action==='retire'){if(!id)throw new Error();const row=await prisma.articleCategory.findUniqueOrThrow({where:{id}});await saveCategory(prisma,id,version,{...row,isActive:false,isPublic:false,noindex:true});}
    else if(action==='tag'){if(id)await editTag(prisma,id,version,text('name'),nullable('mergeInto')??undefined);else await createTag(prisma,text('name'));}
    else if(action==='contributor'){
      const data={name:z.string().min(1).max(201).parse(text('name')),teacherId:nullable('teacherId'),description:nullable('description'),publicUrl:nullable('publicUrl'),isActive:form.has('isActive')};
      if(data.teacherId){z.uuid().parse(data.teacherId);const teacher=await prisma.teacher.findUniqueOrThrow({where:{id:data.teacherId}});if(teacher.fullName!==data.name)throw new Error('მასწავლებლის სახელი უნდა ემთხვეოდეს მის ჩანაწერს.');data.publicUrl='/about#teacher-'+teacher.id;}
      if(data.publicUrl&&!data.teacherId){const u=new URL(data.publicUrl);if(u.protocol!=='https:'||u.username||u.password)throw new Error('გამოიყენეთ საჯარო HTTPS მისამართი.');}
      if(data.description&&data.description.length>2000)throw new Error();
      if(id){const updated=await prisma.contributor.updateMany({where:{id,version},data:{...data,version:{increment:1}}});if(updated.count!==1)throw new TaxonomyConflict('ჩანაწერი სხვა ფანჯარაში შეიცვალა.');}else await prisma.contributor.create({data});
    }else throw new Error();
    revalidatePath('/admin/taxonomy');revalidatePath('/blog','layout');return{error:null,success:'შენახულია.'};
  }catch(error){return{error:error instanceof TaxonomyConflict?error.message:error instanceof Error&&/^[ა-ჰ]/.test(error.message)?error.message:'ჩანაწერი ვერ შეინახა. შეამოწმეთ ველები და უნიკალური მისამართი/სახელი.'};}
}
