import type {ReactNode} from 'react';
import {contentGraph,jsonLdString} from '@/lib/seo/structured-data';
import {staticDescriptor} from '@/lib/seo/static-content';
/** Keep page-specific graph data in the route, so shared layouts cannot retain a previous page's graph. */
export function withStaticContent<P extends object>(path:string,Page:(props:P)=>ReactNode|Promise<ReactNode>){
 return function StaticPage(props:P){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdString(contentGraph(staticDescriptor(path)!))}}/><Page {...props}/></>;};
}
