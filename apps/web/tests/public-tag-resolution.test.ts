import assert from 'node:assert/strict';
import {test} from 'node:test';
import {resolvePublicTagSets} from '../src/server/services/public-tag-resolution';

test('catalog shares batched merge reads without changing order or deduplication',async()=>{
  const rows=[{id:'a',mergedIntoId:'b'},{id:'b',mergedIntoId:null},{id:'c',mergedIntoId:null}];
  let calls=0;
  const result=await resolvePublicTagSets(async ids=>{calls++;return rows.filter(row=>ids.includes(row.id));},Array.from({length:100},()=>['A','c','b','a']));
  assert.equal(calls,1);assert(result.every(ids=>JSON.stringify(ids)==='["b","c"]'));
});
test('deleted tags disappear without losing articles; cycle and depth limits remain',async()=>{
  assert.deepEqual(await resolvePublicTagSets(async()=>[],[['missing']]),[[]]);
  await assert.rejects(resolvePublicTagSets(async ids=>ids.map(id=>({id,mergedIntoId:id==='a'?'b':'a'})),[['a']]),/cycle/);
  await assert.rejects(resolvePublicTagSets(async ids=>ids.map(id=>({id,mergedIntoId:String(Number(id)+1)})),[['0']]),/depth/);
  let calls=0;
  await resolvePublicTagSets(async ids=>{calls++;assert(ids.length<=128);return ids.map(id=>({id,mergedIntoId:null}));},[Array.from({length:300},(_,n)=>String(n))]);
  assert.equal(calls,3);
});
