export const CONSENT_KEY='learntm-analytics-consent';
// Change only after approval of a material change to purposes/disclosures.
export const CONSENT_VERSION=1;
// A different recipient and disclosure require a new choice, independent of GA4.
export const CLOUDFLARE_CONSENT_VERSION=2;
export type Consent={version:number;choice:'accepted'|'rejected';createdAt:number;expiresAt:number};
export function makeConsent(choice:Consent['choice'],now=new Date(),version=CONSENT_VERSION):Consent{
 const expiry=new Date(now);const day=expiry.getUTCDate();expiry.setUTCDate(1);expiry.setUTCMonth(expiry.getUTCMonth()+6);const last=new Date(Date.UTC(expiry.getUTCFullYear(),expiry.getUTCMonth()+1,0)).getUTCDate();expiry.setUTCDate(Math.min(day,last));
 return{version,choice,createdAt:now.getTime(),expiresAt:expiry.getTime()};
}
export function parseConsent(raw:string|null,now=Date.now(),version=CONSENT_VERSION):Consent|null{
 try{const c=JSON.parse(raw??'null');return c&&c.version===version&&['accepted','rejected'].includes(c.choice)&&Number.isFinite(c.createdAt)&&Number.isFinite(c.expiresAt)&&c.createdAt<=now&&c.expiresAt>now&&c.expiresAt<=makeConsent(c.choice,new Date(c.createdAt),version).expiresAt?c:null;}catch{return null;}
}
export function readConsent(version=CONSENT_VERSION):Consent|null{try{return parseConsent(localStorage.getItem(CONSENT_KEY),Date.now(),version);}catch{return null;}}
export function storeConsent(c:Consent):boolean{try{localStorage.setItem(CONSENT_KEY,JSON.stringify(c));return true;}catch{try{localStorage.removeItem(CONSENT_KEY);}catch{}return false;}}
