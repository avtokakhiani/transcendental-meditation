type ActivationEnvironment={NODE_ENV?:string;ANALYTICS_ENABLED?:string;ANALYTICS_ACTIVATION_APPROVED?:string;ANALYTICS_POLICY_PUBLICATION_DATE?:string;CLOUDFLARE_ANALYTICS_ENABLED?:string;CLOUDFLARE_ANALYTICS_ACTIVATION_APPROVED?:string;CLOUDFLARE_ANALYTICS_POLICY_PUBLICATION_DATE?:string};

/** The approved policy takes effect on its actual publication date in Tbilisi. */
function publicationDate(value:string|undefined){
 if(!value||!/^\d{4}-\d{2}-\d{2}$/.test(value))return;
 const date=new Date(value+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value)return;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 if(value>today)return;
 return date;
}
/** One activation decision for the analytics provider and the matching legal text. */
export function analyticsActivationEnabled(env:ActivationEnvironment=process.env){
 return env.NODE_ENV==='production'&&env.CLOUDFLARE_ANALYTICS_ENABLED!=='true'&&env.ANALYTICS_ENABLED==='true'&&env.ANALYTICS_ACTIVATION_APPROVED==='true'&&Boolean(publicationDate(env.ANALYTICS_POLICY_PUBLICATION_DATE));
}
export function cloudflareAnalyticsActivationEnabled(env:ActivationEnvironment=process.env){
 return env.NODE_ENV==='production'&&env.CLOUDFLARE_ANALYTICS_ENABLED==='true'&&env.CLOUDFLARE_ANALYTICS_ACTIVATION_APPROVED==='true'&&Boolean(publicationDate(env.CLOUDFLARE_ANALYTICS_POLICY_PUBLICATION_DATE));
}
/** Development previews the approved text; inactive production retains its current policy. */
export function showApprovedAnalyticsPolicy(env:ActivationEnvironment=process.env){
 return env.NODE_ENV==='development'||analyticsActivationEnabled(env)||cloudflareAnalyticsActivationEnabled(env);
}

export type AnalyticsPolicyPresentation={analyticsPolicyPublished:boolean;analyticsPolicyDate?:string;analyticsProvider?:'cloudflare'};

/** Pass only the matching display date to the policy's client-side modal. */
export function analyticsPolicyPresentation(env:ActivationEnvironment=process.env):AnalyticsPolicyPresentation{
 const analyticsPolicyPublished=showApprovedAnalyticsPolicy(env);
 const cloudflare=cloudflareAnalyticsActivationEnabled(env)||env.NODE_ENV==='development';
 const date=analyticsPolicyPublished?publicationDate(cloudflare?env.CLOUDFLARE_ANALYTICS_POLICY_PUBLICATION_DATE:env.ANALYTICS_POLICY_PUBLICATION_DATE):undefined;
 const month=date?new Intl.DateTimeFormat('ka-GE',{month:'long',timeZone:'UTC'}).format(date):undefined;
 return {analyticsPolicyPublished,analyticsPolicyDate:date?`${date.getUTCDate()} ${month}, ${date.getUTCFullYear()}`:undefined,...(cloudflare?{analyticsProvider:'cloudflare' as const}:{})};
}
