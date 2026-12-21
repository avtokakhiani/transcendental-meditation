import {type PublicContent} from './public-content';
import {corporate} from '../../content/corporate';
const overrides={
  "/about": "ჩვენ შესახებ",
  "/benefits": "ყველა სარგებელი",
  "/books": "წიგნები",
  "/brain-function": "ტრანსცენდენტული მედიტაცია გონების მეტი სიცხადისთვის",
  "/faq": "ხშირად დასმული კითხვები",
  "/health": "ტრანსცენდენტული მედიტაცია ჯანმრთელობის გაუმჯობესებისთვის",
  "/how-to-learn": "როგორ ვისწავლო ტრანსცენდენტული მედიტაცია?",
  "/introductory-meeting": "გაცნობითი შეხვედრა",
  "/peace": "ტრანსცენდენტული მედიტაცია მსოფლიო მშვიდობის ხელშეწყობისთვის",
  "/relationships": "ტრანსცენდენტული მედიტაცია ურთიერთობების გასაუმჯობესებლად",
  "/stress-and-anxiety": "ტრანსცენდენტული მედიტაცია სტრესისა და შფოთვის შესამცირებლად",
  "/privacy-policy": "კონფიდენციალურობის პოლიტიკა",
  "/terms-of-use": "გამოყენების პირობები"
};
const descriptions:Record<string,string>={
  "/books": "წიგნები მედიტაციისა და სიმშვიდის შესახებ, რომლებიც ონლაინ იკითხება.",
  "/stress-and-anxiety": "გაეცანი ტრანსცენდენტულ მედიტაციას და მის შესაძლო გავლენას სტრესისა და შფოთვის შემცირებაზე. შეიტყვე მეტი TM-ის პრაქტიკის შესახებ."
};
const images:Record<string,string>={
  "/about": "/images/about-hero-mountain-sunset.jpeg",
  "/benefits": "/images/benefits-hero-desert.jpeg",
  "/blog": "/images/peace-hero-yellow-blossoms.png",
  "/brain-function": "/images/brain-function-hero-mountains.jpeg",
  "/faq": "/images/faq-hero-sunset-grass.jpeg",
  "/health": "/images/health-hero-hands-flower.jpeg",
  "/how-to-learn": "/images/learn-hero-dunes.jpeg",
  "/organizaciebitvis": "/images/corporate-tm-hero.jpeg",
  "/peace": "/images/peace-hero-sunset-man.jpeg",
  "/relationships": "/images/relationships-hero.jpeg",
  "/stress-and-anxiety": "/images/stress-anxiety-hero-seaside.jpeg"
};
const titles:Record<string,string>={
 '/':'ტრანსცენდენტული მედიტაცია','/about':'ჩვენ შესახებ','/benefits':'ყველა სარგებელი','/blog':'სტატიები','/books':'წიგნები',
 '/brain-function':'ტრანსცენდენტული მედიტაცია და ტვინის ფუნქციონირება','/faq':'ხშირად დასმული კითხვები','/health':'ტრანსცენდენტული მედიტაცია ჯანმრთელობის გაუმჯობესებისთვის',
 '/how-to-learn':'როგორ ვისწავლო ტრანსცენდენტული მედიტაცია?','/introductory-meeting':'გაცნობითი შეხვედრა','/organizaciebitvis':'ტრანსცენდენტული მედიტაცია ორგანიზაციებისთვის',
 '/peace':'შინაგანი სიმშვიდე','/relationships':'ურთიერთობები','/stress-and-anxiety':'სტრესი და შფოთვა','/privacy-policy':'კონფიდენციალურობის პოლიტიკა','/terms-of-use':'გამოყენების პირობები',
};
export function staticDescriptor(path:string):PublicContent|null{
 const title=path==='/organizaciebitvis'?corporate.hero.heading:(overrides as Record<string,string>)[path]??titles[path];return title?{path,title,description:path==='/organizaciebitvis'?corporate.hero.description:descriptions[path]??title,image:images[path],kind:path==='/about'?'AboutPage':['/blog','/books'].includes(path)?'CollectionPage':'WebPage',noindex:['/privacy-policy','/terms-of-use'].includes(path)}:null;
}
