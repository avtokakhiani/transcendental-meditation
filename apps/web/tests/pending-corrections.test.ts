import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applyPublicCategories} from '../src/server/services/public-category-resolution';
import type {PublishedArticle} from '../src/server/services/published-articles';
import {analyticsActivationEnabled} from '../src/lib/analytics/activation';
import {resolveTagIds} from '../src/server/services/taxonomy';
test('published categories resolve current names and casing, retire old categories and retain articles',()=>{
 const articles=[{category:'Old label',categoryIds:['AA'],primaryCategoryId:'aa'},{category:'ძილი',categoryIds:['retired']},{category:'ვასტუ',categoryIds:[]}] as PublishedArticle[];
 applyPublicCategories(articles,[{id:'aa',name:'მედიტაცია',isActive:true},{id:'retired',name:'ძილი',isActive:false},{id:'v',name:'ვასტუ',isActive:true}]);
 assert.equal(articles.length,3);assert.equal(articles[0]?.category,'მედიტაცია');assert.deepEqual(articles[0]?.categoryIds,['aa']);assert.equal(articles[1]?.category,'');assert.equal(articles[2]?.primaryCategoryId,'v');
});

test('new and renamed admin categories resolve dynamically without a name allowlist',()=>{
 const articles=[{category:'Previous name',categoryIds:['NEW'],primaryCategoryId:'new'}] as PublishedArticle[];
 applyPublicCategories(articles,[{id:'new',name:'New administrator category',isActive:true}]);
 assert.equal(articles[0]?.category,'New administrator category');
 applyPublicCategories(articles,[{id:'new',name:'Renamed administrator category',isActive:true}]);
 assert.equal(articles[0]?.category,'Renamed administrator category');
});
test('footer activation uses the existing production approval gate',()=>{
 assert(!analyticsActivationEnabled({NODE_ENV:'production'}));assert(!analyticsActivationEnabled({NODE_ENV:'development',ANALYTICS_ENABLED:'true',ANALYTICS_ACTIVATION_APPROVED:'true'}));
 assert(analyticsActivationEnabled({NODE_ENV:'production',ANALYTICS_ENABLED:'true',ANALYTICS_ACTIVATION_APPROVED:'true'}));
});
test('stale revision tag IDs are ignored after permanent deletion without assigning replacement tags',async()=>{
 const tx={editorialTag:{findUnique:async({where}:{where:{id:string}})=>where.id==='deleted'?null:{id:where.id,mergedIntoId:null}}};
 assert.deepEqual(await resolveTagIds(tx as unknown as Parameters<typeof resolveTagIds>[0],['deleted','kept']),['kept']);
});
