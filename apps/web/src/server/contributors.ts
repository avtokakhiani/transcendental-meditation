import {cache} from 'react';
import {prisma} from './db';
import {parseDiscovery} from '../lib/seo/discovery';
import {CANONICAL_ORIGIN,type PublicContent} from '../lib/seo/public-content';
export async function contentContributors(content:PublicContent,value:unknown):Promise<PublicContent>{
 const people=await resolveContributions(value);const selected=people.map(p=>({name:p.name,id:CANONICAL_ORIGIN+'/#person-'+p.id,url:p.url??undefined,role:p.role}));
 return{...content,authors:selected.some(p=>p.role==='author')?selected:[...(content.authors??[]),...selected]};
}
const loadContributions=cache(async(key:string)=>{
 const selected=parseDiscovery({contributions:JSON.parse(key)}).contributions??[];if(!selected.length)return[];
 const people=await prisma.contributor.findMany({where:{id:{in:selected.map(c=>c.contributorId)}}});
 return selected.flatMap(c=>{const p=people.find(p=>p.id===c.contributorId);return p?[{id:p.id,name:p.name,role:c.role,url:p.teacherId?'/about#teacher-'+p.teacherId:p.publicUrl,description:p.description}]:[];});
});
export async function resolveContributions(value:unknown){return loadContributions(JSON.stringify(parseDiscovery(value).contributions??[]));}
