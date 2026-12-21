'use client';
import {useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {deleteEditorialTag} from '@/app/admin/(panel)/taxonomy/actions';
export function DeleteTagButton({id,name,version,onDeleted}:{id:string;name:string;version?:number;onDeleted?:(ids:string[])=>void}){
 const router=useRouter(),[pending,start]=useTransition(),[error,setError]=useState('');
 return <><button type="button" disabled={pending} aria-label={`ტეგის სამუდამოდ წაშლა: ${name}`} title="ტეგის სამუდამოდ წაშლა"
 className="inline-flex size-7 shrink-0 items-center justify-center rounded text-base text-plum-500 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-plum-700 disabled:opacity-50"
 onClick={()=>{if(!window.confirm(`სამუდამოდ წაიშალოს ტეგი „${name}“? სტატიები არ წაიშლება. ამ მოქმედების გაუქმება შეუძლებელია.`))return;start(async()=>{try{const result=await deleteEditorialTag(id,version);onDeleted?.(result.deletedIds);setError('');router.refresh();}catch{setError('ტეგი ვერ წაიშალა. განაახლეთ გვერდი და სცადეთ ხელახლა.');}});}}>×</button>{error&&<span role="alert" className="text-xs text-red-800">{error}</span>}</>;
}
