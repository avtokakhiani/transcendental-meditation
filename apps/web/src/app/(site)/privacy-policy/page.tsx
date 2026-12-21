import {withStaticContent} from '@/components/seo/static-page';
import {contentMetadata} from '@/server/content-metadata';
import {staticDescriptor} from '@/lib/seo/static-content';
import type { Metadata } from 'next';
import { PrivacyContent } from '@/components/privacy/privacy-content';
import {showApprovedAnalyticsPolicy} from '@/lib/analytics/activation';

export const metadata: Metadata = {
  ...contentMetadata(staticDescriptor('/privacy-policy')!), title: 'კონფიდენციალურობის პოლიტიკა', robots: { index: false, follow: false } };

function PrivacyPolicyPage() {
  return <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
    <PrivacyContent titleId="privacy-policy-heading" analyticsPolicyPublished={showApprovedAnalyticsPolicy()} />
  </section>;
}

export default withStaticContent("/privacy-policy",PrivacyPolicyPage);
