'use client';
import {useEffect,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import {CONSENT_KEY,CONSENT_VERSION,makeConsent,readConsent,storeConsent,type Consent} from '@/lib/analytics/consent';
import {clearAnalyticsCookies,configureAnalytics,startAnalytics,stopAnalytics,navigateAnalytics,type AnalyticsConfig} from '@/lib/analytics/runtime';
import {installCloudflareNavigationBoundary,startCloudflareAnalytics} from '@/lib/analytics/cloudflare';
function watchConsent(update: (consent: Consent | null) => void, version=CONSENT_VERSION) {
  let timer: ReturnType<typeof setTimeout>;
  const sync = () => {
    clearTimeout(timer);
    const consent = readConsent(version);
    update(consent);
    if (consent) timer = setTimeout(sync, Math.min(consent.expiresAt - Date.now() + 10, 2147483647));
  };
  const storage = (event: StorageEvent) => {
    if (event.key === CONSENT_KEY || event.key === null) sync();
  };
  const visible = () => { if (document.visibilityState === 'visible') sync(); };
  sync();
  window.addEventListener('learntm:consent-changed', sync);
  window.addEventListener('storage', storage);
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', visible);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('learntm:consent-changed', sync);
    window.removeEventListener('storage', storage);
    window.removeEventListener('pageshow', sync);
    document.removeEventListener('visibilitychange', visible);
  };
}

function chooseConsent(choice: Consent['choice'], version=CONSENT_VERSION) {
  const saved = storeConsent(makeConsent(choice, new Date(), version));
  if ((choice === 'rejected' || !saved) && stopAnalytics()) {
    location.reload();
    return saved;
  }
  if (saved) window.dispatchEvent(new Event('learntm:consent-changed'));
  return saved;
}

export function AnalyticsConsentToggle() {
  const [accepted, setAccepted] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const version=CONSENT_VERSION;
  useEffect(() => watchConsent(consent => setAccepted(consent?.choice === 'accepted'),version), [version]);
  return <div className="my-4">
    <button type="button" role="switch" aria-checked={accepted}
      onClick={() => setStorageError(!chooseConsent(accepted ? 'rejected' : 'accepted',version))}
      className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-left text-sm font-medium text-plum-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum-700">
      ანალიტიკური ქუქი-ფაილები
      <span aria-hidden="true" className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 ${accepted ? 'bg-plum-800' : 'bg-plum-400'}`}>
        <span className={`size-5 rounded-full bg-white shadow-sm motion-safe:transition-transform ${accepted ? 'translate-x-5' : ''}`} />
      </span>
    </button>
    {storageError && <p role="alert" className="mt-2 text-sm">არჩევანი ვერ შეინახა. ანალიტიკა გამორთულია.</p>}
  </div>;
}

function ConsentBanner({choose,storageError}: {choose:(choice:Consent['choice'])=>void;storageError:boolean}){
 return <aside aria-label="კონფიდენციალურობის პარამეტრები" className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-xl rounded-2xl border border-cream-300 bg-cream-50 p-5 text-plum-900 shadow-xl sm:left-auto sm:mr-4">
 <h2 className="text-lg">კონფიდენციალურობის პარამეტრები</h2><p className="mt-2 text-sm leading-7">{'ვებგვერდის გაუმჯობესების მიზნით ვიყენებთ Google Analytics-ს. ანალიტიკური ქუქი-ფაილები მხოლოდ თქვენი თანხმობის შემთხვევაში გამოიყენება. თანხმობის გაუქმება ნებისმიერ დროს შეგიძლიათ.'}</p>
 <a href="/privacy-policy" className="mt-2 inline-block text-sm underline">კონფიდენციალურობის პოლიტიკა</a>
 {storageError?<p role="alert" className="mt-2 text-sm">არჩევანი ვერ შეინახა. ანალიტიკა გამორთულია.</p>:null}
 <div className="mt-4 grid grid-cols-2 gap-3"><button type="button" onClick={()=>choose('rejected')} className="rounded-full border border-plum-700 px-4 py-3 text-sm">არ ვეთანხმები</button><button type="button" onClick={()=>choose('accepted')} className="rounded-full border border-plum-700 px-4 py-3 text-sm">ვეთანხმები</button></div>
 </aside>;
}

/** A single document-owned beacon; Cloudflare handles supported SPA navigation itself. */
export function CloudflareAnalytics(){
 useEffect(()=>{
  clearAnalyticsCookies();
  const boundary=installCloudflareNavigationBoundary();
  startCloudflareAnalytics(()=>boundary.protectHistory());
  return ()=>boundary.dispose();
 },[]);
 return null;
}

export function AnalyticsConsent({config,preview=false}:{config:AnalyticsConfig;preview?:boolean}){
 const enabled=config.enabled,reviewedKey=JSON.stringify(config.reviewedPaths),conversionKey=JSON.stringify(config.conversionPaths);
 const path=usePathname(),search=useSearchParams().toString();const [open,setOpen]=useState(false),[storageError,setStorageError]=useState(false);
 useEffect(()=>{const currentConfig:AnalyticsConfig={enabled,reviewedPaths:JSON.parse(reviewedKey),conversionPaths:JSON.parse(conversionKey)};configureAnalytics(currentConfig);
  const unsubscribe = (enabled || preview) ? watchConsent(consent => {
    setOpen(!consent);
    if (consent?.choice === 'accepted') startAnalytics();
    else if (stopAnalytics()) location.reload();
  }) : undefined;
  const chapter=()=>navigateAnalytics();
  const leave=(event:MouseEvent)=>{const a=(event.target as Element)?.closest('a');if(!a||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.target==='_blank'||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin===location.origin&&u.pathname!==location.pathname&&(!currentConfig.reviewedPaths.includes(u.pathname)||u.search||u.hash)){const hadTag=stopAnalytics();if(hadTag){event.preventDefault();location.assign(u.href);}}};
  window.addEventListener('learntm:chapter-view',chapter);window.addEventListener('popstate',chapter);window.addEventListener('hashchange',chapter);document.addEventListener('click',leave,true);
  return()=>{unsubscribe?.();window.removeEventListener('learntm:chapter-view',chapter);window.removeEventListener('popstate',chapter);window.removeEventListener('hashchange',chapter);document.removeEventListener('click',leave,true);const hadTag=stopAnalytics();if(hadTag)location.reload();};
 },[enabled,reviewedKey,conversionKey,preview]);
 useEffect(()=>{navigateAnalytics();},[path,search]);
 function choose(choice:Consent['choice']){setStorageError(!chooseConsent(choice));}
 if(!open || (!enabled && !preview))return null;
 return <ConsentBanner choose={choose} storageError={storageError}/>;
}
