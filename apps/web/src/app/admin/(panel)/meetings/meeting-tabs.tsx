'use client';

import { useState, type ReactNode } from 'react';

type MeetingGroup = { key: string; label: string; count: number; content: ReactNode };

export function MeetingTabs({ groups }: { groups: MeetingGroup[] }) {
  const [selected, setSelected] = useState(0);
  return (
    <div className="min-w-0 space-y-4">
      <div role="tablist" aria-label="შეხვედრები" className="grid grid-cols-3 gap-1 rounded-2xl border border-cream-300 bg-cream-50 p-1">
        {groups.map(({ key, label, count }, index) => (
          <button key={key} type="button" role="tab" id={`tab-${key}`} aria-controls={`panel-${key}`}
            aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
            className="flex min-h-11 flex-wrap items-center justify-center gap-x-2 rounded-xl px-1 py-2 text-xs text-plum-700 hover:bg-cream-200 aria-selected:bg-plum-800 aria-selected:text-cream-50 sm:text-sm"
            onClick={() => setSelected(index)}
            onKeyDown={event => {
              const next = { ArrowLeft: (index + groups.length - 1) % groups.length,
                ArrowRight: (index + 1) % groups.length, Home: 0, End: groups.length - 1 }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              setSelected(next);
              document.getElementById('tab-' + groups[next]!.key)?.focus();
            }}
          >
            {label}<span className="text-xs tabular-nums">{count}</span>
          </button>
        ))}
      </div>
      {groups.map(({ key, content }, index) => (
        <div key={key} id={`panel-${key}`} role="tabpanel" aria-labelledby={`tab-${key}`}
          tabIndex={0} hidden={selected !== index} className="space-y-4">
          {content}
        </div>
      ))}
    </div>
  );
}
