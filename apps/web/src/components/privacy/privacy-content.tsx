import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import { privacyPolicyMarkdown,inactivePrivacyPolicyMarkdown } from '@/content/privacy-policy';
import { AnalyticsConsentToggle } from './analytics-consent';
import styles from './privacy.module.css';

export function PrivacyContent({ titleId,analyticsPolicyPublished=false }: { titleId: string;analyticsPolicyPublished?:boolean }) {
  return <LegalContent analyticsToggle={analyticsPolicyPublished} titleId={titleId} markdown={analyticsPolicyPublished?privacyPolicyMarkdown:inactivePrivacyPolicyMarkdown} />;
}

export function LegalContent({ titleId, markdown, analyticsToggle = false }: { titleId: string; markdown: string; analyticsToggle?: boolean }) {
  return <article className={styles.policy}>
    <ReactMarkdown
      urlTransform={(url, key) => key === 'href' && /^tel:\+?\d+$/.test(url) ? url : defaultUrlTransform(url)}
      components={{
        h1: ({ children }) => <h1 id={titleId}>{children}</h1>,
        p: ({ children }) => <>
          <p>{children}</p>
          {analyticsToggle && typeof children === 'string' && children.startsWith('ანალიტიკური ქუქი-ფაილების გამოყენებაზე თანხმობის შეცვლა') &&
            <AnalyticsConsentToggle />}
        </>,
      }}
    >{markdown}</ReactMarkdown>
  </article>;
}
