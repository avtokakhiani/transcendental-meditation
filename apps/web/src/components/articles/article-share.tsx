'use client';

import {useEffect,useId,useRef,useState,type KeyboardEvent} from 'react';
import {Link2,Share2} from 'lucide-react';
import {FacebookIcon,WhatsAppIcon} from '../site/social-icons';
import styles from './article-share.module.css';

/** Receives the server-resolved public canonical, never the current browser URL. */
export function ArticleShare({url,title}:{url:string;title:string}){
 const [open,setOpen]=useState(false),[message,setMessage]=useState('');
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),menu=useRef<HTMLDivElement>(null),pending=useRef(false),initialItem=useRef(0),id=useId();
 const items=()=>Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]')??[]);
 function close(restore=false){setOpen(false);if(restore)trigger.current?.focus();}
 function show(last=false){initialItem.current=last?2:0;setMessage('');setOpen(true);}
 useEffect(()=>{if(!open)return;items()[initialItem.current]?.focus();const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[open]);
 async function share(){if(pending.current)return;if(open){close();return;}setMessage('');
  if((matchMedia('(max-width: 1023px)').matches||matchMedia('(pointer: coarse)').matches)&&navigator.share){
   const data={url,title};try{if(navigator.canShare&&!navigator.canShare(data)){show();return;}pending.current=true;await navigator.share(data);trigger.current?.focus();return;}catch(error){if(error instanceof Error&&error.name==='AbortError'){trigger.current?.focus();return;}}finally{pending.current=false;}
  }show();
 }
 async function copy(){try{await navigator.clipboard.writeText(url);close(true);setMessage('ბმული დაკოპირებულია');}catch{setMessage('ბმულის კოპირება ვერ მოხერხდა. სცადეთ ხელახლა.');}}
 function keys(event:KeyboardEvent){const list=items(),index=list.indexOf(document.activeElement as HTMLElement);let next:number|undefined;
  if(event.key==='ArrowDown')next=(index+1)%list.length;else if(event.key==='ArrowUp')next=(index-1+list.length)%list.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=list.length-1;
  else if(event.key==='Escape'){event.preventDefault();close(true);}else if(event.key==='Tab'){requestAnimationFrame(()=>setOpen(false));}
  if(next!==undefined){event.preventDefault();list[next]?.focus();}
 }
 const links=[['Facebook','https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)],['WhatsApp','https://wa.me/?text='+encodeURIComponent(url)]];
 return <div className={styles.row} data-article-sharing>
  <div ref={root} className={styles.control} onBlur={event=>{if(event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
   <button ref={trigger} type="button" className={styles.trigger} aria-haspopup="menu" aria-expanded={open} aria-controls={open?id:undefined} onClick={share} onKeyDown={event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();show(event.key==='ArrowUp');}}}><Share2 size={16} aria-hidden="true"/><span>გაზიარება</span></button>
   {open?<div ref={menu} id={id} role="menu" aria-label="სტატიის გაზიარება" className={styles.menu} onKeyDown={keys}>{links.map(([name,href])=><a key={name} role="menuitem" tabIndex={-1} href={href} target="_blank" rel="noopener noreferrer" onClick={()=>close(true)}>{name==='Facebook'?<FacebookIcon/>:<WhatsAppIcon/>}<span>{name}</span></a>)}<div role="separator" className={styles.divider}/><button role="menuitem" type="button" tabIndex={-1} onClick={copy}><Link2 size={16} aria-hidden="true"/><span>ბმულის კოპირება</span></button></div>:null}
   <p role="status" aria-live="polite" aria-atomic="true" className={styles.feedback}>{message}</p>
  </div>
 </div>;
}

