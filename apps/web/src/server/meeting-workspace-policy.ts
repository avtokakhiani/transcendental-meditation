import { corporateEmailTemplates, corporateMessages, meetingEmailTemplates, meetingMessages } from '../lib/meeting-messages';

export const WORKSPACE_ACCOUNT = 'avtokakhiani@tmgeorgia.ge';
export const MEETING_ZONE = 'Asia/Tbilisi';
export const DAY_MS = 86400000;
export const REMINDER_GRACE_MS = 5 * 60000;
export const PRIVACY_APPROVALS = ['PRIVACY_LAUNCH_APPROVED', 'PRIVACY_BACKUPS_VERIFIED', 'PRIVACY_LOG_RETENTION_VERIFIED',
  'PRIVACY_PROCESSORS_VERIFIED', 'PRIVACY_EXTERNAL_DELETION_VERIFIED', 'PRIVACY_RIGHTS_PROCESS_VERIFIED'] as const;

export function meetingPrivacyBlocked(settings = process.env) {
  if (settings.NODE_ENV !== 'production') return false;
  if (PRIVACY_APPROVALS.some(key => settings[key] !== 'true')) return true;
  try { return new URL(settings.SITE_URL || '').protocol !== 'https:'; } catch { return true; }
}

export function meetingDeliveryEnabled(settings = process.env) {
  return settings.MEETING_DELIVERY_ENABLED === 'true' && !meetingPrivacyBlocked(settings)
    && (settings.NODE_ENV === 'production' || settings.PRIVACY_EMAIL_DELIVERY_ENABLED === 'true')
    && meetingEmailTemplates.approved && meetingMessages.approved
    && [meetingMessages.onlineSuccess, meetingMessages.inPersonSuccess].every(value => value.title.trim() && value.paragraphs.every(text => text.trim()))
    && Boolean(meetingMessages.addToCalendarLabel.trim())
    && Object.values(meetingEmailTemplates).every(value => typeof value === 'boolean' || Boolean(value.subject.trim() && value.text.trim()));
}

export function corporateDeliveryEnabled(settings = process.env) {
  return settings.CORPORATE_DELIVERY_ENABLED === 'true' && !meetingPrivacyBlocked(settings)
    && (settings.NODE_ENV === 'production' || settings.PRIVACY_EMAIL_DELIVERY_ENABLED === 'true')
    && corporateMessages.approved && corporateEmailTemplates.approved;
}

export function reminderDue(startsAt: Date, registeredAt: Date) {
  const due = new Date(startsAt.getTime() - DAY_MS);
  return registeredAt < due ? due : null;
}

export function reminderIsCurrent(startsAt: Date, registeredAt: Date, now: Date) {
  const due = reminderDue(startsAt, registeredAt);
  const day = (value: Date) => Math.floor((value.getTime() + 4 * 3600000) / DAY_MS);
  return Boolean(due && now >= due && now.getTime() <= due.getTime() + REMINDER_GRACE_MS && day(startsAt) === day(now) + 1);
}

export function meetingLinks(meeting: { id: string; startsAt: Date; endsAt: Date | null; format: string; location: string | null; mapsUrl?: string | null; meetUrl: string | null }) {
  if (!meeting.endsAt || meeting.endsAt <= meeting.startsAt) throw new Error('Meeting end time required');
  const mapsUrl = meeting.format === 'in_person' ? meeting.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(meeting.location || '')}` : '';
  const calendar = new URL('https://calendar.google.com/calendar/render');
  const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');
  calendar.search = new URLSearchParams({ action: 'TEMPLATE', text: 'learnTM.ge', ctz: MEETING_ZONE,
    dates: `${stamp(meeting.startsAt)}/${stamp(meeting.endsAt)}`,
    location: meeting.format === 'online' ? meeting.meetUrl || '' : meeting.location || '',
    details: meeting.format === 'online' ? meeting.meetUrl || '' : mapsUrl }).toString();
  return { mapsUrl, calendarUrl: calendar.href };
}
