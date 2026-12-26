/** Enhances server-rendered chapter sheets. The server remains the HTML sanitizer. */
export function progressiveChapters(root:HTMLElement,slug:string,numbers:readonly number[],onChange:()=>void){
 const abort=new AbortController(),pending=new Set<number>();let disposed=false;const template=root.querySelector<HTMLElement>('[data-reader-page]:not([data-reader-placeholder])');if(!template)return()=>{};
 const sheetClass=template.className;
 let navigationTarget: HTMLElement | null = null;
 const position=(n:number)=>numbers.indexOf(n);
 function anchor(){return Array.from(root.querySelectorAll<HTMLElement>('[data-reader-page]')).find(e=>e.getBoundingClientRect().bottom>80)}
 function mutate(change:()=>void) {
   const a = navigationTarget ?? anchor();
   const before = a?.getBoundingClientRect().top;
   change();
   if (a?.isConnected && before !== undefined) {
     const delta = a.getBoundingClientRect().top - before;
     if (Math.abs(delta) > 1) {
       // Layout corrections must be immediate. A pending TOC jump still owns its destination.
       if (navigationTarget === a) a.scrollIntoView({ block: 'start', behavior: 'instant' });
       else window.scrollBy({ top: delta, behavior: 'instant' });
     }
   }
   onChange();
 }
 function ensure(n:number){let el=document.getElementById('page-'+n);if(el)return el;el=document.createElement('section');el.id='page-'+n;el.dataset.readerPage=String(n);el.dataset.readerPlaceholder='true';el.className=sheetClass;el.style.setProperty('--reader-placeholder-height','160px');const link=document.createElement('a');link.href=`/books/${slug}/${n}`;link.textContent='თავის ჩატვირთვა';link.className='font-sans text-sm underline';el.append(link);const next=Array.from(root.children).find(e=>position(Number((e as HTMLElement).dataset.readerPage))>position(n));root.insertBefore(el,next??null);observer.observe(el);return el;}
 function neighbors(n:number){const i=position(n);for(const target of[numbers[i-1],numbers[i+1]])if(target!==undefined)ensure(target);}
 async function load(n:number){const el=document.getElementById('page-'+n);if(!el||!el.dataset.readerPlaceholder||pending.has(n)||disposed)return;pending.add(n);
  try{const r=await fetch(`/api/books/${slug}/chapters/${n}`,{signal:abort.signal,cache:'no-store'});if(!r.ok)throw new Error();const chapter=await r.json();if(chapter.number!==n||typeof chapter.html!=='string'||chapter.html.length>1_500_000)throw new Error();if(disposed)return;
   mutate(()=>{el.replaceChildren();el.style.removeProperty('--reader-placeholder-height');delete el.dataset.readerPlaceholder;el.dataset.bookContent='';if(chapter.title!==null){const h=document.createElement('h2');h.className='mb-10 text-center font-sans text-3xl leading-snug font-light';h.textContent=chapter.title;el.append(h);}const content=document.createElement('div');content.className='prose prose-tm max-w-none reader-text'+(chapter.format==='markdown'?'':' rich-content');content.innerHTML=chapter.html;el.append(content);const footer=document.createElement('p');footer.className='mt-12 text-center font-sans text-xs text-[var(--reader-muted)]';footer.textContent=String(position(n)+1);el.append(footer);
    if (chapter.isBookEnd === true && n === numbers.at(-1)) {
      const end = document.createElement('p');
      end.className = 'mt-12 text-center font-serif text-lg text-[var(--reader-muted)]';
      end.textContent = 'დასასრული ✦';
      el.append(end);
    }
    neighbors(n);});
  }catch{if(!disposed){el.dataset.readerLoadFailed='true';const link=el.querySelector('a');if(link)link.textContent='ჩატვირთვა ვერ მოხერხდა — გახსენით თავი';}}finally{pending.delete(n)}
 }
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const el=entry.target as HTMLElement,n=Number(el.dataset.readerPage);if(el.dataset.readerPlaceholder&&!el.dataset.readerLoadFailed)void load(n);else if(!el.dataset.readerPlaceholder){
   // Drop distant rich chapters while retaining exact heights. Never evict visible text.
   mutate(()=>{for(const item of root.querySelectorAll<HTMLElement>('[data-reader-page]')){const other=Number(item.dataset.readerPage),box=item.getBoundingClientRect();if(item!==navigationTarget&&!item.dataset.readerPlaceholder&&Math.abs(position(other)-position(n))>3&&(box.bottom< -2*window.innerHeight||box.top>3*window.innerHeight)&&!pending.has(other)){const height=box.height;delete item.dataset.bookContent;item.dataset.readerPlaceholder='true';item.replaceChildren();item.style.setProperty('--reader-placeholder-height',height+'px');const a=document.createElement('a');a.href=`/books/${slug}/${other}`;a.textContent='თავის ჩატვირთვა';item.append(a);}}});
  }}},{rootMargin:'600px 0px'});
 for(const item of root.querySelectorAll<HTMLElement>('[data-reader-page]'))observer.observe(item);
 neighbors(Number(template.dataset.readerPage));
 function navigate(n: number) {
   const el = ensure(n);
   navigationTarget = el;
   delete el.dataset.readerLoadFailed;
   el.scrollIntoView({ block: 'start', behavior: 'smooth' });
   void load(n);
 }
 const clearNavigation = () => { navigationTarget = null; };
 const navigationEndEvents = ['scrollend', 'wheel', 'touchmove', 'pointerdown', 'keydown'] as const;
 navigationEndEvents.forEach(event => window.addEventListener(event, clearNavigation, { passive: true, capture: true }));
 const click=(event:MouseEvent)=>{const link=(event.target as Element)?.closest('a[href]') as HTMLAnchorElement|null;if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const u=new URL(link.href,location.href),m=new RegExp('^/books/'+slug+'/([1-9][0-9]*)$').exec(u.pathname);if(u.origin!==location.origin||!m||!numbers.includes(Number(m[1])))return;const n=Number(m[1]);if(!document.getElementById('page-'+n))return;event.preventDefault();navigate(n);};document.addEventListener('click',click);
 const jump=(event:Event)=>{const n=(event as CustomEvent<number>).detail;if(numbers.includes(n))navigate(n);};root.addEventListener('learntm:load-chapter',jump);
 return()=>{disposed=true;abort.abort();observer.disconnect();navigationEndEvents.forEach(event=>window.removeEventListener(event,clearNavigation,true));document.removeEventListener('click',click);root.removeEventListener('learntm:load-chapter',jump)};
}
