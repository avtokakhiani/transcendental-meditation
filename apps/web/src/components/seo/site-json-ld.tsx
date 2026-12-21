import {jsonLdString,siteGraph} from '@/lib/seo/structured-data';
export function SiteJsonLd(){return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdString({'@context':'https://schema.org','@graph':siteGraph()})}}/>;}
