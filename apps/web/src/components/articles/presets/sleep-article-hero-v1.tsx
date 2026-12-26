// Versioned geometry extracted from the approved original. Editorial values live in revisions.
import { ArticleContent, ArticleText, ArticleResearch, ArticleChart, ArticleCta, } from "@/components/article-layout";
import { EditorialImage as Image } from '@/components/media-image';
import hero from "@/app/(site)/stress-and-anxiety/stress-and-anxiety.module.css";
import overlay from "@/app/(site)/blog/articles-hero.module.css";
import { ArticlesHeaderBackground } from "@/app/(site)/blog/articles-header-background";
import styles from "@/app/(site)/blog/[slug]/sleep-article-hero.module.css";
import type { ReactNode } from 'react';
export function PresetSleepArticleHeroV1({fields: f, visuals = [], sharing, plainTextFields = []}: {fields: Record<string,string>; visuals?: ReactNode[]; sharing?:ReactNode; plainTextFields?: string[]}) {
  const emphasize = (field: string) => plainTextFields.includes(field) ? f[field]! : <strong>{f[field]!}</strong>;
  return ((<article>
      <ArticlesHeaderBackground />
      <section aria-labelledby="sleep-article-heading" className={`${hero.hero} ${overlay.hero} ${styles.hero}`}>
        <Image src={f["f1"]!} alt={f["f2"]!} fill preload quality={90} sizes="100vw" className={`${hero.photograph} ${styles.photograph}`}/>
        <h1 id="sleep-article-heading" className={hero.heading}>
          {f["f3"]!}
        </h1>
      </section>
      <ArticleContent variant="sleep" sharing={sharing}>
        <ArticleText>
          <p>{f["f4"]!}</p>
          <p>{f["f5"]!}{emphasize("f6")}{f["f7"]!}</p>
          <p>{f["f8"]!}{emphasize("f9")}{f["f10"]!}{emphasize("f11")}{f["f12"]!}</p>
          <p>{f["f13"]!}{emphasize("f14")}{f["f15"]!}</p>
          <p>{f["f16"]!}{emphasize("f17")}{f["f18"]!}</p>
          <p>{f["f19"]!}</p>
          <h2>{f["f20"]!}</h2>
          <p>{f["f21"]!}{emphasize("f22")}{f["f23"]!}</p>
          <p>{f["f24"]!}</p>
          <p>{f["f25"]!}{emphasize("f26")}{f["f27"]!}</p>
          <p>{f["f28"]!}{emphasize("f29")}{f["f30"]!}</p>
          <p>{f["f31"]!}</p>
          <p>{f["f32"]!}</p>
          <p>{f["f33"]!}</p>
          <p>{f["f34"]!}{emphasize("f35")}{f["f36"]!}</p>
          <h2>{f["f37"]!}</h2>
          <p>{emphasize("f38")}</p>
          <p>{f["f39"]!}</p>
          <p>{f["f40"]!}</p>
          <p>{f["f41"]!}{emphasize("f42")}{f["f43"]!}</p>
          <h2>{f["f44"]!}</h2>
          <p>{f["f45"]!}{emphasize("f46")}{f["f47"]!}{emphasize("f48")}{f["f49"]!}</p>
          <p>{f["f50"]!}{emphasize("f51")}{f["f52"]!}</p>
          <p>{f["f53"]!}{emphasize("f54")}{f["f55"]!}</p>
          <p>{f["f56"]!}{emphasize("f57")}{f["f58"]!}</p>
        </ArticleText>
        <ArticleResearch chart={<>{visuals[0]}</>}>
          <h2>{f["f61"]!}</h2>
          <p>{f["f62"]!}{emphasize("f63")}{f["f64"]!}</p>
          <p>{f["f65"]!}</p>
        </ArticleResearch>
        <ArticleText separated>
          <h2>{f["f66"]!}</h2>
          <p>{f["f67"]!}</p>
          <p>{f["f68"]!}</p>
          <p>{f["f69"]!}</p>
          <p>{f["f70"]!}</p>
          <p>{f["f71"]!}</p>
          <p>{emphasize("f72")}{f["f73"]!}</p>
          <p>{f["f74"]!}</p>
        </ArticleText>
      </ArticleContent>
      <ArticleCta headingId="sleep-teacher-heading"/>
    </article>)); }
export function Graph1({fields: f}: {fields: Record<string,string>}) { return (<ArticleChart figureClassName={styles.insomniaFigure} src={f["f59"]!} alt={f["f60"]!} width={2339} height={1539} className={styles.insomniaChart} loading="lazy"/>); }
