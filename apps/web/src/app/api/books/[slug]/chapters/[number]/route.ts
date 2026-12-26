import {prisma} from '@/server/db';
import {getPublishedChapter} from '@/server/services/books';
import {renderRichHtmlWithImages} from '@/server/sanitize';
import {loadMediaImages} from '@/server/services/media';
import {chapterMarkdownHtml} from '@/server/chapter-markdown';
import {cloudflareImagesForHost} from '@/server/cloudflare-images';
export async function GET(request:Request,{params}:{params:Promise<{slug:string;number:string}>}){const{slug,number}=await params;const n=Number(number);if(!/^[1-9][0-9]*$/.test(number)||!Number.isSafeInteger(n))return new Response(null,{status:404});const data=await getPublishedChapter(prisma,slug,n);if(!data||data.book.isAlias)return new Response(null,{status:404});const p=data.selected;const html=p.contentFormat==='markdown'?chapterMarkdownHtml(p.content):p.content;return Response.json({number:n,isBookEnd:data.book.fullyPublished === true && n === data.book.pageNumbers.at(-1),title:p.title,format:p.contentFormat,html:renderRichHtmlWithImages(html,await loadMediaImages(prisma,[html]),cloudflareImagesForHost(request.headers.get('host')))},{headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});}
