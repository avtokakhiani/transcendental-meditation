'use client';
import { useEffect, useRef } from 'react';

const MESSAGE = 'შეუნახავი ცვლილებები დაიკარგება. გავაგრძელოთ?';
/** Book-only guard; includes hidden rich-text/cover updates without changing shared editors. */
export function useBookUnsavedChanges() {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(()=>{
    const form=ref.current;if(!form)return;
    let dirty=false,guard=false;
    const mark=()=>{if(!dirty){dirty=true;guard=true;history.pushState({...history.state,bookDraftGuard:true},'',location.href);}};
    const input=(event:Event)=>{if((event.target as HTMLInputElement).name!=='revisionId')mark();};
    const observer=new MutationObserver(records=>{if(records.some(record=>(record.target as HTMLInputElement).type==='hidden'&&['content','contentFormat','coverImageUrl'].includes((record.target as HTMLInputElement).name)))mark();});
    observer.observe(form,{subtree:true,attributes:true,attributeFilter:['value']});
    const unload=(event:BeforeUnloadEvent)=>{if(dirty){event.preventDefault();event.returnValue='';}};
    const click=(event:MouseEvent)=>{
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null;
      if(!dirty||!link||link.closest('[contenteditable="true"]')||link.target==='_blank'||link.hasAttribute('download')||event.ctrlKey||event.metaKey||event.shiftKey||link.href===location.href||link.getAttribute('href')?.startsWith('#'))return;
      if(!confirm(MESSAGE)){event.preventDefault();event.stopImmediatePropagation();}else dirty=false;
    };
    const pop=()=>{if(!dirty||!guard)return;guard=false;if(confirm(MESSAGE)){dirty=false;history.back();}else{guard=true;history.pushState({...history.state,bookDraftGuard:true},'',location.href);}};
    const submit=(event:SubmitEvent)=>{const intent=(event.submitter as HTMLButtonElement|null)?.value;
      if(dirty&&['restore','alias','unpublish'].includes(intent??'')&&!confirm(MESSAGE)){event.preventDefault();event.stopImmediatePropagation();}
    };
    form.addEventListener('input',input);form.addEventListener('change',input);form.addEventListener('submit',submit,true);
    window.addEventListener('beforeunload',unload);window.addEventListener('popstate',pop);document.addEventListener('click',click,true);
    return()=>{observer.disconnect();form.removeEventListener('input',input);form.removeEventListener('change',input);form.removeEventListener('submit',submit,true);window.removeEventListener('beforeunload',unload);window.removeEventListener('popstate',pop);document.removeEventListener('click',click,true);};
  },[]);
  return ref;
}
