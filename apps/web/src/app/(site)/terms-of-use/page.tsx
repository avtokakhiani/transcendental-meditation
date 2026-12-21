import {withStaticContent} from '@/components/seo/static-page';
import {contentMetadata} from '@/server/content-metadata';
import {staticDescriptor} from '@/lib/seo/static-content';
import type { Metadata } from 'next';
import { TermsContent } from '@/components/privacy/terms-content';

export const metadata: Metadata = {
  ...contentMetadata(staticDescriptor('/terms-of-use')!), title: 'გამოყენების პირობები', robots: { index: false, follow: false } };

function TermsOfUsePage() {
  return <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
    <TermsContent titleId="terms-of-use-heading" />
  </section>;
}

export default withStaticContent("/terms-of-use",TermsOfUsePage);
