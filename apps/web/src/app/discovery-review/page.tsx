import {notFound} from 'next/navigation';
import {AnalyticsConsent} from '@/components/privacy/analytics-consent';
import {prisma} from '@/server/db';
import {listPublishedBooks} from '@/server/services/books';
export const dynamic='force-dynamic';
export const metadata={title:'ადგილობრივი განხილვა',robots:{index:false,follow:false}};
export default async function Review(){
 if(process.env.NODE_ENV!=='development')notFound();
 const books=await listPublishedBooks(prisma);
 return <main className="mx-auto max-w-6xl px-5 py-10 text-plum-900"><h1 className="text-3xl">კატეგორიებისა და თანხმობის ადგილობრივი განხილვა</h1><p className="mt-4 leading-8">კატეგორიების სახელები წარმოადგენს დამტკიცებულ მიმართულებებს. ეს მაგალითი საჯარო კატეგორიებს ან სტატიების განაწილებას არ ცვლის. Google Analytics აქ გამორთულია.</p>
 <nav aria-label="კატეგორიების განლაგების მაგალითი" className="my-8 flex flex-wrap gap-2">{['ყველა სტატია','მედიტაცია','ცნობიერება','აიურვედა','ვასტუ'].map((name,i)=><span key={name} className={'rounded-full border px-4 py-2 text-sm '+(i===0?'border-plum-800 bg-plum-800 text-cream-50':'border-plum-200 text-plum-700')}>{name}</span>)}</nav>
 <p className="my-6"><a className="underline" href="/blog">სტატიების მოქმედი სია</a> · <a className="underline" href="/admin/taxonomy">კატეგორიებისა და ავტორების მართვა</a></p>
 <a className="underline" href="/privacy-policy">კონფიდენციალურობის პოლიტიკა</a>
 <h2 className="mt-6 text-xl">მკითხველის მოქმედი წიგნები</h2><ul className="my-4 space-y-3">{books.map(b=><li key={b.id}><a className="underline" href={'/books/'+b.slug}>{b.title}</a></li>)}</ul>
 <AnalyticsConsent preview config={{enabled:false,reviewedPaths:[],conversionPaths:[]}}/>
 </main>;
}
