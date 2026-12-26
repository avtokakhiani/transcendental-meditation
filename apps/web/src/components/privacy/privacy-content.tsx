import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import { analyticsPrivacyPolicyMarkdown,cloudflarePrivacyPolicyMarkdown,inactivePrivacyPolicyMarkdown } from '@/content/privacy-policy';
import type {AnalyticsPolicyPresentation} from '@/lib/analytics/activation';
import { AnalyticsConsentToggle } from './analytics-consent';
import styles from './privacy.module.css';

export function PrivacyContent({ titleId,analyticsPolicyPublished=false,analyticsPolicyDate,analyticsProvider }: { titleId: string } & Partial<AnalyticsPolicyPresentation>) {
  const cloudflare=analyticsProvider==='cloudflare';
  const markdown=analyticsPolicyPublished?(cloudflare?cloudflarePrivacyPolicyMarkdown(analyticsPolicyDate):analyticsPrivacyPolicyMarkdown(analyticsPolicyDate)):inactivePrivacyPolicyMarkdown;
  return <LegalContent analyticsToggle={analyticsPolicyPublished} cloudflare={cloudflare} titleId={titleId} markdown={markdown} />;
}

export function LegalContent({ titleId, markdown, analyticsToggle = false, cloudflare=false }: { titleId: string; markdown: string; analyticsToggle?: boolean; cloudflare?:boolean }) {
  return <article className={styles.policy}>
    <ReactMarkdown
      urlTransform={(url, key) => key === 'href' && /^tel:\+?\d+$/.test(url) ? url : defaultUrlTransform(url)}
      components={{
        h1: ({ children }) => <h1 id={titleId}>{children}</h1>,
        p: ({ children }) => <>
          <p>{children}</p>
          {analyticsToggle && !cloudflare && typeof children === 'string' && children.startsWith('ანალიტიკური ქუქი-ფაილების გამოყენებაზე თანხმობის შეცვლა') &&
            <AnalyticsConsentToggle />}
        </>,
      }}
    >{markdown}</ReactMarkdown>
  </article>;
}
