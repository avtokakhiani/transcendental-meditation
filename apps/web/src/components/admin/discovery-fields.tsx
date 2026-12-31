'use client';
import type { ReactNode } from 'react';
import {useEffect,useState,useRef} from 'react';
import type {Discovery} from '@/lib/seo/discovery';
import {createEditorialTag} from '@/app/admin/(panel)/taxonomy/actions';
import {inputClass,labelClass,secondaryButton} from './ui';
import {DeleteTagButton} from './delete-tag-button';
type Option={id:string;name:string};
type Controls = {
  taxonomy: ReactNode;
  indexing: ReactNode;
  contributors: ReactNode;
  categoryName: string;
};

export function DiscoveryFields({value={},onChange,categories=true,legacyCategory,onRemoveCategory,children}:{
 value?: Discovery;
 onChange?: (value: Discovery) => void;
 categories?: boolean;
 legacyCategory?: string | null;
 onRemoveCategory?: () => void;
 children?: (controls: Controls) => ReactNode;
}){
 const[local,setLocal]=useState(value),[options,setOptions]=useState<{categories:Option[];tags:Option[];contributors:Option[]}>({categories:[],tags:[],contributors:[]}),[search,setSearch]=useState(''),[error,setError]=useState('');const data=onChange?value:local;const latest=useRef(data);latest.current=data;
 useEffect(()=>{const abort=new AbortController();void fetch('/api/admin/editorial',{signal:abort.signal}).then(r=>r.ok?r.json():Promise.reject()).then(setOptions).catch(()=>{if(!abort.signal.aborted)setError('სარედაქციო სია ვერ ჩაიტვირთა. ჩანაწერის შენახვამდე განაახლეთ გვერდი.');});return()=>abort.abort();},[]);
 const update=(next:Discovery)=>{setLocal(next);onChange?.(next)};
 const toggle=(key:'categoryIds'|'tagIds',id:string)=>update({...data,[key]:(data[key]??[]).includes(id)?(data[key]??[]).filter(v=>v!==id):[...(data[key]??[]),id]});
 const setPrimary=(id:string|null)=>{
  // Changing the primary label keeps the old selection available as a secondary category.
  const ids=new Set(data.categoryIds);
  if(data.primaryCategoryId) ids.add(data.primaryCategoryId);
  if(id) ids.add(id);
  else {
   if(data.primaryCategoryId) ids.delete(data.primaryCategoryId);
   if(!ids.size) onRemoveCategory?.();
  }
  update({...data,primaryCategoryId:id,categoryIds:[...ids]});
 };
 const primary = data.primaryCategoryId;
 const existing = options.categories.find(c=>c.id===primary);
 const legacy = !primary && !data.categoryIds?.length && legacyCategory;
 const categoryName = existing?.name ?? (legacy || '');
 const indexing = <label className="flex gap-2 text-sm"><input type="checkbox" checked={data.noindex??false} onChange={e=>update({...data,noindex:e.target.checked})}/> საძიებო სისტემებიდან გამორიცხვა</label>;
 const taxonomy = categories ? <>
  <h2 className="text-lg text-plum-800">კატეგორიები და ტეგები</h2>
  <label className={labelClass}>მთავარი კატეგორია
    <select data-field="primaryCategoryId" value={primary ?? (legacy ? 'legacy' : '')} onChange={e=>setPrimary(e.target.value||null)} className={inputClass}>
      {legacy && <option value="legacy">შენარჩუნება: {legacy}</option>}
      {primary && !existing && <option value={primary}>არსებული კატეგორიის შენარჩუნება</option>}
      <option value="">{primary || legacy ? 'მთავარი კატეგორიის მოხსნა' : 'კატეგორიის გარეშე'}</option>
      {options.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  </label>
  <details><summary className="cursor-pointer text-sm text-plum-700">დამატებითი კატეგორიები</summary>{options.categories.map(c=><label key={c.id} className="mt-2 flex gap-2 text-sm"><input type="checkbox" disabled={data.primaryCategoryId===c.id} checked={(data.categoryIds??[]).includes(c.id)} onChange={()=>toggle('categoryIds',c.id)}/>{c.name}</label>)}</details><label className={labelClass}>ტეგების ძებნა<input value={search} onChange={e=>setSearch(e.target.value)} className={inputClass}/></label><div className="max-h-48 space-y-2 overflow-auto">{options.tags.filter(t=>t.name.toLocaleLowerCase('ka').includes(search.toLocaleLowerCase('ka'))).map(t=><div key={t.id} className="flex items-center gap-1"><label className="flex flex-1 gap-2 text-sm"><input type="checkbox" checked={(data.tagIds??[]).includes(t.id)} onChange={()=>toggle('tagIds',t.id)}/>{t.name}</label><DeleteTagButton id={t.id} name={t.name} onDeleted={ids=>{setOptions(o=>({...o,tags:o.tags.filter(tag=>!ids.some(id=>id.toLowerCase()===tag.id.toLowerCase()))}));update({...latest.current,tagIds:(latest.current.tagIds??[]).filter(id=>!ids.some(deleted=>deleted.toLowerCase()===id.toLowerCase()))});}}/></div>)}</div><button type="button" disabled={!search.trim()} className={secondaryButton} onClick={async()=>{try{const tag=await createEditorialTag(search);setOptions(o=>({...o,tags:o.tags.some(t=>t.id===tag.id)?o.tags:[...o.tags,tag]}));update({...latest.current,tagIds:[...new Set([...(latest.current.tagIds??[]),tag.id])]});setSearch('');setError('');}catch{setError('ტეგი ვერ შეიქმნა.');}}}>ტეგის დამატება</button>
 </> : null;
 const contributors = <>
  {(data.contributions??[]).map((c,index)=><div key={index} className="grid gap-2"><select data-field="contributions" aria-label="ავტორი ან მონაწილე" className={inputClass} value={c.contributorId} onChange={e=>update({...data,contributions:data.contributions?.map((old,i)=>i===index?{...old,contributorId:e.target.value}:old)})}><option value="">აირჩიეთ პირი</option>{options.contributors.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><select aria-label="როლი" className={inputClass} value={c.role} onChange={e=>update({...data,contributions:data.contributions?.map((old,i)=>i===index?{...old,role:e.target.value as typeof c.role}:old)})}>{[['author','ავტორი'],['translator','მთარგმნელი'],['editor','რედაქტორი'],['reviewer','მიმომხილველი']].map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><button type="button" className="text-left text-xs underline" onClick={()=>update({...data,contributions:data.contributions?.filter((_,i)=>i!==index)})}>ატრიბუციის მოხსნა</button></div>)}
  <button type="button" className={secondaryButton} disabled={!options.contributors.length} onClick={()=>update({...data,contributions:[...(data.contributions??[]),{contributorId:options.contributors[0]!.id,role:'author'}]})}>ავტორის / მონაწილის დამატება</button>
  <p className="text-xs leading-5 text-plum-500">მიუთითეთ დადასტურებული როლი. პირის დამატება: „კატეგორიები და ავტორები“.</p>
 </>;
 return <>
  <input type="hidden" name="discovery" value={JSON.stringify(data)}/>
  {error?<p role="alert" className="text-sm text-red-800">{error}</p>:null}
  {children ? children({taxonomy,indexing,contributors,categoryName}) : (
    <section className="space-y-4"><h2 className="text-lg text-plum-800">აღმოჩენა და ავტორები</h2>
      {indexing}{taxonomy}{contributors}
    </section>
  )}
 </>;
}
