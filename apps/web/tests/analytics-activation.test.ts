import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyticsActivationEnabled,analyticsPolicyPresentation,showApprovedAnalyticsPolicy} from '../src/lib/analytics/activation';
import {analyticsPrivacyPolicyMarkdown,inactivePrivacyPolicyMarkdown,privacyPolicyMarkdown} from '../src/content/privacy-policy';
test('production policy and analytics use the same two approval flags and publication date',()=>{
 for(const enabled of ['true','false',undefined])for(const approved of ['true','false',undefined]){const env={NODE_ENV:'production',ANALYTICS_ENABLED:enabled,ANALYTICS_ACTIVATION_APPROVED:approved,ANALYTICS_POLICY_PUBLICATION_DATE:'2026-12-01'},expected=enabled==='true'&&approved==='true';assert.equal(analyticsActivationEnabled(env),expected);assert.equal(showApprovedAnalyticsPolicy(env),expected);}
});
test('development policy review does not activate analytics',()=>{const env={NODE_ENV:'development',ANALYTICS_ENABLED:'true',ANALYTICS_ACTIVATION_APPROVED:'true'};assert.equal(showApprovedAnalyticsPolicy(env),true);assert.equal(analyticsActivationEnabled(env),false);assert.equal(showApprovedAnalyticsPolicy({NODE_ENV:'production'}),false);});
test('missing, malformed, impossible or future dates keep production policy and analytics inactive',()=>{
 for(const date of [undefined,'2026-2-01','2026-02-30','2999-01-01']){
  const env={NODE_ENV:'production',ANALYTICS_ENABLED:'true',ANALYTICS_ACTIVATION_APPROVED:'true',ANALYTICS_POLICY_PUBLICATION_DATE:date};
  assert.equal(analyticsActivationEnabled(env),false);
  assert.deepEqual(analyticsPolicyPresentation(env),{analyticsPolicyPublished:false,analyticsPolicyDate:undefined});
 }
});
test('the activated policy presentation uses the configured Georgian publication date',()=>{
 const env={NODE_ENV:'production',ANALYTICS_ENABLED:'true',ANALYTICS_ACTIVATION_APPROVED:'true',ANALYTICS_POLICY_PUBLICATION_DATE:'2026-12-01'};
 const active=analyticsPolicyPresentation(env);
 assert.deepEqual(active,{analyticsPolicyPublished:true,analyticsPolicyDate:'1 დეკემბერი, 2026'});
 const published=analyticsPrivacyPolicyMarkdown(active.analyticsPolicyDate);
 assert.ok(published.includes('**ბოლო განახლება:** 1 დეკემბერი, 2026'));
 assert.equal(published.replace('**ბოლო განახლება:** 1 დეკემბერი, 2026','**ბოლო განახლება:** 22 ნოემბერი, 2026'),privacyPolicyMarkdown);
 assert.ok(inactivePrivacyPolicyMarkdown.includes('**ბოლო განახლება:** 22 ნოემბერი, 2026'));
 assert.equal(analyticsPrivacyPolicyMarkdown(),privacyPolicyMarkdown);
 assert.deepEqual(analyticsPolicyPresentation({...env,ANALYTICS_ENABLED:'false'}),{analyticsPolicyPublished:false,analyticsPolicyDate:undefined});
});
