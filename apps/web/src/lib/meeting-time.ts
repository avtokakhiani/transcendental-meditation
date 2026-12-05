/** datetime-local editor strings are always Asia/Tbilisi, regardless of the browser's zone. */
export function meetingClockInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}

export function defaultMeetingEnd(start: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(start)) return '';
  const instant = new Date(`${start}:00+04:00`).getTime();
  return Number.isFinite(instant) ? new Date(instant + 5 * 3600000).toISOString().slice(0, 16) : '';
}
