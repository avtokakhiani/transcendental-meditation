'use client';
import {Component,useEffect,useState,type ReactNode} from 'react';
import {articleComponentRegistry,comparisonPropsSchema,type ComponentReference} from '@/lib/articles/component-registry';
import {InteractiveVisual} from '@/components/articles/interactive-visual';
import type {ArticleDocument} from '@/lib/articles/document';
import { ResearchLayout, VisualFrame } from '../articles/visual-layout';
import { ArticleProof } from './article-proof';
import { Markdown } from '../markdown';
import layout from '../article-layout.module.css';
import styles from '../articles/document-renderer.module.css';
import {previewResearchCopy,previewArticleVisual} from '@/app/admin/(panel)/posts/visual-preview';

class PreviewBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  override state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  override render(){return this.state.failed?<p role="note">კომპონენტის პრევიუ დროებით მიუწვდომელია.</p>:this.props.children;}
}
type Research = Extract<ArticleDocument['blocks'][number], {type:'research'}>;

export function ResearchPreview({block}: {block: Research}) {
  const {content, format} = block.prose;
  const [html, setHtml] = useState('');
  useEffect(() => {
    if (format !== 'html') return;
    let active = true;
    const timer = setTimeout(() => {
      previewResearchCopy(content).then(result => {
        if (active) setHtml(result);
      }, () => { if (active) setHtml(''); });
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [content,format]);
  const copy = format === 'markdown' ? <Markdown source={content} className={layout.prose} />
    : <div className={'prose prose-tm rich-content max-w-none ' + layout.prose} dangerouslySetInnerHTML={{__html:html}} />;
  const visual = block.visual;
  return <div data-research-preview className="overflow-auto rounded-xl border border-cream-300 bg-cream-50">
    <ArticleProof><ResearchLayout block={block} copy={copy} visual={<VisualFrame block={visual}>
      {visual.type === 'component' ? <ArticleVisualPreview reference={visual.reference} inline /> : <>
        <img src={visual.asset.kind === 'media' ? '/api/media/' + visual.asset.mediaId : visual.asset.path} alt={visual.alt} />
        {(visual.attribution || visual.sourceUrl) && <p className={styles.caption}>{visual.attribution || visual.sourceUrl}</p>}
      </>}
    </VisualFrame>} /></ArticleProof>
  </div>;
}

export function ArticleVisualPreview({reference,inline}:{reference:ComponentReference;inline?:boolean}) {
  const serialized=JSON.stringify(reference);
  const [result,setResult]=useState<{content:ReactNode;error?:string}>({content:null});
  const [pending,setPending]=useState(false);
  useEffect(()=>{
    if(JSON.parse(serialized).componentId==='research.comparison')return;
    let active=true;
    const timer=setTimeout(()=>{
      setPending(true);
      previewArticleVisual(JSON.parse(serialized)).then(value=>{if(active)setResult(value);},()=>{if(active)setResult({content:null,error:'პრევიუ ვერ ჩაიტვირთა. შეამოწმეთ ავტორიზაცია და ველები.'});}).finally(()=>{if(active)setPending(false);});
    },450);
    return ()=>{active=false;clearTimeout(timer);};
  },[serialized]);
  let preview=result;
  if(reference.componentId==='research.comparison'){
    try{const validated=articleComponentRegistry.validate(reference);preview={content:<InteractiveVisual data={comparisonPropsSchema.parse(validated.props)}/>};}
    catch{preview={content:null,error:'პრევიუსთვის შეავსეთ გრაფიკის სათაური და მაჩვენებლები.'};}
  }
  if (inline) return <PreviewBoundary key={serialized}>{preview.error ?? preview.content}</PreviewBoundary>;
  return <div data-component-preview className="min-w-0 rounded-xl border border-cream-300 bg-cream-50 p-4" aria-busy={pending}><p className="mb-3 text-xs text-plum-500">კომპონენტის წინასწარი ნახვა · საბოლოო ზომა სტატიის სრულ პრევიუში ჩანს.</p><div className="max-h-[28rem] overflow-auto">{preview.error?<p role="note" className="text-sm text-plum-500">{preview.error}</p>:<PreviewBoundary key={serialized}>{preview.content}</PreviewBoundary>}</div></div>;
}
