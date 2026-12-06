import { createHash } from 'node:crypto';
import { registrationError, registrationSubmissionSchema } from '@/lib/meetings';
import { prisma } from '@/server/db';
import { MeetingUnavailable, registerForMeeting } from '@/server/services/meetings';
import { meetingDeliveryEnabled, meetingLinks } from '@/server/meeting-workspace-policy';
import { noUpcomingMeetingsNotice, publicMeetingRegistrationEnabled } from '@/lib/meeting-registration-policy';

export const runtime = 'nodejs';
const attempts = new Map<string, { count: number; expires: number }>();
const fail = (status: number, error = registrationError) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  // Block before reading contact details, querying SQL or scheduling notifications.
  if (!publicMeetingRegistrationEnabled()) {
    return Response.json({ error: noUpcomingMeetingsNotice, code: 'MEETING_REGISTRATION_DISABLED' }, {
      status: 403, headers: { 'Cache-Control': 'no-store' },
    });
  }
  if (!meetingDeliveryEnabled() || process.env.MEETING_WORKER_ENABLED !== 'true') return fail(503);
  const expectedOrigin = process.env.NODE_ENV === 'production' ? process.env.SITE_URL : new URL(request.url).origin;
  if (!expectedOrigin || request.headers.get('origin') !== expectedOrigin) return fail(403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415);
  if (Number(request.headers.get('content-length')) > 8192) return fail(413);
  let input: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return fail(400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) { await reader.cancel(); return fail(413); }
      chunks.push(value);
    }
    input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch { return fail(400); }
  const parsed = registrationSubmissionSchema.safeParse(input);
  if (!parsed.success) return fail(400, 'გთხოვ, სწორად შეავსო ყველა სავალდებულო ველი.');
  const now = Date.now();
  for (const [key, attempt] of attempts) if (attempt.expires <= now) attempts.delete(key);
  const key = createHash('sha256').update(parsed.data.email).digest('hex');
  const previous = attempts.get(key);
  if ((previous && previous.count >= 8) || (!previous && attempts.size >= 10000)) return fail(429, 'გთხოვ, სცადო მოგვიანებით.');
  attempts.set(key, { count: (previous?.count || 0) + 1, expires: previous?.expires || now + 600000 });
  try {
    const id = await registerForMeeting(prisma, parsed.data);
    const saved = await prisma.meetingRegistration.findUniqueOrThrow({ where: { id }, include: { meeting: true } });
    const meeting = saved.meeting;
    return Response.json({ ok: true, confirmation: { format: meeting.format, startsAt: meeting.startsAt.toISOString(),
      meetUrl: meeting.meetUrl, address: meeting.location, ...meetingLinks(meeting) } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof MeetingUnavailable) return fail(409, 'ამ შეხვედრაზე რეგისტრაცია აღარ არის ხელმისაწვდომი. აირჩიე სხვა შეხვედრა.');
    return fail(503);
  }
}
