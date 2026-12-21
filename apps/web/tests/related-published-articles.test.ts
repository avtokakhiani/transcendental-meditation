import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relatedPublishedArticles,type PublishedArticle} from '../src/server/services/published-articles';

function article(slug:string, values:Partial<PublishedArticle>={}):PublishedArticle {
  return {slug,canonicalSlug:slug,postId:slug,publishedAt:'2026-12-01',tagIds:[],categoryIds:[],category:'',...values} as PublishedArticle;
}
test('shared tags outrank every category match; unrelated articles fill by newest publication',()=>{
  const current=article('current',{tagIds:['tag'],categoryIds:['a','b','c'],primaryCategoryId:'d'});
  const catalog=[current,article('fallback-old'),article('category',{categoryIds:['a','b','c'],primaryCategoryId:'d'}),
    article('tag',{tagIds:['tag'],publishedAt:'2026-01-01'}),article('fallback-new',{publishedAt:'2026-12-10'})];
  const before=JSON.stringify(catalog);
  assert.deepEqual(relatedPublishedArticles('current',catalog).map(a=>a.slug),['tag','category','fallback-new','fallback-old']);
  assert.equal(JSON.stringify(catalog),before);
});
test('deduplicates shared tag/category IDs and excludes current identities, aliases and duplicate URLs',()=>{
  const current=article('current',{tagIds:['a','b'],primaryCategoryId:'category'});
  const first=article('first',{tagIds:['a','b'],categoryIds:['category']});
  const catalog=[current,article('current-alias',{postId:'current'}),first,
    article('duplicate-id',{postId:'first'}),article('duplicate-url',{canonicalSlug:'first'}),
    article('repeated-tag',{tagIds:['a','a','a']}),article('category',{primaryCategoryId:'category'})];
  assert.deepEqual(relatedPublishedArticles('current',catalog).map(a=>a.slug),['first','repeated-tag','category']);
});
test('untagged and legacy articles retain category priority and latest fallback without an added display cap',()=>{
  const current=article('current',{category:'sleep'});
  const catalog=[current,article('same',{category:'sleep',publishedAt:'2026-01-01'}),
    ...Array.from({length:8},(_,i)=>article('latest-'+i,{publishedAt:`2026-12-${String(i+1).padStart(2,'0')}`}))];
  const result=relatedPublishedArticles('current',catalog);
  assert.equal(result.length,9);assert.equal(result[0]?.slug,'same');assert.equal(result[1]?.slug,'latest-7');
  assert.deepEqual(relatedPublishedArticles('missing',catalog),[]);
  assert.deepEqual(relatedPublishedArticles('current',[current]),[]);
});
