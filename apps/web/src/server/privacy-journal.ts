import type { PrivateRecordScope } from '@/lib/privacy-retention';

export interface ErasureEntry {
  scope: PrivateRecordScope; targetId: string; deletedAt: string; externalEmailIds?: string[];
  // Absent means actual erasure, including all historical journals.
  kind?: 'withdrawal';
}

export function mergePrivacyEntry(existing: ErasureEntry, entry: ErasureEntry): ErasureEntry {
  const ids = [...new Set([...(existing.externalEmailIds || []), ...(entry.externalEmailIds || [])])];
  if (ids.length > 8) throw new Error('Erasure receipt history requires operator review');
  if (existing.kind === 'withdrawal' && entry.kind !== 'withdrawal') {
    // Actual erasure supersedes withdrawal and starts its own restore protection.
    return { scope: existing.scope, targetId: existing.targetId, deletedAt: entry.deletedAt, externalEmailIds: ids };
  }
  return ids.length > (existing.externalEmailIds?.length || 0) ? { ...existing, externalEmailIds: ids } : existing;
}
