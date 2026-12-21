import {headers} from 'next/headers';
import {Suspense} from 'react';
import {AnalyticsConsent} from './analytics-consent';
import {analyticsActivationEnabled} from '@/lib/analytics/activation';
function paths(value:string|undefined){try{const parsed=JSON.parse(value??'[]');return Array.isArray(parsed)?parsed.filter((p):p is string=>typeof p==='string'&&/^\/(?:[a-z0-9-]+\/?)*$/.test(p)):[];}catch{return[];}}
export async function AnalyticsProvider(){
 const requestHeaders=await headers(),host=requestHeaders.get('host'),path=requestHeaders.get('x-learntm-public-path')??'';
 if(process.env.NODE_ENV==='development'&&path==='/discovery-review')return null;
 if(/^\/(admin|api)(\/|$)/.test(path))return null;
 const enabled=analyticsActivationEnabled()&&host==='www.learntm.ge';
 return <Suspense fallback={null}><AnalyticsConsent config={{enabled,reviewedPaths:paths(process.env.ANALYTICS_REVIEWED_PATHS),conversionPaths:paths(process.env.ANALYTICS_CONVERSION_PATHS)}}/></Suspense>;
}
