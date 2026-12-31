'use server';
import { sanitizeRichHtml } from '@/server/sanitize';
import type {ReactNode} from 'react';
import {requireUser} from '@/server/auth';
import {articleComponentRegistry,svgPropsSchema} from '@/lib/articles/component-registry';
import {visualAssets} from '@/lib/articles/visual-assets';
import {PreservedVisual} from '@/components/articles/presets';

export async function previewResearchCopy(input: string) {
  await requireUser();
  return typeof input === 'string' && input.length <= 400_000 ? sanitizeRichHtml(input) : '';
}

/** Authenticated read-only server rendering: no draft props enter URLs or shared caches. */
export async function previewArticleVisual(input:unknown):Promise<{content:ReactNode;error?:string}> {
  await requireUser();
  try {
    if(JSON.stringify(input).length>100_000)throw new Error('Preview limit');
    const reference=articleComponentRegistry.validate(input);
    if(reference.componentId==='research.svg'){
      const props=svgPropsSchema.parse(reference.props),asset=visualAssets.find(item=>item.id===props.assetId)!;
      return {content:<img src={asset.path} alt={props.alt} width={asset.width} height={asset.height} className="mx-auto h-auto w-full object-contain"/>};
    }
    if(reference.componentId.startsWith('preserved.'))return {content:<PreservedVisual reference={reference}/>};
    throw new Error('Unavailable visual');
  }catch{return {content:null,error:'პრევიუსთვის შეავსეთ კომპონენტის სავალდებულო ველები. სტატიის დანარჩენი შინაარსი უცვლელია.'};}
}
