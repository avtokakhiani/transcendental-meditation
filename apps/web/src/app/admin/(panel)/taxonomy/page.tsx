import type { ReactNode } from 'react';
import { prisma } from '@/server/db';
import { TaxonomyForm } from '@/components/admin/taxonomy-form';
import { primaryButton, secondaryButton } from '@/components/admin/ui';

function EditorialSection({ title, createLabel, create, children, hint }: {
  title: string;
  createLabel: string;
  create: ReactNode;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <section className="min-w-0 rounded-3xl border border-cream-300 bg-cream-50">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <h2 className="text-lg text-plum-800">{title}</h2>
        <details className="group contents">
          <summary className={`${primaryButton} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
            <span aria-hidden className="text-lg leading-none group-open:rotate-45">+</span>
            {createLabel}
          </summary>
          <div className="min-w-0 basis-full">{create}</div>
        </details>
        {hint && <p className="basis-full text-xs text-plum-600">{hint}</p>}
      </header>
      <ul className="divide-y divide-cream-300 border-t border-cream-300 empty:hidden">{children}</ul>
    </section>
  );
}

function EditorialRow({ name, active, children }: { name: string; active?: boolean; children: ReactNode }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 hover:bg-cream-100 focus-visible:outline-2 focus-visible:outline-plum-700 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1 text-sm font-medium text-plum-900 [overflow-wrap:anywhere]">{name}</span>
          {active !== undefined && (
            <span className={`rounded-full px-2.5 py-1 text-xs ${active ? 'bg-emerald-50 text-emerald-800' : 'bg-cream-200 text-plum-700'}`}>
              {active ? 'აქტიური' : 'არააქტიური'}
            </span>
          )}
          <span className={`${secondaryButton} px-3 py-1.5 text-xs`}>
            <span className="sr-only">{name} · </span>
            <span className="group-open:hidden">რედაქტირება</span>
            <span className="hidden group-open:inline">დახურვა</span>
          </span>
        </summary>
        <div className="px-3 pb-4 sm:px-5">{children}</div>
      </details>
    </li>
  );
}

export default async function TaxonomyPage() {
  const [categories, tags, people, teachers] = await Promise.all([
    prisma.articleCategory.findMany({orderBy:[{position:'asc'},{name:'asc'}]}),
    prisma.editorialTag.findMany({where:{mergedIntoId:null},orderBy:{name:'asc'}}),
    prisma.contributor.findMany({orderBy:{name:'asc'}}),
    prisma.teacher.findMany({where:{isActive:true},select:{id:true,fullName:true}}),
  ]);
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-2xl text-plum-800">კატეგორიები, ტეგები და ავტორები</h1>
      <EditorialSection title="კატეგორიები" createLabel="ახალი კატეგორია" create={<TaxonomyForm kind="category" />}>
        {categories.map(category => (
          <EditorialRow key={category.id} name={category.name} active={category.isActive}>
            <TaxonomyForm kind="category" row={category} />
          </EditorialRow>
        ))}
      </EditorialSection>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <EditorialSection title="შიდა სარედაქციო ტეგები" createLabel="ახალი ტეგი" create={<TaxonomyForm kind="tag" />}
          hint="ტეგებს საჯარო გვერდები და ნიშნულები არ აქვს.">
          {tags.map(tag => (
            <EditorialRow key={tag.id} name={tag.name}>
              <TaxonomyForm kind="tag" row={tag} tags={tags} />
            </EditorialRow>
          ))}
        </EditorialSection>
        <EditorialSection title="ავტორები და მონაწილეები" createLabel="ახალი ავტორი" create={<TaxonomyForm kind="contributor" teachers={teachers} />}>
          {people.map(person => (
            <EditorialRow key={person.id} name={person.name} active={person.isActive}>
              <TaxonomyForm kind="contributor" row={person} teachers={teachers} />
            </EditorialRow>
          ))}
        </EditorialSection>
      </div>
    </div>
  );
}
