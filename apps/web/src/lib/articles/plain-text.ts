import {contentToText,excerpt} from '@tm/shared';
import type {ArticleDocument} from './document';
import type {ArticleInput} from './authoring';
export function articleDocumentText(doc:ArticleDocument):string{
 return doc.blocks.map(block=>block.type==='prose'?contentToText(block.content,block.format):block.type==='research'?contentToText(block.prose.content,block.prose.format):block.type==='preserved'?Object.values(block.fields).join(' '):block.type==='component'?block.summary:block.type==='figure'?block.caption??block.alt:'').join('\n');
}
export function articlePreviewDescription(input:ArticleInput){
 if(input.seoDescription||input.excerpt||input.cardExcerpt)return input.seoDescription||input.excerpt||input.cardExcerpt||'';
 try{return excerpt(input.body.format==='document'?articleDocumentText(JSON.parse(input.body.serialized)):contentToText(input.body.serialized,input.body.format),180);}catch{return'';}
}
