import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyticsActivationEnabled,showApprovedAnalyticsPolicy} from '../src/lib/analytics/activation';
test('production policy and analytics use the same two approval flags',()=>{
 for(const enabled of ['true','false',undefined])for(const approved of ['true','false',undefined]){const env={NODE_ENV:'production',ANALYTICS_ENABLED:enabled,ANALYTICS_ACTIVATION_APPROVED:approved},expected=enabled==='true'&&approved==='true';assert.equal(analyticsActivationEnabled(env),expected);assert.equal(showApprovedAnalyticsPolicy(env),expected);}
});
test('development policy review does not activate analytics',()=>{const env={NODE_ENV:'development',ANALYTICS_ENABLED:'true',ANALYTICS_ACTIVATION_APPROVED:'true'};assert.equal(showApprovedAnalyticsPolicy(env),true);assert.equal(analyticsActivationEnabled(env),false);assert.equal(showApprovedAnalyticsPolicy({NODE_ENV:'production'}),false);});
