import type { PrismaClient, Prisma } from '../../generated/prisma/client.ts';
import { contentToText } from '@tm/shared';
import { bookDraftSchema, bookSnapshotSchema, pageDraftSchema, bookSlugSchema, type BookDraft, type PageDraft, type BookSnapshot, type PublishingIntent } from '../../lib/books/publishing';
import { sanitizeRichHtml } from '../sanitize';

export interface BookCard { id: string; slug: string; title: string; author: string | null; description: string | null; coverImageUrl: string | null; pageCount: number }
export interface TocEntry { number: number; title: string; position?: number }
export interface BookDetail extends BookCard { toc: TocEntry[]; pageNumbers: number[]; seoTitle?: string | null; seoDescription?: string | null; socialImageUrl?: string | null; isAlias?: boolean }
export interface FeaturedBook extends BookCard { chapterCount: number }
export interface ReaderBook { book: BookDetail; toc: TocEntry[]; pages: Array<PageDraft & { number: number }> }
type Tx = Prisma.TransactionClient;
export class BookConflict extends Error { constructor() { super('ჩანაწერი სხვა ფანჯარაში შეიცვალა. შეინარჩუნეთ თქვენი ტექსტი და განაახლეთ გვერდი.'); } }
export class BookValidation extends Error {}
const context = (row: {version: number; status: string; draftRevisionId: string | null; publishedRevisionId: string | null; revisions: {id: string; number: number; createdAt: Date}[]}) => ({version:row.version,status:row.status,draftRevisionId:row.draftRevisionId,publishedRevisionId:row.publishedRevisionId,revisions:row.revisions.map(r => ({id:r.id, number:r.number, createdAt:r.createdAt.toISOString()}))});
const check = (actual: number, expected: number) => { if (!Number.isInteger(expected) || actual !== expected) throw new BookConflict(); };
async function lockBook(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT [id] FROM [books] WITH (UPDLOCK,HOLDLOCK) WHERE [id]=${id}`;
  const book = await tx.book.findUnique({where:{id},include:{draftRevision:true}});
  if (!book) throw new BookValidation('წიგნი ვერ მოიძებნა.');return book;
}
async function availableSlug(tx: Tx, slug: string) {
  await tx.$queryRaw`SELECT [id] FROM [books] WITH (UPDLOCK,HOLDLOCK) WHERE [slug]=${slug}`;
  await tx.$queryRaw`SELECT [slug] FROM [book_slug_aliases] WITH (UPDLOCK,HOLDLOCK) WHERE [slug]=${slug}`;
  if (await tx.book.findUnique({where:{slug}}) || await tx.bookSlugAlias.findUnique({where:{slug}})) throw new BookValidation('ეს მისამართი უკვე გამოყენებულია.');
}
async function writeBook(tx: Tx, book: {id: string; version: number; publishedAt: Date | null}, data: BookSnapshot, publish: boolean, actorId?: string) {
  const revision = await tx.bookRevision.create({data:{bookId:book.id,number:book.version+1,data:JSON.stringify(data),createdById:actorId}});
  await tx.book.update({where:{id:book.id},data:{title:data.title,slug:data.slug,author:data.author,description:data.description,coverImageUrl:data.coverImageUrl,version:{increment:1},draftRevisionId:revision.id,draftRevisionBookId:book.id,
    ...(publish ? {status:'published',publishedAt:book.publishedAt??new Date(),publishedRevisionId:revision.id,publishedRevisionBookId:book.id}: {})}});
  return {id:book.id};
}
async function snapshotOrder(tx: Tx, bookId: string) { return (await tx.bookPage.findMany({where:{bookId},orderBy:[{position:'asc'},{number:'asc'}],select:{number:true}})).map(p=>p.number); }

/** Published reads never fall back to mutable editorial columns. */
async function readBook(db: PrismaClient, slug: string) {
  const include = {publishedRevision:true,pages:{include:{publishedRevision:true}}} as const;
  const direct = await db.book.findUnique({where:{slug},include});
  const row = direct ?? (await db.bookSlugAlias.findUnique({where:{slug},include:{book:{include}}}))?.book;
  if (!row || row.status !== 'published' || !row.publishedRevision || row.publishedRevision.bookId !== row.id) return null;
  try {
    const data = bookSnapshotSchema.parse(JSON.parse(row.publishedRevision.data));
    const pages = row.pages.flatMap(page=>{
      if (page.status!=='published'||!page.publishedRevision||page.publishedRevision.pageId!==page.id) return [];
      try { return [{...pageDraftSchema.parse(JSON.parse(page.publishedRevision.data)),number:page.number}]; } catch { return []; }
    });
    const rank=(number:number)=>{const index=data.pageOrder.indexOf(number);return index<0?data.pageOrder.length+number:index;};pages.sort((a,b)=>rank(a.number)-rank(b.number));
    const toc=pages.flatMap((p,index)=>p.title?[{number:p.number,title:p.title,position:index+1}]:[]);
    const book:BookDetail={...data,id:row.id,slug:row.slug,isAlias:row.slug!==slug,pageCount:pages.length,pageNumbers:pages.map(p=>p.number),toc};return {book,pages,toc};
  } catch { return null; }
}
export async function getReaderBook(db:PrismaClient,slug:string):Promise<ReaderBook|null>{return readBook(db,slug);}
export async function getPublishedBook(db:PrismaClient,slug:string):Promise<BookDetail|null>{return (await readBook(db,slug))?.book??null;}
export async function listPublishedBooks(db:PrismaClient,take?:number):Promise<BookCard[]>{
  const rows=await db.book.findMany({where:{status:'published'},orderBy:[{publishedAt:'desc'},{slug:'asc'}],select:{slug:true}});
  const books=(await Promise.all(rows.map(r=>getPublishedBook(db,r.slug)))).filter((b):b is BookDetail=>b!==null);return take===undefined?books:books.slice(0,take);
}
export async function getFeaturedBook(db:PrismaClient):Promise<FeaturedBook|null>{
  const settings=await db.homepageSettings.findUnique({where:{id:1},include:{featuredBook:{select:{slug:true}}}});
  const book=settings?.featuredBook?await getPublishedBook(db,settings.featuredBook.slug):null;return book?{...book,chapterCount:book.toc.length}:null;
}
export async function setFeaturedBook(db:PrismaClient,bookId:string|null){return db.$transaction(async tx=>{
  if(bookId){const book=await lockBook(tx,bookId);if(book.status!=='published'||!book.publishedRevisionId)return false;}
  await tx.homepageSettings.upsert({where:{id:1},create:{id:1,featuredBookId:bookId},update:{featuredBookId:bookId}});return true;
});}
export async function listAllBooks(db:PrismaClient){return (await db.book.findMany({orderBy:{updatedAt:'desc'},include:{_count:{select:{pages:true}}}})).map(({_count,...row})=>({...row,pageCount:_count.pages,hasDraftChanges:row.draftRevisionId!==row.publishedRevisionId}));}
export async function getBookForEdit(db:PrismaClient,id:string){
  const row=await db.book.findUnique({where:{id},include:{draftRevision:true,revisions:{orderBy:{number:'desc'}},slugAliases:true,pages:{orderBy:[{position:'asc'},{number:'asc'}]}}});if(!row)return null;
  const draft=row.draftRevision?bookSnapshotSchema.parse(JSON.parse(row.draftRevision.data)):bookSnapshotSchema.parse({...row,pageOrder:row.pages.map(p=>p.number)});return {...row,...draft,context:context(row)};
}
export async function getBookPageForEdit(db:PrismaClient,bookId:string,pageId:string){
  const row=await db.bookPage.findFirst({where:{id:pageId,bookId},include:{draftRevision:true,revisions:{orderBy:{number:'desc'}}}});if(!row)return null;
  const draft=pageDraftSchema.parse(row.draftRevision?JSON.parse(row.draftRevision.data):row);return {...row,...draft,context:context(row)};
}
export async function changeBook(db:PrismaClient,command:{id?:string;version:number;intent:PublishingIntent;input?:BookDraft;revisionId?:string;alias?:string;actorId?:string}){
  return db.$transaction(async tx=>{
    if(!command.id){check(0,command.version);if(!['save','publish'].includes(command.intent))throw new BookValidation('ჯერ შეინახეთ წიგნი.');
      const data=bookDraftSchema.parse(command.input);await availableSlug(tx,data.slug);
      const row=await tx.book.create({data:{title:data.title,slug:data.slug,author:data.author,description:data.description,coverImageUrl:data.coverImageUrl}});return writeBook(tx,row,{...data,pageOrder:[]},command.intent==='publish',command.actorId);
    }
    const row=await lockBook(tx,command.id);check(row.version,command.version);
    if(command.intent==='alias'){const slug=bookSlugSchema.parse(command.alias);await availableSlug(tx,slug);await tx.bookSlugAlias.create({data:{slug,bookId:row.id}});await tx.book.update({where:{id:row.id},data:{version:{increment:1}}});return {id:row.id};}
    if(command.intent==='unpublish'){await tx.book.update({where:{id:row.id},data:{status:'draft',version:{increment:1}}});return {id:row.id};}
    let input:BookDraft;let pageOrder=await snapshotOrder(tx,row.id);
    if(command.intent==='restore'){
      const revision=await tx.bookRevision.findFirst({where:{id:command.revisionId??'',bookId:row.id}});if(!revision)throw new BookValidation('ვერსია ვერ მოიძებნა.');
      const historical=bookSnapshotSchema.parse(JSON.parse(revision.data));input=historical;pageOrder=[...historical.pageOrder.filter(n=>pageOrder.includes(n)),...pageOrder.filter(n=>!historical.pageOrder.includes(n))];
      for(const [index,number] of pageOrder.entries())await tx.bookPage.updateMany({where:{bookId:row.id,number},data:{position:index+1}});
    }else input=bookDraftSchema.parse(command.input);
    if(input.slug!==row.slug)throw new BookValidation('მთავარი მისამართი უცვლელია. გამოიყენეთ დამატებითი მისამართი.');return writeBook(tx,row,{...input,pageOrder},command.intent==='publish',command.actorId);
  },{timeout:30000});
}
export async function changeBookPage(db:PrismaClient,command:{bookId:string;pageId?:string;version:number;intent:PublishingIntent;input?:PageDraft;revisionId?:string;actorId?:string}){
  return db.$transaction(async tx=>{
    const book=await lockBook(tx,command.bookId);let page=command.pageId?await tx.bookPage.findFirst({where:{id:command.pageId,bookId:book.id}}):null;
    if(command.pageId&&!page)throw new BookValidation('თავი ვერ მოიძებნა.');check(page?.version??0,command.version);
    if(command.intent==='unpublish'){if(!page)throw new BookValidation('ჯერ შეინახეთ თავი.');await tx.bookPage.update({where:{id:page.id},data:{status:'draft',version:{increment:1}}});await tx.book.update({where:{id:book.id},data:{version:{increment:1}}});return {id:page.id};}
    let input:PageDraft;
    if(command.intent==='restore'){const revision=await tx.bookPageRevision.findFirst({where:{id:command.revisionId??'',pageId:page?.id??''}});if(!revision)throw new BookValidation('ვერსია ვერ მოიძებნა.');input=pageDraftSchema.parse(JSON.parse(revision.data));}else input=pageDraftSchema.parse(command.input);
    input={...input,content:input.contentFormat==='html'?sanitizeRichHtml(input.content):input.content};
    if(command.intent==='publish'&&!contentToText(input.content,input.contentFormat).trim()&&!/<img\b/i.test(input.content))throw new BookValidation('გამოსაქვეყნებელი თავი ცარიელია.');
    if(!page){const last=await tx.bookPage.aggregate({where:{bookId:book.id},_max:{position:true}});page=await tx.bookPage.create({data:{bookId:book.id,number:book.nextPageNumber,position:(last._max.position??0)+1,title:input.title,content:input.content,contentFormat:input.contentFormat,status:'draft'}});
      await tx.book.update({where:{id:book.id},data:{nextPageNumber:{increment:1}}});const draft=bookSnapshotSchema.parse(JSON.parse(book.draftRevision!.data));await writeBook(tx,book,{...draft,pageOrder:await snapshotOrder(tx,book.id)},false,command.actorId);
    }
    const revision=await tx.bookPageRevision.create({data:{pageId:page.id,number:page.version+1,data:JSON.stringify(input),createdById:command.actorId}});
    await tx.bookPage.update({where:{id:page.id},data:{title:input.title,content:input.content,contentFormat:input.contentFormat,version:{increment:1},draftRevisionId:revision.id,draftRevisionPageId:page.id,
      ...(command.intent==='publish'?{status:'published',publishedAt:page.publishedAt??new Date(),publishedRevisionId:revision.id,publishedRevisionPageId:page.id}:{})}});
    // Parent deletion/order forms must also notice edits made in an open chapter editor.
    if(command.pageId)await tx.book.update({where:{id:book.id},data:{version:{increment:1}}});
    return {id:page.id};
  },{timeout:30000});
}
export async function deleteBook(db:PrismaClient,id:string,version:number){await db.$transaction(async tx=>{const book=await lockBook(tx,id);check(book.version,version);
  await tx.book.update({where:{id},data:{status:'draft',draftRevisionId:null,draftRevisionBookId:null,publishedRevisionId:null,publishedRevisionBookId:null}});await tx.bookPage.updateMany({where:{bookId:id},data:{status:'draft',draftRevisionId:null,draftRevisionPageId:null,publishedRevisionId:null,publishedRevisionPageId:null}});await tx.book.delete({where:{id}});
});}
export async function deleteBookPage(db:PrismaClient,bookId:string,pageId:string,version:number,bookVersion:number){await db.$transaction(async tx=>{const book=await lockBook(tx,bookId);check(book.version,bookVersion);const page=await tx.bookPage.findFirst({where:{id:pageId,bookId}});if(!page)throw new BookConflict();check(page.version,version);
  await tx.bookPage.update({where:{id:pageId},data:{status:'draft',draftRevisionId:null,draftRevisionPageId:null,publishedRevisionId:null,publishedRevisionPageId:null}});await tx.bookPage.delete({where:{id:pageId}});const data=bookSnapshotSchema.parse(JSON.parse(book.draftRevision!.data));await writeBook(tx,book,{...data,pageOrder:await snapshotOrder(tx,bookId)},false);
});}
export async function moveBookPage(db:PrismaClient,bookId:string,pageId:string,direction:'up'|'down',version:number,actorId?:string){await db.$transaction(async tx=>{const book=await lockBook(tx,bookId);check(book.version,version);const pages=await tx.bookPage.findMany({where:{bookId},orderBy:[{position:'asc'},{number:'asc'}]});const from=pages.findIndex(p=>p.id===pageId),to=from+(direction==='up'?-1:1);if(from<0||to<0||to>=pages.length)return;
  [pages[from],pages[to]]=[pages[to]!,pages[from]!];for(const [index,page]of pages.entries())await tx.bookPage.update({where:{id:page.id},data:{position:index+1}});const data=bookSnapshotSchema.parse(JSON.parse(book.draftRevision!.data));await writeBook(tx,book,{...data,pageOrder:pages.map(p=>p.number)},false,actorId);
});}
/** Historical selections are scoped to their owner. Preview never changes publication or reader storage. */
export async function previewBook(db:PrismaClient,id:string,revisionId?:string,pageNumber?:number,pageRevisionId?:string):Promise<ReaderBook|null>{
  const row=await db.book.findUnique({where:{id},include:{pages:{include:{draftRevision:true}}}});if(!row)return null;const revision=await db.bookRevision.findFirst({where:{bookId:id,id:revisionId??row.draftRevisionId??''}});if(!revision)return null;const data=bookSnapshotSchema.parse(JSON.parse(revision.data));const pages:Array<PageDraft&{number:number}>=[];
  for(const page of row.pages){const selected=pageNumber===page.number&&pageRevisionId?await db.bookPageRevision.findFirst({where:{id:pageRevisionId,pageId:page.id}}):page.draftRevision;if(pageNumber===page.number&&pageRevisionId&&!selected)return null;if(selected)pages.push({...pageDraftSchema.parse(JSON.parse(selected.data)),number:page.number});}
  const rank=(n:number)=>{const i=data.pageOrder.indexOf(n);return i<0?data.pageOrder.length+n:i;};pages.sort((a,b)=>rank(a.number)-rank(b.number));const toc=pages.flatMap((p,index)=>p.title?[{number:p.number,title:p.title,position:index+1}]:[]);return {book:{...data,id:row.id,slug:row.slug,pageCount:pages.length,pageNumbers:pages.map(p=>p.number),toc},pages,toc};
}
