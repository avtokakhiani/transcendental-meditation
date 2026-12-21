import { z } from 'zod';
import type { PrismaClient } from '../../generated/prisma/client';
import { twelveMonthsAfter } from '@/lib/privacy-retention';
import { meetingMapsUrlSchema } from '@/lib/meeting-location';
import { meetingDeletionTimingAllowed } from '@/lib/meeting-administration';
import { lockTeacherDirectory, TeacherEditBlocked } from './teachers';
import { enqueueMeetingCancellation } from '../meeting-delivery';

export type MeetingFormState = { error?: string; success?: string };
class MeetingEditBlocked extends Error {}
const deleteInput = z.object({ id: z.uuid(), confirmed: z.literal('yes') });

export async function deleteMeetingData(prisma: PrismaClient, data: FormData): Promise<MeetingFormState> {
  const parsed = deleteInput.safeParse({ id: data.get('id'), confirmed: data.get('confirmed') });
  if (!parsed.success) return { error: 'შეხვედრის სამუდამოდ წაშლა უნდა დაადასტურო.' };
  const { id } = parsed.data;
  try {
    await prisma.$transaction(async tx => {
      // Same lock order as meeting/teacher edits; registration and Calendar work lock this meeting too.
      await lockTeacherDirectory(tx);
      await tx.$queryRaw`SELECT [id] FROM [dbo].[introductory_meetings] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${id}`;
      const meeting = await tx.introductoryMeeting.findUnique({ where: { id } });
      if (!meeting) throw new MeetingEditBlocked('შეხვედრა აღარ არსებობს. განაახლე გვერდი.');
      const registrations = await tx.meetingRegistration.count({ where: { meetingId: id } });
      const deliveries = await tx.meetingDelivery.count({ where: { OR: [{ registration: { meetingId: id } }, { targetId: id }] } });
      if (registrations || deliveries) throw new MeetingEditBlocked('წაშლა შეუძლებელია: შეხვედრას უკავშირდება რეგისტრაციები ან გაგზავნის ჩანაწერები.');
      if (meeting.calendarEventId || meeting.meetUrl || meeting.calendarState !== 'pending') {
        throw new MeetingEditBlocked('წაშლა შეუძლებელია: შეხვედრას აქვს Calendar-ის ან Meet-ის კავშირი ან აღრიცხვა.');
      }
      if (!meetingDeletionTimingAllowed(meeting)) throw new MeetingEditBlocked('წაშლა შეუძლებელია: შეხვედრა ჯერ არ დასრულებულა ან Calendar-ის სამუშაო შესაძლოა დაუმთავრებელი იყოს.');
      await tx.introductoryMeetingTeacher.deleteMany({ where: { meetingId: id } });
      await tx.introductoryMeeting.delete({ where: { id } });
    }, { maxWait: 10000, timeout: 15000 });
  } catch (error) {
    return { error: error instanceof MeetingEditBlocked ? error.message : 'წაშლა ვერ მოხერხდა. შეხვედრა და მასთან დაკავშირებული ჩანაწერები შენარჩუნებულია.' };
  }
  return { success: 'შეხვედრა სამუდამოდ წაიშალა.' };
}
const inputSchema = z.object({
  id: z.union([z.uuid(), z.literal('')]),
  startsAt: z.iso.datetime({ offset: true }),
  endsAt: z.iso.datetime({ offset: true }),
  registrationClosesAt: z.union([z.iso.datetime({ offset: true }), z.literal('')]),
  format: z.enum(['online', 'in_person']),
  location: z.string().trim().max(500),
  mapsUrl: meetingMapsUrlSchema.optional().default(''),
  joiningInstructions: z.string().trim().max(2000),
  status: z.enum(['draft', 'open', 'closed', 'cancelled']),
  capacity: z.number().int().positive().max(1000000).nullable(),
  teacherIds: z.array(z.uuid()),
}).refine(value => value.format !== 'in_person' || value.location.length > 0, { message: 'პირისპირ შეხვედრისთვის მიუთითე მდებარეობა.' });

function tbilisiInstant(value: FormDataEntryValue | null) {
  if (typeof value !== 'string' || !value) return '';
  return `${value.length === 16 ? `${value}:00` : value}+04:00`;
}

export async function saveMeetingData(prisma: PrismaClient, data: FormData): Promise<MeetingFormState> {
  const parsed = inputSchema.safeParse({ ...Object.fromEntries(data),
    teacherIds: [...new Set(data.getAll('teacherIds'))],
    startsAt: tbilisiInstant(data.get('startsAt')),
    endsAt: tbilisiInstant(data.get('endsAt')),
    registrationClosesAt: tbilisiInstant(data.get('registrationClosesAt')),
    capacity: data.get('capacity') ? Number(data.get('capacity')) : null,
  });
  if (!parsed.success) return { error: 'შეამოწმე ველები. პირისპირ შეხვედრისთვის მდებარეობა აუცილებელია.' };
  const value = parsed.data;
  const startsAt = new Date(value.startsAt);
  const endsAt = new Date(value.endsAt);
  if (endsAt <= startsAt) return { error: 'დასრულების დრო დაწყების შემდეგ უნდა იყოს (თბილისის დრო).' };
  const registrationClosesAt = value.registrationClosesAt ? new Date(value.registrationClosesAt) : null;
  if (value.status === 'open' && startsAt <= new Date()) return { error: 'ღია შეხვედრის თარიღი მომავალში უნდა იყოს.' };
  if (registrationClosesAt && registrationClosesAt > startsAt) return { error: 'რეგისტრაციის დასრულება შეხვედრის დაწყებამდე უნდა იყოს.' };
  try {
    await prisma.$transaction(async tx => {
      await lockTeacherDirectory(tx);
      let changed = false;
      let firstCancellation = false;
      const previousAssignments = value.id ? await tx.introductoryMeetingTeacher.findMany({ where: { meetingId: value.id } }) : [];
      const selected = await tx.teacher.findMany({ where: { id: { in: value.teacherIds } } });
      const published = ['open', 'closed'].includes(value.status);
      if (selected.length !== value.teacherIds.length || selected.some(teacher => !teacher.isActive
        && (published || !previousAssignments.some(item => item.teacherId === teacher.id)))) {
        throw new TeacherEditBlocked('აირჩიე მოქმედი მასწავლებლები.');
      }
      if (published && !selected.some(teacher => teacher.isActive)) throw new TeacherEditBlocked('გამოქვეყნებული შეხვედრისთვის აირჩიე მინიმუმ ერთი მოქმედი მასწავლებელი.');
      const teachersChanged = previousAssignments.length !== value.teacherIds.length
        || previousAssignments.some(item => !value.teacherIds.includes(item.teacherId));
      if (value.id) {
        await tx.$queryRaw`SELECT [id] FROM [dbo].[introductory_meetings] WITH (UPDLOCK, HOLDLOCK) WHERE [id] = ${value.id}`;
        const count = await tx.meetingRegistration.count({ where: { meetingId: value.id } });
        const previous = await tx.introductoryMeeting.findUniqueOrThrow({ where: { id: value.id } });
        firstCancellation = previous.status !== 'cancelled' && value.status === 'cancelled';
        changed = previous.startsAt.getTime() !== startsAt.getTime() || previous.endsAt?.getTime() !== endsAt.getTime()
          || previous.format !== value.format || (previous.location || '') !== value.location
          || (previous.mapsUrl || '') !== (value.format === 'in_person' ? value.mapsUrl : '')
          || (previous.joiningInstructions || '') !== value.joiningInstructions;
        if (count && (changed || teachersChanged)) throw new MeetingEditBlocked('რეგისტრირებული შეხვედრის დეტალების შეცვლამდე მონაწილეებს შეუთანხმდით. საჭიროებისას გააუქმეთ და შექმენით ახალი შეხვედრა.');
        if (previous.status === 'cancelled' && value.status !== 'cancelled') throw new MeetingEditBlocked('გაუქმებული შეხვედრა ვერ გაიხსნება. შექმენით ახალი შეხვედრა.');
        if (value.capacity !== null && value.capacity < count) throw new Error('capacity');
      }
      const record = { startsAt, endsAt, registrationClosesAt, format: value.format, location: value.location || null,
        mapsUrl: value.format === 'in_person' ? value.mapsUrl || null : null,
        joiningInstructions: value.joiningInstructions || null, status: value.status, capacity: value.capacity };
      if (value.id) {
        await tx.introductoryMeetingTeacher.deleteMany({ where: { meetingId: value.id } });
        for (const teacherId of value.teacherIds) await tx.introductoryMeetingTeacher.create({ data: { meetingId: value.id, teacherId } });
        await tx.introductoryMeeting.update({ where: { id: value.id }, data: { ...record, ...(changed ? { calendarState: 'pending', meetUrl: null } : {}) } });
        if (value.status === 'cancelled') await tx.meetingDelivery.updateMany({ where: { registration: { meetingId: value.id }, kind: { in: ['confirmation', 'reminder'] }, state: { in: ['pending', 'blocked'] } }, data: { state: 'cancelled', lastError: 'meeting_cancelled' } });
        if (firstCancellation) await enqueueMeetingCancellation(tx, value.id, new Date());
        await tx.meetingRegistration.updateMany({ where: { meetingId: value.id }, data: { retentionExpiresAt: twelveMonthsAfter(startsAt) } });
      }
      else await tx.introductoryMeeting.create({ data: { ...record, teachers: { create: value.teacherIds.map(teacherId => ({ teacherId })) } } });
    });
  } catch (error) { if (error instanceof MeetingEditBlocked || error instanceof TeacherEditBlocked) return { error: error.message }; return { error: 'შენახვა ვერ მოხერხდა. ადგილების რაოდენობა უკვე რეგისტრირებულთა რაოდენობაზე ნაკლები არ უნდა იყოს.' }; }
  return { success: 'შეხვედრა შენახულია.' };
}

