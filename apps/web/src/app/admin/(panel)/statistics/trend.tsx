'use client';
import { useState } from 'react';

type Point = { label: string; views: number; visits: number };

export function Trend({ points }: { points: Point[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((p) => Math.max(p.views, p.visits)));
  const x = (i: number) => (points.length === 1 ? 50 : (i * 100) / (points.length - 1));
  const selected = active === null ? null : points[active];
  const series = [
    ['visits', 'ვიზიტები', 'var(--color-plum-800)'],
    ['views', 'ნახვები', '#ad551c'],
  ] as const;
  return (
    <section className="rounded-2xl border border-cream-300 bg-cream-50 p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="mr-auto text-lg">ტრაფიკის დინამიკა</h2>
        {series.map(([key, name, color]) => (
          <span key={key} className="flex items-center gap-2">
            <span className="h-1 w-5 rounded" style={{ background: color }} />
            {name}
          </span>
        ))}
      </div>
      <div
        className="relative ml-10 mr-4 mt-8 h-52 touch-pan-y"
        onPointerLeave={() => setActive(null)}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setActive(
            Math.round(
              Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * (points.length - 1),
            ),
          );
        }}
        onPointerDown={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setActive(
            Math.round(
              Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * (points.length - 1),
            ),
          );
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="absolute w-full border-t border-cream-300"
            style={{ bottom: i * 25 + '%' }}
          >
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs">
              {+((max * i) / 4).toFixed(2)}
            </span>
          </div>
        ))}
        <svg
          aria-hidden
          className="absolute size-full overflow-visible"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {series.map(([key, , color], j) => (
            <path
              key={key}
              stroke={color}
              strokeDasharray={j ? '6 4' : undefined}
              strokeWidth="2.5"
              fill="none"
              vectorEffect="non-scaling-stroke"
              d={points
                .map((p, i) =>
                  p.views
                    ? (points[i - 1]?.views ? 'L' : 'M') + x(i) + ' ' + (100 - (100 * p[key]) / max)
                    : '',
                )
                .join(' ')}
            />
          ))}
        </svg>
        {points.map((p, i) => (
          <div key={p.label} className="absolute h-full" style={{ left: x(i) + '%' }}>
            {p.views > 0 &&
              series.map(([key, , color], j) => (
                <span
                  key={key}
                  className="absolute -translate-x-1/2 translate-y-1/2 rounded-full border"
                  style={{
                    width: j ? 7 : 11,
                    height: j ? 7 : 11,
                    background: color,
                    borderColor: 'white',
                    bottom: (100 * p[key]) / max + '%',
                  }}
                />
              ))}
            {(i === 0 || i === points.length - 1 || i === Math.floor(points.length / 2)) && (
              <span
                className={
                  'absolute top-full mt-2 whitespace-nowrap text-xs ' +
                  (i === 0 ? 'left-0' : i === points.length - 1 ? 'right-0' : '-translate-x-1/2')
                }
              >
                {p.label.split(' · ').pop()}
              </span>
            )}
          </div>
        ))}
        {selected && active !== null && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 border-l border-plum-500"
            style={{ left: x(active) + '%' }}
          >
            <div
              className={
                'absolute top-3 w-max rounded-xl bg-plum-800 p-3 text-xs text-cream-50 ' +
                (x(active) > 50 ? 'right-0' : 'left-0')
              }
            >
              {selected.label}
              <br />
              {selected.views
                ? 'ვიზიტები ' + selected.visits + ' · ნახვები ' + selected.views
                : 'გაზომვა არ არის'}
            </div>
          </div>
        )}
      </div>
      <details className="mt-10">
        <summary className="cursor-pointer">დეტალური ცხრილი</summary>
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr>
                <th>დრო</th>
                <th>ვიზიტები</th>
                <th>ნახვები</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.label}>
                  <th className="text-left font-normal">{p.label}</th>
                  <td>{p.views ? p.visits : '—'}</td>
                  <td>{p.views || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="mt-2 text-xs">წყვეტა — გაზომვა არ დაფიქსირდა.</p>
    </section>
  );
}
