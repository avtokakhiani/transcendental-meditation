import {Marked} from 'marked';
const escape=(text:string)=>text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
// Match the reader's react-markdown behavior: raw HTML is text, not new markup.
const markdown=new Marked({gfm:true,renderer:{html:({text})=>escape(text)}});
export function chapterMarkdownHtml(content:string){return markdown.parse(content,{async:false});}
