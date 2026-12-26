import { requirePrivacyAdministrator } from '@/server/auth';
import { analytics, buckets, localDay, period, records, titles } from './data';
import { Trend } from './trend';
import { CANONICAL_ORIGIN } from '@/lib/seo/public-content';

const panel = 'min-w-0 rounded-2xl border border-cream-300 bg-cream-50 p-4 sm:p-5';
const grid = 'grid items-start gap-4 md:grid-cols-2';
const empty = 'მონაცემები არ არის';
const production = 'www.learntm.ge';
const date = (iso: string) =>
  new Date(iso).toLocaleDateString('ka-GE', {
    timeZone: 'Asia/Tbilisi',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
const number = new Intl.NumberFormat('ka-GE');
const countries = new Intl.DisplayNames('ka-GE', { type: 'region' });
const palette = ['#3b2742', '#ad551c', '#6b5272', '#407466', '#b8a5bd', '#926545'];
type Item = { label: string; count: number; path?: string };
type Report = NonNullable<Awaited<ReturnType<typeof analytics>>>;

function Metric({
  label,
  value,
  previous,
  source,
}: {
  label: string;
  value?: number;
  previous?: number;
  source: string;
}) {
  const delta = previous != null && value != null ? value - previous : undefined;
  return (
    <div className={panel}>
      <p className="text-xs text-plum-700">{source}</p>
      <h3 className="mt-2 text-sm">{label}</h3>
      <p className="mt-2 text-3xl font-medium tabular-nums">
        {value == null ? '—' : number.format(value)}
      </p>
      {delta != null && (
        <p className="mt-1 text-xs">
          წინა პერიოდში {previous} ({delta > 0 ? '+' : ''}
          {delta})
        </p>
      )}
    </div>
  );
}

function Ranking({
  title,
  rows,
  donut = false,
  limited = false,
}: {
  title: string;
  rows: Item[];
  donut?: boolean;
  limited?: boolean;
}) {
  const total = rows.reduce((n, r) => n + r.count, 0);
  const max = Math.max(1, ...rows.map((r) => r.count));
  let angle = 0;
  const stops = rows.map((row, i) => {
    const start = angle;
    angle += (360 * row.count) / total;
    return palette[i % palette.length] + ' ' + start + 'deg ' + angle + 'deg';
  });
  return (
    <section className={panel}>
      <h3 className="mb-3 font-medium">{title}</h3>
      {!total ? (
        <p className="text-plum-700">{empty}</p>
      ) : (
        <>
          {donut && !limited && (
            <div
              aria-hidden
              className="mx-auto mb-4 grid size-32 place-items-center rounded-full"
              style={{ background: 'conic-gradient(' + stops.join(',') + ')' }}
            >
              <div className="grid size-20 place-items-center rounded-full bg-cream-50 text-lg">
                {total}
              </div>
            </div>
          )}
          <ol className="space-y-3">
            {rows.slice(0, donut ? rows.length : 10).map(({ label, count, path }, i) => (
              <li key={path ?? label}>
                <div className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    {donut && (
                      <span
                        className="mr-2 inline-block size-3 rounded-full"
                        style={{ background: palette[i % palette.length] }}
                      />
                    )}
                    {path && /^\/[a-z0-9/-]*$/.test(path) && !/^\/(admin|api)(\/|$)/.test(path) ? (
                      <a
                        className="underline decoration-plum-300 underline-offset-4 hover:decoration-plum-800"
                        href={CANONICAL_ORIGIN + path}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {label}
                        <span className="sr-only"> (ახალ ჩანართში)</span> ↗
                      </a>
                    ) : (
                      label
                    )}
                  </span>
                  <span className="tabular-nums">{number.format(count)}</span>
                  {!limited && (
                    <span className="w-14 text-right text-xs text-plum-700">
                      {((100 * count) / total).toLocaleString('ka-GE', {
                        maximumFractionDigits: 1,
                      })}
                      %
                    </span>
                  )}
                </div>
                {!donut && (
                  <div aria-hidden className="mt-1.5 h-2 rounded-full bg-cream-300">
                    <div
                      className="h-full rounded-full bg-plum-700"
                      style={{ width: (100 * count) / max + '%' }}
                    />
                  </div>
                )}
              </li>
            ))}
          </ol>
          {limited && <p className="mt-3 text-xs">არასრული სია · წილები გამოტოვებულია</p>}
        </>
      )}
    </section>
  );
}

function source(host: string) {
  if (!host) return 'პირდაპირი / უცნობი';
  if (host === 'learntm.ge' || host === production) return 'შიდა ნავიგაცია';
  const brands: Record<string, string> = {
    'facebook.com': 'Facebook',
    'fb.com': 'Facebook',
    'instagram.com': 'Instagram',
    'bing.com': 'Bing',
    'chatgpt.com': 'ChatGPT',
    'chat.openai.com': 'ChatGPT',
    'google.com': 'Google',
    'google.ru': 'Google',
    'google.de': 'Google',
    'google.fr': 'Google',
    'messenger.com': 'Messenger',
    'google.ge': 'Google',
    'google.co.uk': 'Google',
  };
  for (const [domain, brand] of Object.entries(brands))
    if (host === domain || host.endsWith('.' + domain)) return brand;
  return host;
}

const labels = new Map(
  Object.entries({
    desktop: 'კომპიუტერი',
    mobile: 'მობილური',
    tablet: 'პლანშეტი',
    Unknown: 'უცნობი',
    unknown: 'უცნობი',
    ChromeMobile: 'Chrome · მობილური',
    ChromeMobileWebview: 'Chrome · აპში',
    MobileSafari: 'Safari · მობილური',
    FirefoxMobile: 'Firefox · მობილური',
    SamsungInternet: 'Samsung ინტერნეტი',
    Edge: 'Microsoft Edge',
  }),
);

function breakdown(data: Report, field: string, translate: (s: string) => string) {
  const counts = new Map<string, number>();
  for (const row of data[field] ?? []) {
    const name = translate(row.dimensions![field] ?? '');
    counts.set(name, (counts.get(name) ?? 0) + row.count);
  }
  return [...counts].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
}

async function Traffic({ data, start, end }: { data: Report; start: number; end: number }) {
  const hourly = end - start <= 86400000;
  const points = buckets(data, start, end).map((p) => ({
    ...p,
    label: hourly ? date(localDay(start)) + ' · ' + p.label : date(p.label),
  }));
  const paths = data.requestPath.map((row) => ({
    path: row.dimensions!.requestPath!,
    count: row.count,
  }));
  const names = await titles(
    paths
      .slice(0, 10)
      .concat(
        ...[/^\/blog\/[a-z0-9-]+$/, /^\/books\/[a-z0-9-]+(?:\/\d+)?$/].map((re) =>
          paths.filter((p) => re.test(p.path)).slice(0, 20),
        ),
      )
      .map((p) => p.path),
  );
  const pages = paths.map(({ path, count }) => ({
    path,
    count,
    label: names.get(path) ?? path.replaceAll('-', ' '),
  }));
  const chapters = pages.filter((p) => /^\/books\/[a-z0-9-]+\/\d+$/.test(p.path));
  const byBook = new Map<string, number>();
  for (const chapter of chapters) {
    const path = chapter.path.slice(0, chapter.path.lastIndexOf('/'));
    byBook.set(path, (byBook.get(path) ?? 0) + chapter.count);
  }
  const limited = paths.length >= 1000;
  const hosts = breakdown(
    data,
    'refererHost',
    (s) => s.toLowerCase().replace(/\.$/, '') || 'პირდაპირი / უცნობი',
  );
  const device = breakdown(data, 'deviceType', (s) => labels.get(s) ?? (s || 'უცნობი'));
  return (
    <>
      <Trend points={points} />
      <h2 className="text-xl">ტრაფიკის წყაროები</h2>
      <div className={grid}>
        <Ranking
          title="წყარო · ნახვები"
          limited={data.refererHost!.length >= 1000}
          rows={breakdown(data, 'refererHost', (s) => source(s.toLowerCase().replace(/\.$/, '')))}
        />
        <details className={panel}>
          <summary className="cursor-pointer">დომენები ({hosts.length})</summary>
          <ul className="mt-3 max-h-64 overflow-auto">
            {hosts.map((r) => (
              <li
                key={r.label}
                className="flex justify-between gap-2 py-1 [overflow-wrap:anywhere]"
              >
                {r.label}
                <span>{r.count}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>
      <h2 className="text-xl">პოპულარული კონტენტი</h2>
      <p>ნახვები · წილი თითოეული ჯგუფის ყველა გაზომილი ნახვიდან. ნაჩვენებია მაქსიმუმ 10 შედეგი.</p>
      <div className={grid}>
        <Ranking limited={limited} title="ყველა გვერდი" rows={pages} />
        <Ranking
          limited={limited}
          title="სტატიები"
          rows={pages.filter((p) => /^\/blog\/[a-z0-9-]+$/.test(p.path))}
        />
        <Ranking
          limited={limited}
          title="წიგნის აღწერის ნახვები"
          rows={pages.filter((p) => /^\/books\/[a-z0-9-]+$/.test(p.path))}
        />
        <Ranking
          limited={limited}
          title="თავების ნახვები წიგნების მიხედვით"
          rows={[...byBook]
            .map(([path, count]) => ({ path, count, label: names.get(path) ?? path }))
            .sort((a, b) => b.count - a.count)}
        />
      </div>
      <Ranking limited={limited} title="თავების მისამართების გაზომილი ნახვები" rows={chapters} />
      <p className="text-xs">
        უწყვეტი კითხვისას ყველა გადასვლა არ აღირიცხება. ნახვა თავის დასრულებას არ ნიშნავს.
      </p>
      <h2 className="text-xl">აუდიტორია · ნახვები</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Ranking
          title="ქვეყნები"
          limited={data.countryName!.length >= 1000}
          rows={breakdown(data, 'countryName', (s) =>
            /^[A-Z]{2}$/.test(s) ? (countries.of(s) ?? s) : 'უცნობი',
          )}
        />
        <Ranking
          title="მოწყობილობები"
          donut
          limited={data.deviceType!.length >= 1000}
          rows={device}
        />
        <Ranking
          title="ბრაუზერები"
          limited={data.userAgentBrowser!.length >= 1000}
          rows={breakdown(data, 'userAgentBrowser', (s) => labels.get(s) ?? (s || 'უცნობი'))}
        />
      </div>
      <Vitals data={data} />
    </>
  );
}
function Vitals({ data }: { data: Report }) {
  const vital = data.vitals[0];
  const metrics = [
    [
      'LCP',
      'მთავარი ელემენტის გამოჩენის დრო',
      (vital?.quantiles?.largestContentfulPaintP75 ?? NaN) / 1000000,
      vital?.sum?.lcpTotal,
      2.5,
      4,
      'წმ',
      3,
    ],
    [
      'INP',
      'მოქმედებაზე რეაგირების დრო',
      (vital?.quantiles?.interactionToNextPaintP75 ?? NaN) / 1000,
      vital?.sum?.inpTotal,
      200,
      500,
      'მწმ',
      0,
    ],
    [
      'CLS',
      'განლაგების ვიზუალური ცვლილება',
      vital?.quantiles?.cumulativeLayoutShiftP75 ?? NaN,
      vital?.sum?.clsTotal,
      0.1,
      0.25,
      '',
      3,
    ],
  ] as const;
  return (
    <>
      <h2 className="text-xl">წარმადობა · Core Web Vitals</h2>
      <p>p75 — დაკვირვებების 75%-ში მაჩვენებელი ამ მნიშვნელობას არ აღემატება.</p>
      <div className="grid gap-4 xl:grid-cols-3">
        {metrics.map(([key, description, value, count, good, fair, unit, digits]) => {
          const rating = value <= good ? 'კარგი' : value <= fair ? 'გასაუმჯობესებელი' : 'ცუდი';
          const scale = fair * 1.5;
          return (
            <section key={key} className={panel}>
              <h3 className="text-lg">{key}</h3>
              <p className="mt-1 min-h-10">{description}</p>
              {count && Number.isFinite(value) ? (
                <>
                  <strong className="text-2xl">
                    {value.toFixed(digits)} {unit}
                  </strong>
                  <p
                    className={
                      value <= good
                        ? 'text-green-800'
                        : value <= fair
                          ? 'text-amber-800'
                          : 'text-red-800'
                    }
                  >
                    ● {rating}
                  </p>
                  <div aria-hidden className="relative my-4 flex h-2 rounded-full bg-red-600">
                    <div
                      className="rounded-l-full bg-green-700"
                      style={{ width: (100 * good) / scale + '%' }}
                    />
                    <div
                      className="bg-amber-500"
                      style={{ width: (100 * (fair - good)) / scale + '%' }}
                    />
                    <span
                      className="absolute -top-1 h-4 w-1 -translate-x-1/2 rounded bg-plum-900 ring-2 ring-white"
                      style={{ left: Math.min(100, (value / scale) * 100) + '%' }}
                    />
                  </div>
                  <p className="text-xs">
                    კარგი ≤ {good} {unit} · ცუდი &gt; {fair} {unit}
                  </p>
                </>
              ) : (
                <p>{empty}</p>
              )}
              <p className="mt-2 text-xs">
                {count ?? 0} დაკვირვება{' '}
                {count && count < 30 ? '· მცირე ნიმუში, შედეგი არასტაბილურია' : ''}
              </p>
            </section>
          );
        })}
      </div>
    </>
  );
}
export default async function Statistics({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePrivacyAdministrator();
  const params = await searchParams;
  const range = period(params);
  if (!range)
    return (
      <p role="alert">
        აირჩიეთ მაქსიმუმ 93 დღე ბოლო 184 დღიდან.{' '}
        <a className="underline" href="/admin/statistics">
          დაბრუნება
        </a>
      </p>
    );
  const { start, end, today, earliest, partial } = range;
  const before = start - (end - start);
  const compare = !partial && before >= Date.now() - 184 * 86400000;
  const [data, db, prior, previousDb] = await Promise.all([
    analytics(start, end),
    records(start, end).catch(() => null),
    compare ? analytics(before, start, false) : null,
    compare ? records(before, start).catch(() => null) : null,
  ]);
  const total = data?.total[0];
  const covered = (report: Report, from: number, to: number) =>
    buckets(report, from, to).every((bin) => bin.views > 0);
  const sampled =
    data && Object.values(data).some((rows) => rows.some((row) => row.avg.sampleInterval > 1));
  const previous =
    data &&
    prior &&
    !sampled &&
    prior.total[0]?.avg.sampleInterval === 1 &&
    !prior.trend.some((r) => r.avg.sampleInterval > 1) &&
    covered(data, start, end) &&
    covered(prior, before, start)
      ? prior.total[0]
      : null;
  const from = localDay(start);
  const to = localDay(end - 1);
  return (
    <div className="mx-auto max-w-7xl space-y-5 text-sm text-plum-800">
      <h1 className="text-2xl">სტატისტიკა</h1>
      <p>
        {date(from)} – {date(to)} · თბილისის დრო {partial && '· მიმდინარე დღე არასრულია'}
      </p>
      <nav aria-label="პერიოდი" className="flex flex-wrap gap-2">
        {(
          [
            ['today', 'დღეს'],
            ['1', 'გუშინ'],
            ['7', '7 დღე'],
            ['28', '28 დღე'],
            ['90', '90 დღე'],
          ] as const
        ).map(([key, label]) => (
          <a
            key={key}
            href={'?range=' + key}
            aria-current={(params.range ?? '7') === key ? 'page' : undefined}
            className="rounded-xl bg-cream-200 px-4 py-2 aria-[current=page]:bg-plum-800 aria-[current=page]:text-cream-100 aria-[current=page]:shadow-sm"
          >
            {label}
          </a>
        ))}
      </nav>
      <form className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="range" value="custom" />
        <label>
          დასაწყისი
          <input
            required
            className="block rounded border p-2"
            type="date"
            name="from"
            min={earliest}
            max={today}
            defaultValue={from}
          />
        </label>
        <label>
          დასასრული
          <input
            required
            className="block rounded border p-2"
            type="date"
            name="to"
            min={earliest}
            max={today}
            defaultValue={to}
          />
        </label>
        <button className="rounded-xl bg-plum-800 px-4 py-2 text-cream-100">ჩვენება</button>
      </form>
      {compare && (
        <p>
          წინა პერიოდი · {date(localDay(before))} – {date(localDay(start - 1))}
        </p>
      )}

      <h2 className="text-xl">მიმოხილვა</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          source="Cloudflare"
          label="ვიზიტები"
          value={total?.count ? total.sum?.visits : undefined}
          previous={previous?.sum?.visits}
        />
        <Metric
          source="Cloudflare"
          label="გვერდის ნახვები"
          value={total?.count || undefined}
          previous={previous?.count}
        />
        <Metric
          source="ბაზა · ზუსტი"
          label="რეგისტრაციები"
          value={db?.registrations}
          previous={previousDb?.registrations}
        />
        <Metric
          source="ბაზა · ზუსტი"
          label="კორპორაციული მოთხოვნები"
          value={db?.inquiries}
          previous={previousDb?.inquiries}
        />
      </div>
      <p className="text-xs">
        {production} · Cloudflare-ის მიერ გაზომილი ტრაფიკი · განახლება ყოველ 10 წუთში. ვიზიტები უნიკალურ
        ადამიანებს არ უდრის.
      </p>
      {!data ? (
        <p role="alert">Cloudflare დროებით მიუწვდომელია.</p>
      ) : !total?.count ? (
        <p>{empty}</p>
      ) : null}
      {sampled && <p>შერჩევითი გაზომვა · შეფასებები პერიოდებს შორის შესაძლოა განსხვავდებოდეს.</p>}
      {compare && !previous && <p>ტრაფიკის სანდო შედარებისთვის მონაცემები არასაკმარისია.</p>}
      {data && total?.count ? <Traffic data={data} start={start} end={end} /> : null}
      <h2 className="text-xl">რეგისტრაციები</h2>
      <p>გაგზავნის თარიღით · წაშლილი და დამუშავებაშეზღუდული ჩანაწერები გამორიცხულია.</p>
      {db ? (
        <>
          {' '}
          <details className={panel + ' overflow-auto'}>
            <summary className="cursor-pointer">რეგისტრაციები შეხვედრების მიხედვით</summary>
            {db.meetings.length ? (
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th>შეხვედრის დრო</th>
                    <th>ფორმატი</th>
                    <th>რაოდენობა</th>
                  </tr>
                </thead>
                <tbody>
                  {db.meetings.map((m) => (
                    <tr key={m.id}>
                      <td>{m.startsAt.toLocaleString('ka-GE', { timeZone: 'Asia/Tbilisi' })}</td>
                      <td>{m.format === 'in_person' ? 'ადგილზე' : 'ონლაინ'}</td>
                      <td>{m.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              empty
            )}
          </details>
        </>
      ) : (
        <p role="alert">ბაზის სტატისტიკა მიუწვდომელია.</p>
      )}
    </div>
  );
}
