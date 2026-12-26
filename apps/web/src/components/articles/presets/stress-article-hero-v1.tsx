// Versioned geometry extracted from the approved original. Editorial values live in revisions.
import { ArticleContent, ArticleText, ArticleResearch, ArticleChart, ArticleCta, } from "@/components/article-layout";
import { EditorialImage as Image } from '@/components/media-image';
import hero from "@/app/(site)/stress-and-anxiety/stress-and-anxiety.module.css";
import overlay from "@/app/(site)/blog/articles-hero.module.css";
import { ArticlesHeaderBackground } from "@/app/(site)/blog/articles-header-background";
import styles from "@/app/(site)/blog/[slug]/stress-article-hero.module.css";
import type { ReactNode } from 'react';
export function PresetStressArticleHeroV1({fields: f, visuals = [], sharing, plainTextFields = []}: {
  fields: Record<string,string>; visuals?: ReactNode[]; sharing?:ReactNode; plainTextFields?: string[];
}) {
  const emphasize = (field: string) => plainTextFields.includes(field) ? f[field]! : <strong>{f[field]!}</strong>;
  return ((<article>
      <ArticlesHeaderBackground />
      <section aria-labelledby="stress-article-heading" className={`${hero.hero} ${overlay.hero} ${styles.hero}`}>
        <Image src={f["f1"]!} alt={f["f2"]!} fill preload quality={90} sizes="100vw" className={`${hero.photograph} ${styles.photograph}`}/>
        <h1 id="stress-article-heading" className={hero.heading}>
          {f["f3"]!}
        </h1>
      </section>
      <ArticleContent sharing={sharing}>
        <ArticleText>
          <p>{f["f4"]!}</p>
          <p>{f["f5"]!}{emphasize("f6")}{f["f7"]!}</p>
          <p>{f["f8"]!}{emphasize("f9")}{f["f10"]!}</p>
          <p>{f["f11"]!}</p>
          <p>{f["f12"]!}{emphasize("f13")}{f["f14"]!}</p>
          <h2>{f["f15"]!}</h2>
          <p>{f["f16"]!}</p>
          <p>{f["f17"]!}</p>
          <p>{f["f18"]!}{emphasize("f19")}{f["f20"]!}</p>
          <h2>{f["f21"]!}</h2>
          <p>{f["f22"]!}</p>
          <ul>
            <li>{emphasize("f23")}{f["f24"]!}</li>
            <li>{emphasize("f25")}{f["f26"]!}</li>
            <li>{emphasize("f27")}{f["f28"]!}</li>
            <li>{emphasize("f29")}{f["f30"]!}</li>
            <li>{emphasize("f31")}{f["f32"]!}</li>
            <li>{emphasize("f33")}{f["f34"]!}</li>
            <li>{emphasize("f35")}{f["f36"]!}</li>
            <li>{emphasize("f37")}{f["f38"]!}</li>
            <li>{emphasize("f39")}{f["f40"]!}</li>
            <li>{emphasize("f41")}</li>
            <li>{emphasize("f42")}{f["f43"]!}</li>
          </ul>
          <p>{f["f44"]!}</p>
          <h2>{f["f45"]!}</h2>
          <p><a href={f["f46"]!} target="_blank" rel="noopener noreferrer" className="text-plum-800 underline decoration-plum-300 underline-offset-4 hover:decoration-plum-800">{f["f47"]!}</a>{f["f48"]!}{emphasize("f49")}{f["f50"]!}</p>
          <p>{f["f51"]!}</p>
          <ul>
            <li>{emphasize("f52")}{f["f53"]!}</li>
            <li>{emphasize("f54")}{f["f55"]!}</li>
            <li>{emphasize("f56")}{f["f57"]!}</li>
            <li>{emphasize("f58")}{f["f59"]!}</li>
          </ul>
          <h2>{f["f60"]!}</h2>
          <p>{f["f61"]!}</p>
          <p>{f["f62"]!}</p>
          <p>{f["f63"]!}</p>
          <ul>
            <li>{f["f64"]!}</li>
            <li>{f["f65"]!}</li>
            <li>{f["f66"]!}</li>
            <li>{f["f67"]!}</li>
            <li>{f["f68"]!}</li>
            <li>{f["f69"]!}</li>
            <li>{f["f70"]!}</li>
            <li>{f["f71"]!}</li>
          </ul>
          <p>{f["f72"]!}{emphasize("f73")}{f["f74"]!}</p>
          <h2>{f["f75"]!}</h2>
          <p>{f["f76"]!}</p>
          <p>{f["f77"]!}{emphasize("f78")}{f["f79"]!}</p>
          <p>{f["f80"]!}{emphasize("f81")}{f["f82"]!}</p>
          <p>{f["f83"]!}{emphasize("f84")}{f["f85"]!}</p>
          <p>{f["f86"]!}</p>
          <h2>{f["f87"]!}</h2>
          <p>{f["f88"]!}{emphasize("f89")}{f["f90"]!}</p>
          <p>{f["f91"]!}{emphasize("f92")}{f["f93"]!}</p>
        </ArticleText>
        <ArticleResearch chart={<>{visuals[0]}</>}>
          <p>{f["f96"]!}{emphasize("f97")}{f["f98"]!}</p>
          <p>{f["f99"]!}</p>
          <ul>
            <li>{emphasize("f100")}{f["f101"]!}</li>
            <li>{emphasize("f102")}{f["f103"]!}</li>
            <li>{emphasize("f104")}{f["f105"]!}</li>
            <li>{emphasize("f106")}{f["f107"]!}</li>
          </ul>
        </ArticleResearch>
        <ArticleResearch chartSide="left" chart={<>{visuals[1]}</>}>
          <ul>
            <li>{emphasize("f110")}{f["f111"]!}</li>
            <li>{emphasize("f112")}{f["f113"]!}</li>
            <li>{emphasize("f114")}{f["f115"]!}</li>
            <li>{emphasize("f116")}{f["f117"]!}</li>
          </ul>
        </ArticleResearch>
      </ArticleContent>
      <ArticleCta headingId="stress-teacher-heading"/>
    </article>)); }
export function Graph1({fields: f}: {fields: Record<string,string>}) { return (<ArticleChart src={f["f94"]!} className={styles.traitAnxietyChart} alt={f["f95"]!} width={881} height={1253}/>); }
export function Graph2({fields: f}: {fields: Record<string,string>}) { return (<ArticleChart src={f["f108"]!} alt={f["f109"]!} width={1794} height={1589} className={styles.bloodPressureChart}/>); }
