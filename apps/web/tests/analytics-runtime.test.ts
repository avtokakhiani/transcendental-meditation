import assert from 'node:assert/strict';
import {test} from 'node:test';
import {CONSENT_KEY,makeConsent} from '../src/lib/analytics/consent';
import {configureAnalytics,startAnalytics,stopAnalytics,trackPageView,trackConfirmedSuccess,permitted} from '../src/lib/analytics/runtime';
test('basic consent mode: no pre-consent tag, no unsafe payloads, visible visits only and immediate withdrawal',()=>{
 const originals=new Map(['window','document','location','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const storage=new Map<string,string>();const scripts:Array<{onload?:()=>void;remove:()=>void;src?:string}>=[];
 const location={hostname:'www.learntm.ge',protocol:'https:',pathname:'/books/example/1',search:'',hash:''};
 let formVisible=false;
 const window:Record<string,unknown>={};const document={cookie:'_ga=synthetic',querySelectorAll:()=>formVisible?[{getClientRects:()=>[{}]}]:[],head:{append(s:typeof scripts[number]){scripts.push(s);}},createElement(){return{remove(){}};}};
 try{
  for(const [key,value] of Object.entries({window,document,location,localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v)}}))Object.defineProperty(globalThis,key,{value,configurable:true});
  configureAnalytics({enabled:true,reviewedPaths:['/books/example/1','/books/example/2'],conversionPaths:['/books/example/2']});
  startAnalytics();assert.equal(scripts.length,0);assert.equal(window.gtag,undefined);
  storage.set(CONSENT_KEY,JSON.stringify(makeConsent('rejected')));startAnalytics();assert.equal(scripts.length,0);
  const beforeConsentReceipt={};trackConfirmedSuccess('corporate_inquiry',beforeConsentReceipt);
  storage.set(CONSENT_KEY,JSON.stringify(makeConsent('accepted')));startAnalytics();assert.equal(scripts.length,1);scripts[0]!.onload?.();
  const queue=window.dataLayer as Array<ArrayLike<unknown>>;const events=()=>queue.map(x=>Array.from(x)).filter(x=>x[0]==='event');
  const commands=queue.map(x=>Array.from(x));
  const setIndex=commands.findIndex(x=>x[0]==='set');
  assert.deepEqual(commands[setIndex],['set',{send_page_view:false}]);
  assert(setIndex<commands.findIndex(x=>x[0]==='js')&&setIndex<commands.findIndex(x=>x[0]==='config'));
  assert.equal(events().length,1);trackPageView();trackPageView();assert.equal(events().length,1);
  // Prefetching is not observable by the tracker. Only an actual visible URL change counts.
  location.pathname='/books/example/2';trackPageView();assert.equal(events().length,2);
  trackConfirmedSuccess('corporate_inquiry',beforeConsentReceipt);assert.equal(events().length,2);
  const receipt={name:'private',registrationId:'private',email:'private@example.invalid'};trackConfirmedSuccess('introductory_meeting_registration',receipt);trackConfirmedSuccess('introductory_meeting_registration',receipt);assert.equal(events().length,3);
  assert(!JSON.stringify(queue).includes('private'));assert(!JSON.stringify(queue).includes('registrationId'));
  location.pathname='/books/example/1';trackPageView();assert.equal(events().length,4); // history return is a new visit
  formVisible=true;assert(!permitted());location.pathname='/books/example/2';assert(permitted());formVisible=false;location.pathname='/books/example/1';
  location.search='?email=private';assert(!permitted());trackPageView();assert.equal(events().length,4);
  location.search='';location.pathname='/health';assert(!permitted());trackPageView();assert.equal(events().length,4);
  assert(stopAnalytics());assert.equal(window['ga-disable-G-6CXE9788B9'],true);assert.equal(queue.length,0);assert.equal(window.gtag,undefined);
  location.pathname='/books/example/1';storage.set(CONSENT_KEY,JSON.stringify(makeConsent('accepted')));startAnalytics();const late=scripts.at(-1)!;storage.set(CONSENT_KEY,JSON.stringify(makeConsent('rejected')));stopAnalytics();late.onload?.();assert.equal(window.gtag,undefined);assert.equal((window.dataLayer as unknown[]).length,0);
  location.hostname='localhost';assert(!permitted());
 }finally{stopAnalytics();for(const [key,value]of originals){if(value)Object.defineProperty(globalThis,key,value);else Reflect.deleteProperty(globalThis,key);}}
});
