import { z } from 'zod';
import definitions from './preserved-presets.json';

export const preservedDefinitions: Record<string, { name: string; functionName: string; fields: Record<string, { kind: string; label: string }>; graphs: { id: string; fields: Record<string, { kind: string; label: string }> }[] }> = definitions as unknown as typeof preservedDefinitions;

// Fields originally rendered with inline emphasis in the three preserved articles.
export const preservedEmphasisFields: Record<string, readonly string[]> = {
  'sleep-v1': ['f6', 'f9', 'f11', 'f14', 'f17', 'f22', 'f26', 'f29', 'f35', 'f38', 'f42', 'f46', 'f48', 'f51', 'f54', 'f57', 'f63', 'f72'],
  'heart-v1': ['f7', 'f9', 'f12', 'f22', 'f28', 'f32', 'f34', 'f37', 'f49', 'f52', 'f55'],
  'stress-v1': ['f6', 'f9', 'f13', 'f19', 'f23', 'f25', 'f27', 'f29', 'f31', 'f33', 'f35', 'f37', 'f39', 'f41', 'f42', 'f49', 'f52', 'f54', 'f56', 'f58', 'f73', 'f78', 'f81', 'f84', 'f89', 'f92', 'f97', 'f100', 'f102', 'f104', 'f106', 'f110', 'f112', 'f114', 'f116'],
};
export function preservedFieldsSchema(fields: Record<string, { kind: string }>) {
  return z.strictObject(Object.fromEntries(Object.entries(fields).map(([key, field]) => [key,
    z.string().max(20000).refine(value => {
      if (field.kind === 'text') return true;
      if ([...value].some(character => character.charCodeAt(0) <= 32) || value.includes('\\')) return false;
      if (field.kind === 'image') return /^\/images\/[a-zA-Z0-9_/-]+\.(?:svg|png|jpe?g|webp|gif)$/.test(value) && !value.includes('..') || /^\/api\/media\/[0-9a-f-]{36}$/i.test(value);
      if (/^\/(?!\/)/.test(value) || /^#[a-zA-Z0-9_-]+$/.test(value)) return true;
      try { return ['https:', 'http:', 'mailto:', 'tel:'].includes(new URL(value).protocol); } catch { return false; }
    }, 'არასწორი ბმული ან სურათი'),
  ])));
}
export const preservedGraphDefinitions = Object.values(preservedDefinitions).flatMap(preset => preset.graphs);
export function isPreservedBody(body: { format: string; serialized: string }) {
  if (body.format !== 'document') return false;
  try { return JSON.parse(body.serialized).blocks?.some((block: { type: string }) => block.type === 'preserved'); } catch { return false; }
}
