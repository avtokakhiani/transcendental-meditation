import Image from '@/components/site/hero-image';
import { publicCategories } from '@/server/public-taxonomy';
import { CategoryHeading, CategoryNavigation } from '@/components/articles/category-navigation';
import { ArticlesHeaderBackground } from '../articles-header-background';
import hero from '../../stress-and-anxiety/stress-and-anxiety.module.css';
import styles from '../articles-hero.module.css';

export default async function ArticleListingLayout({ children }: { children: React.ReactNode }) {
  const categories = (await publicCategories()).map(({ slug, name }) => ({ slug, name }));
  return (
    <>
      <ArticlesHeaderBackground />
      <section aria-labelledby="articles-heading" className={`${hero.hero} ${styles.hero}`}>
        <Image
          src="/images/peace-hero-yellow-blossoms.png"
          alt="მზით განათებული ყვითელი ყვავილები ლურჯი ცის ფონზე."
          fill
          preload
          quality={90}
          sizes="100vw"
          className={`${hero.photograph} ${styles.photograph}`}
        />
        <CategoryHeading categories={categories} className={hero.heading}>აღმოაჩინე მეტი ტრანსცენდენტული მედიტაციის შესახებ</CategoryHeading>
      </section>
      <CategoryNavigation categories={categories} />
      {children}
    </>
  );
}
