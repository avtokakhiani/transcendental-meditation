import { z } from 'zod';
export const contributionSchema = z.object({ contributorId: z.uuid(), role: z.enum(['author', 'translator', 'editor', 'reviewer']) });
/** Snapshotted with the editorial revision; omitted fields preserve legacy behavior. */
export const discoverySchema = z.object({
  noindex: z.boolean().optional(), primaryCategoryId: z.uuid().nullable().optional(),
  categoryIds: z.array(z.uuid()).max(12).optional(), tagIds: z.array(z.uuid()).max(30).optional(),
  contributions: z.array(contributionSchema).max(20).optional(),
});
export type Discovery = z.infer<typeof discoverySchema>;
export function parseDiscovery(value: unknown): Discovery { return discoverySchema.parse(value ?? {}); }
