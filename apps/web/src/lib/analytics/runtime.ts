import {readConsent} from './consent';
export const MEASUREMENT_ID='G-6CXE9788B9';
export type AnalyticsConfig={enabled:boolean;reviewedPaths:string[];conversionPaths:string[]};
type AnalyticsWindow=Window&{dataLayer?:unknown[];gtag?:(...args:unknown[])=>void};
let config:AnalyticsConfig={enabled:false,reviewedPaths:[],conversionPaths:[]},script:HTMLScriptElement|null=null,epoch=0,loaded=false,lastPath:string|null=null;
const receipts=new WeakSet<object>();
function approvedPath(path:string){return path!=='/discovery-review'&&/^\/(?:[a-z0-9-]+\/?)*$/.test(path)&&!/^\/(admin|api|_next)(\/|$)/.test(path)&&config.reviewedPaths.includes(path);}
function activeFormContext(){return Array.from(document.querySelectorAll<HTMLElement>('[data-analytics-form-context]')).some(e=>e.getClientRects().length>0);}
export function permitted(path=location.pathname){return config.enabled&&location.protocol==='https:'&&location.hostname==='www.learntm.ge'&&approvedPath(path)&&!location.search&&!location.hash&&(!activeFormContext()||config.conversionPaths.includes(path))&&readConsent()?.choice==='accepted';}
/** A form context needs its own review, even when it opens over an approved page. */
export function enterAnalyticsFormContext(destination:string){
 if(config.conversionPaths.includes(location.pathname))return false;
 const hadTag=stopAnalytics();if(hadTag){location.assign(destination);return true;}return false;
}
export function clearAnalyticsCookies(){for(const item of document.cookie.split(';')){const name=item.trim().split('=')[0]??'';if(!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name))continue;for(const domain of ['',location.hostname,'.learntm.ge'])document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'')+(location.protocol==='https:'?'; Secure':'');}}
export function stopAnalytics(){const hadTag=loaded||script!==null;loaded=false;epoch++;(window as unknown as Record<string,unknown>)['ga-disable-'+MEASUREMENT_ID]=true;script?.remove();script=null;const w=window as AnalyticsWindow;if(w.dataLayer)w.dataLayer.length=0;delete w.gtag;lastPath=null;clearAnalyticsCookies();return hadTag;}
export function configureAnalytics(value:AnalyticsConfig){config=value;}
export function startAnalytics(){
 if(!permitted()||script)return;const token=++epoch,w=window as AnalyticsWindow;
 (window as unknown as Record<string,unknown>)['ga-disable-'+MEASUREMENT_ID]=false;
 w.dataLayer=[];w.gtag=function(){w.dataLayer!.push(arguments);};
 w.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 w.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 // Prevent the Google tag from sending an initial view before the destination config is processed.
 w.gtag('set',{send_page_view:false});
 w.gtag('js',new Date());w.gtag('config',MEASUREMENT_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:'https://www.learntm.ge'+location.pathname,page_title:'learnTM.ge',page_referrer:'',ignore_referrer:true,cookie_expires:60*60*24*180,cookie_update:false});
 script=document.createElement('script');script.async=true;script.referrerPolicy='no-referrer';script.src='https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID;
 script.onload=()=>{if(token!==epoch||!permitted()){stopAnalytics();return;}loaded=true;trackPageView();};script.onerror=()=>{stopAnalytics();};document.head.append(script);
}
export function trackPageView(){
 if(!permitted()||!loaded||lastPath===location.pathname)return;lastPath=location.pathname;
 (window as AnalyticsWindow).gtag?.('event','page_view',{send_to:MEASUREMENT_ID,page_location:'https://www.learntm.ge'+location.pathname,page_title:'learnTM.ge',page_referrer:''});
}
/** Only call in the confirmed server-success branch. The receipt stays in memory, never in a payload. */
export function trackConfirmedSuccess(event:'introductory_meeting_registration'|'corporate_inquiry',receipt:object){
 if(receipts.has(receipt))return;receipts.add(receipt);
 if(!permitted()||!loaded||!config.conversionPaths.includes(location.pathname))return;
 (window as AnalyticsWindow).gtag?.('event',event,{send_to:MEASUREMENT_ID,page_location:'https://www.learntm.ge'+location.pathname,page_title:'learnTM.ge',page_referrer:''});
}
export function navigateAnalytics(){if(!permitted()){const reload=stopAnalytics();if(reload)location.reload();return;}startAnalytics();trackPageView();}
