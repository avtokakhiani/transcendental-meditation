import 'server-only';
import { staticDescriptor } from '@/lib/seo/static-content';
import { PUBLIC_LANDINGS } from '@/lib/seo/public-content';
import { publicArticleCatalog } from '@/server/public-articles';
import { prisma } from '@/server/db';
import { publicCategories } from '@/server/public-taxonomy';
import { publishedBookHeader } from '@/server/services/books';
import { listPublishedEvergreen } from '@/server/services/published-articles';

type ContentRow = { path: string; label: string; count: number };
const contentLimit = 10000;

export async function contentRankings(rows: Report['requestPath']) {
  // A partial path ranking can omit enough chapters to change even the first place.
  if (rows.length >= contentLimit) return null;
  const counts = new Map<string, number>();
  for (const row of rows) {
    const raw = row.dimensions?.requestPath;
    if (!raw?.startsWith('/')) continue;
    const path = raw.replace(/\/$/, '') || '/';
    counts.set(path, (counts.get(path) ?? 0) + row.count);
  }
  const pages: ContentRow[] = [];
  const articles: ContentRow[] = [];
  const books: ContentRow[] = [];
  function add(group: ContentRow[], path: string, label: string, count = counts.get(path)) {
    if (count) group.push({ path, label, count });
  }

  for (const path of [...PUBLIC_LANDINGS, '/terms-of-use']) {
    const page = staticDescriptor(path || '/');
    if (page) add(pages, path || '/', page.title);
  }
  if ([...counts.keys()].some(path => path.startsWith('/blog/category/'))) {
    for (const category of await publicCategories()) add(pages, '/blog/category/' + category.slug, category.name);
  }
  if ([...counts.keys()].some(path => path.startsWith('/blog/'))) {
    const [articlesForListing, evergreen] = await Promise.all([
      publicArticleCatalog(),
      listPublishedEvergreen(prisma),
    ]);
    const catalog = [...articlesForListing, ...evergreen];
    const canonical = new Set(catalog.map(article => article.canonicalSlug));
    const unknown = [...counts.keys()].flatMap(path => {
      const slug = /^\/blog\/([a-z0-9-]+)$/.exec(path)?.[1];
      return slug && !canonical.has(slug) ? [slug] : [];
    });
    if (unknown.length) {
      const aliases = await prisma.postSlugAlias.findMany({
        where: { slug: { in: unknown } },
        select: { slug: true, post: { select: { slug: true } } },
      });
      for (const alias of aliases) {
        const path = '/blog/' + alias.post.slug;
        counts.set(path, (counts.get(path) ?? 0) + (counts.get('/blog/' + alias.slug) ?? 0));
      }
    }
    for (const article of catalog) {
      const title = article.revision.displayHeading?.trim() || article.revision.title;
      add(article.kind === 'article' ? articles : pages, '/blog/' + article.canonicalSlug, title);
    }
  }

  const slugs = new Set<string>();
  for (const path of counts.keys()) {
    const slug = /^\/books\/([a-z0-9-]+)(?:\/[1-9]\d*)?$/.exec(path)?.[1];
    if (slug) slugs.add(slug);
  }
  if (slugs.size) {
    const published = await prisma.book.findMany({
      where: {
        status: 'published',
        OR: [{ slug: { in: [...slugs] } }, { slugAliases: { some: { slug: { in: [...slugs] } } } }],
      },
      select: { slug: true, slugAliases: { select: { slug: true } } },
    });
    for (const { slug, slugAliases } of published) {
      const book = await publishedBookHeader(prisma, slug);
      if (!book) continue;
      let views = 0;
      for (const key of new Set([slug, ...slugAliases.map(alias => alias.slug)])) {
        const path = '/books/' + key;
        views += counts.get(path) ?? 0;
        for (const number of book.pageNumbers) views += counts.get(path + '/' + number) ?? 0;
      }
      add(books, '/books/' + slug, book.title, views);
    }
  }
  for (const group of [pages, articles, books]) {
    group.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ka'));
  }
  return { pages, articles, books };
}

const day = 86400000;
const offset = 4 * 3600000; // Asia/Tbilisi throughout the supported window
export const localDay = (time: number) => new Date(time + offset).toISOString().slice(0, 10);

export function period(params: Record<string, string | string[] | undefined>, now = Date.now()) {
  const today = localDay(now);
  const midnight = Date.parse(today) - offset;
  const range = String(params.range ?? '7');
  let end = midnight;
  let start = end - 7 * day;
  if (range === 'today') {
    start = midnight;
    end = now;
  } else if (range === 'custom') {
    start = Date.parse(String(params.from)) - offset;
    end = Math.min(now, Date.parse(String(params.to)) - offset + day);
    if (!Number.isFinite(start + end) || localDay(start) !== params.from || localDay(end - 1) !== params.to ||
        start < now - 184 * day || end <= start || end - start > 93 * day) return null;
  } else if (['1', '7', '28', '90'].includes(range)) {
    start = end - Number(range) * day;
  }
  return { start, end, partial: end > midnight, earliest: localDay(midnight - 183 * day), today };
}

export async function records(start: number, end: number) {
  const where = { createdAt: { gte: new Date(start), lt: new Date(end) }, processingRestrictedAt: null };
  const groups = await prisma.meetingRegistration.groupBy({ by: ['meetingId'], where, _count: true });
  const [inquiries, meetings] = await Promise.all([
    prisma.corporateInquiry.count({ where }),
    prisma.introductoryMeeting.findMany({
      where: { id: { in: groups.map(group => group.meetingId) } },
      select: { id: true, startsAt: true, format: true }, orderBy: { startsAt: 'desc' }
    })
  ]);
  const counts = new Map(groups.map(group => [group.meetingId, group._count]));
  return {
    inquiries, registrations: groups.reduce((total, group) => total + group._count, 0),
    meetings: meetings.map(m => ({ ...m, count: counts.get(m.id) }))
  };
}

type Row = {
  count: number;
  dimensions?: Record<string, string>;
  avg: { sampleInterval: number };
  sum?: { visits: number; lcpTotal: number; inpTotal: number; clsTotal: number };
  quantiles?: { largestContentfulPaintP75: number; interactionToNextPaintP75: number; cumulativeLayoutShiftP75: number };
};
type Report = Record<string, Row[]> & { total: Row[]; trend: Row[]; vitals: Row[]; requestPath: Row[] };
const cache = new Map<string, { until: number; result: Promise<Report | null> }>();
const host = 'www.learntm.ge';

async function query(start: number, end: number, detail: boolean): Promise<Report> {
  const { CLOUDFLARE_ANALYTICS_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_ANALYTICS_HOST: configured } = process.env;
  if (!token || !account || configured !== host) throw Error('Analytics configuration');
  const filter = `filter:{requestHost:"${host}" datetime_geq:"${new Date(start).toISOString().slice(0,19)}Z" datetime_lt:"${new Date(end).toISOString().slice(0,19)}Z"}`;
  const traffic = 'rumPageloadEventsAdaptiveGroups';
  const fields = 'count avg{sampleInterval} sum{visits}';
  const queries = [
    `total:${traffic}(limit:1 ${filter}){${fields}}`,
    `trend:${traffic}(limit:2300 ${filter}){${fields} dimensions{datetimeHour}}`
  ];
  if (detail) {
    for (const field of ['requestPath','refererHost','countryName','deviceType','userAgentBrowser']) {
      queries.push(`${field}:${traffic}(limit:${field === 'requestPath' ? contentLimit : 1000} orderBy:[count_DESC] ${filter}){count avg{sampleInterval} dimensions{${field}}}`);
    }
    queries.push(`vitals:rumWebVitalsEventsAdaptiveGroups(limit:1 ${filter}){
      count avg{sampleInterval} sum{lcpTotal inpTotal clsTotal}
      quantiles{largestContentfulPaintP75 interactionToNextPaintP75 cumulativeLayoutShiftP75}
    }`);
  }
  const response = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: `query($account:String!){viewer{accounts(filter:{accountTag:$account}){${queries.join(' ')}}}}`, variables: { account } })
  });
  if (!response.ok) throw Error('Analytics unavailable');
  const body = await response.json();
  const data: Report = body.data?.viewer?.accounts?.[0];
  if (body.errors?.length || !data || queries.some(q => !Array.isArray(data[q.split(':')[0]!]))) throw Error('Analytics incomplete');
  return data;
}

export function analytics(start: number, end: number, detail = true) {
  const key = [start, Math.ceil(end / 600000), detail].join('/');
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.result;
  if (cache.size >= 64) cache.delete(cache.keys().next().value!);
  const entry = { until: Date.now() + 600000, result: query(start, end, detail).catch(() => {
    entry.until = Date.now() + 60000;
    return null;
  }) };
  cache.set(key, entry);
  return entry.result;
}

export function buckets(report: Report, start: number, end: number) {
  const hourly = end - start <= day;
  const step = hourly ? 3600000 : day;
  const bins = new Map<number, { label: string; views: number; visits: number }>();
  for (let time = start; time < end; time += step) {
    bins.set(time, { label: hourly ? new Date(time + offset).toISOString().slice(11,16) : localDay(time), views: 0, visits: 0 });
  }
  for (const row of report.trend) {
    const time = Date.parse(row.dimensions!.datetimeHour!);
    const bin = bins.get(hourly ? time : Date.parse(localDay(time)) - offset);
    if (!bin) continue;
    bin.views += row.count;
    bin.visits += row.sum!.visits;
  }
  return Array.from(bins.values());
}
