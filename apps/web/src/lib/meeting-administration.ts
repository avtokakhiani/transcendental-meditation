type CategorizedMeeting = { id: string; status: string; startsAt: Date; endsAt: Date | null };

/** Future cancelled meetings can still have Calendar cleanup awaiting the worker. */
export function meetingDeletionTimingAllowed(meeting: Omit<CategorizedMeeting, 'id'>, now = new Date()) {
  if (meeting.status === 'draft') return true;
  if (meeting.startsAt > now) return false;
  if (meeting.status === 'cancelled') return true;
  return ['open', 'closed'].includes(meeting.status) && Boolean(meeting.endsAt && meeting.endsAt <= now);
}

/** Stored dates are UTC instants; editor/display timezone conversion stays unchanged. */
export function groupAdminMeetings<T extends CategorizedMeeting>(meetings: T[], now = new Date()) {
  const upcoming: T[] = [], past: T[] = [], cancelled: T[] = [];
  for (const meeting of meetings) {
    if (meeting.status === 'cancelled') cancelled.push(meeting);
    else if (meeting.status !== 'draft' && meeting.endsAt && meeting.endsAt <= now) past.push(meeting);
    else upcoming.push(meeting);
  }
  const chronological = (a: T, b: T) => a.startsAt.getTime() - b.startsAt.getTime() || a.id.localeCompare(b.id);
  upcoming.sort(chronological);
  past.sort((a, b) => chronological(b, a));
  cancelled.sort((a, b) => chronological(b, a));
  return { upcoming, past, cancelled };
}
