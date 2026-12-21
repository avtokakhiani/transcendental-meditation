import styles from './david-lynch-testimonial.module.css';
import { PreparedStaticImage } from '@/components/site/hero-image';

export function DavidLynchTestimonial() {
  return (
    <section aria-label="დევიდ ლინჩის გამოცდილება" className={styles.section}>
      <div className={styles.portrait}>
        <PreparedStaticImage
          src="/images/david-lynch-testimonial.jpg"
          width={2000}
          height={1335}
          alt="დევიდ ლინჩი ფერადი ხელოვნების ნამუშევრის წინ."
          loading="lazy"
          sizes="(min-width: 768px) 50vw, 100vw"
          className={styles.photograph}
        />
      </div>
      <div className={styles.panel}>
        <figure className={styles.testimonial}>
          <blockquote className={styles.quote}>
            <p>„ტრანსცენდენტული მედიტაციის პრაქტიკა 1973 წელს დავიწყე... მან საშუალება მომცა, ძალისხმევის გარეშე მივწვდომოდი ჩემში ღრმად არსებულ ენერგიის, შემოქმედებითობისა და ბედნიერების ამოუწურავ წყაროს.“</p>
          </blockquote>
          <figcaption className={styles.attribution}>დევიდ ლინჩი — კინორეჟისორი და ხელოვანი</figcaption>
        </figure>
      </div>
    </section>
  );
}
