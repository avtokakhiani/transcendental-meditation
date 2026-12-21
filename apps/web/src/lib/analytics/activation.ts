type ActivationEnvironment={NODE_ENV?:string;ANALYTICS_ENABLED?:string;ANALYTICS_ACTIVATION_APPROVED?:string};
/** One activation decision for the analytics provider and the matching legal text. */
export function analyticsActivationEnabled(env:ActivationEnvironment=process.env){
 return env.NODE_ENV==='production'&&env.ANALYTICS_ENABLED==='true'&&env.ANALYTICS_ACTIVATION_APPROVED==='true';
}
/** Development previews the approved text; inactive production retains its current policy. */
export function showApprovedAnalyticsPolicy(env:ActivationEnvironment=process.env){
 return env.NODE_ENV==='development'||analyticsActivationEnabled(env);
}
