/** Resolve catalog tags in bounded batches rather than a query for every article/tag.
 * The map lives for this read only; merges are never cached across requests. */
export async function resolvePublicTagSets(
  read: (ids: string[]) => Promise<{ id: string; mergedIntoId: string | null }[]>,
  sets: readonly (readonly string[])[],
): Promise<string[][]> {
  const tags = new Map<string, { id: string; mergedIntoId: string | null }>();
  let pending = [...new Set(sets.flat().map(id => id.toLowerCase()))];
  for (let depth = 0; pending.length && depth < 32; depth++) {
    const next = new Set<string>();
    for (let offset = 0; offset < pending.length; offset += 128) {
      const ids = pending.slice(offset, offset + 128);
      const rows = await read(ids);
      for (const row of rows) tags.set(row.id.toLowerCase(), row);
      for (const row of rows) if (row.mergedIntoId && !tags.has(row.mergedIntoId.toLowerCase())) next.add(row.mergedIntoId.toLowerCase());
    }
    pending = [...next].filter(id => !tags.has(id));
  }
  return sets.map(ids => {
    const resolved = new Set<string>();
    for (const initial of ids) {
      let id = initial.toLowerCase();
      const visited = new Set<string>();
      for (let depth = 0; depth < 32; depth++) {
        if (visited.has(id)) throw new Error('Tag merge cycle');
        visited.add(id);
        const tag = tags.get(id);
        if (!tag) break; // Permanently deleted tags must not hide their articles.
        if (!tag.mergedIntoId) { resolved.add(tag.id); break; }
        if (depth === 31) throw new Error('Tag merge depth');
        id = tag.mergedIntoId.toLowerCase();
      }
    }
    return [...resolved];
  });
}
