'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requirePrivacyAdministrator } from '@/server/auth';
import { prisma } from '@/server/db';
import { notifyMeetingRegistration } from '@/server/meeting-notifications';
import { saveMeetingData, deleteMeetingData, type MeetingFormState } from '@/server/services/meeting-administration';
import { saveTeacherData } from '@/server/services/teachers';

export type { MeetingFormState } from '@/server/services/meeting-administration';

export async function deleteMeeting(_previous: MeetingFormState, data: FormData): Promise<MeetingFormState> {
  await requirePrivacyAdministrator();
  const result = await deleteMeetingData(prisma, data);
  if (result.success) {
    revalidatePath('/admin/meetings');
    revalidatePath('/introductory-meeting');
  }
  return result;
}

export async function saveMeeting(_previous: MeetingFormState, data: FormData): Promise<MeetingFormState> {
  await requirePrivacyAdministrator();
  const result = await saveMeetingData(prisma, data);
  if (result.success) revalidatePath('/admin/meetings');
  return result;
}

export async function saveTeacher(_previous: MeetingFormState, data: FormData): Promise<MeetingFormState> {
  await requirePrivacyAdministrator();
  const result = await saveTeacherData(prisma, data);
  if (result.success) revalidatePath('/admin/meetings');
  return result;
}

export async function retryMeetingNotifications(data: FormData) {
  await requirePrivacyAdministrator();
  const id = z.uuid().parse(data.get('meetingId'));
  const pending = await prisma.meetingRegistration.findMany({
    where: { meetingId: id, participantNotifiedAt: null }, select: { id: true },
  });
  for (const registration of pending) await notifyMeetingRegistration(registration.id);
  revalidatePath('/admin/meetings');
}
