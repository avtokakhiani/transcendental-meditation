import { z } from 'zod';

export function isGoogleMapsUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    return (['www.google.com', 'google.com'].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname))
      || (url.hostname === 'maps.google.com')
      || (url.hostname === 'maps.app.goo.gl' && url.pathname.length > 1);
  } catch { return false; }
}

// Empty preserves the address-based link used by meetings saved before this field existed.
export const meetingMapsUrlSchema = z.union([z.literal(''), z.string().trim().max(2000).refine(isGoogleMapsUrl)]);
