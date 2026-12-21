export interface TocEntry { number: number; title: string; label: string | null }

// Display labels follow published order. Stable page numbers remain the navigation keys.
export function chapterContents(pages: readonly {
  number: number; title: string | null; numbering?: string | null; customNumber?: string | null;
}[]): TocEntry[] {
  let automatic = 0;
  const entries: TocEntry[] = [];
  for (const page of pages) {
    const label = page.numbering === 'none' ? null
      : page.numbering === 'custom' ? page.customNumber ?? null : String(++automatic);
    if (page.title) entries.push({ number: page.number, title: page.title, label });
  }
  return entries;
}
