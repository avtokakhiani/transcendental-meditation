import { primaryButton } from '@/components/admin/ui';
import { MeetingTabs } from './meeting-tabs';
import { requirePrivacyAdministrator } from '@/server/auth';
import { calendarStateLabel, deliveryStateLabel, deliveryKindLabel } from '@/lib/delivery-labels';
import { prisma } from '@/server/db';
import { workspaceConfiguration } from '@/server/google-workspace';
import { configuredWorkspaceTokenStore } from '@/server/workspace-token-store';
import { meetingDeliveryEnabled } from '@/server/meeting-workspace-policy';
import { retryMeetingNotifications } from './actions';
import { MeetingEditor } from './meeting-editor';
import { TeacherEditor } from './teacher-editor';
import { MeetingDelete } from './meeting-delete';
import { groupAdminMeetings, meetingDeletionTimingAllowed } from '@/lib/meeting-administration';

function localInput(value: Date | null) {
  // Asia/Tbilisi is UTC+04:00, with no daylight-saving transitions for scheduled meetings.
  return value ? new Date(value.getTime() + 4 * 3600000).toISOString().slice(0, 16) : '';
}

function adminMeetingDate(value: Date) {
  const [date, time] = localInput(value).split('T');
  return date!.split('-').reverse().join('.') + ' · ' + time;
}

async function meetingEmailUnavailable() {
  const deliveryExpected = process.env.NODE_ENV === 'production'
    || (process.env.MEETING_DELIVERY_ENABLED === 'true' && process.env.PRIVACY_EMAIL_DELIVERY_ENABLED === 'true');
  if (!deliveryExpected) return false;
  if (!meetingDeliveryEnabled()) return true;

  try {
    workspaceConfiguration();
    return !(await configuredWorkspaceTokenStore().load());
  } catch {
    return true;
  }
}

export default async function MeetingsAdminPage() {
  await requirePrivacyAdministrator();
  const teachers = await prisma.teacher.findMany({ orderBy: [{ fullName: 'asc' }, { id: 'asc' }] });
  const meetings = await prisma.introductoryMeeting.findMany({ orderBy: { startsAt: 'desc' }, include: { teachers: true, registrations: { orderBy: { createdAt: 'asc' }, include: { deliveries: { orderBy: { kind: 'asc' } } } } } });
  const showEmailWarning = await meetingEmailUnavailable();
  const grouped = groupAdminMeetings(meetings);
  return <div className="mx-auto max-w-4xl space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl text-plum-800">გაცნობითი შეხვედრები</h1>
      <details className="group contents">
        <summary className={`${primaryButton} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
          <span aria-hidden className="text-lg leading-none group-open:rotate-45">+</span>
          ახალი შეხვედრა
        </summary>
        <div className="min-w-0 basis-full rounded-2xl border border-cream-300 bg-cream-50 p-4 sm:p-6">
          <MeetingEditor key={teachers.filter(teacher => teacher.isActive).map(teacher => teacher.id).join(',')} teachers={teachers} />
        </div>
      </details>
    </header>
    {showEmailWarning && <p role="status" className="rounded-xl bg-cream-200 p-4 text-sm leading-7">ელფოსტის გაგზავნა სრულად არ არის გამართული. რეგისტრაციები უსაფრთხოდ ინახება; წერილების გაგზავნა მოგვიანებით შეგიძლია გაიმეორო.</p>}
    <MeetingTabs groups={[
      { key: 'upcoming', label: 'მომავალი', meetings: grouped.upcoming },
      { key: 'past', label: 'გასული', meetings: grouped.past },
      { key: 'cancelled', label: 'გაუქმებული', meetings: grouped.cancelled },
    ].map(group => ({
      key: group.key,
      label: group.label,
      count: group.meetings.length,
      content: <>
        {!group.meetings.length && <p className="text-sm text-plum-600">ამ კატეგორიაში შეხვედრები არ არის.</p>}
        {group.meetings.map(meeting => <section key={meeting.id} className="rounded-xl border border-cream-300 p-4 sm:p-6">
          <h2 className="mb-4 text-lg">{adminMeetingDate(meeting.startsAt)}</h2>
          <p className="mb-4 text-sm">სტატუსი: {({ draft: 'მონახაზი', open: 'რეგისტრაცია ღიაა', closed: 'რეგისტრაცია დახურულია', cancelled: 'გაუქმებულია' })[meeting.status as 'draft' | 'open' | 'closed' | 'cancelled'] || meeting.status}</p>
          <p className="mb-4 text-sm">რეგისტრაციები: {meeting.registrations.length}</p>
          <p className="mb-4 text-sm">Calendar: {calendarStateLabel(meeting.calendarState)}</p>
          <details><summary className="mb-5 cursor-pointer">შეხვედრის რედაქტირება</summary><MeetingEditor teachers={teachers} meeting={{
            id: meeting.id, startsAt: localInput(meeting.startsAt), endsAt: localInput(meeting.endsAt), registrationClosesAt: localInput(meeting.registrationClosesAt),
            format: meeting.format, location: meeting.location, mapsUrl: meeting.mapsUrl, joiningInstructions: meeting.joiningInstructions,
            status: meeting.status, capacity: meeting.capacity,
            teacherIds: meeting.teachers.map(item => item.teacherId),
          }} /></details>
          <details className="mt-5"><summary className="cursor-pointer">მონაწილეები (კონფიდენციალური)</summary>
            <ul className="mt-4 space-y-4">{meeting.registrations.map(registration => <li key={registration.id} className="rounded-lg bg-cream-100 p-4 text-sm leading-7 break-words">
              <p>{registration.firstName} {registration.lastName}</p><p>{registration.email}</p><p>{registration.phone}</p>
              {registration.deliveries.map(job => <p key={job.id}>{deliveryKindLabel(job.kind)}: {deliveryStateLabel(job.state)}</p>)}

            </li>)}</ul>
            {meeting.registrations.length > 0 && <form action={retryMeetingNotifications} className="mt-4"><input type="hidden" name="meetingId" value={meeting.id} /><button className={primaryButton}>გაუგზავნელი წერილების გაგზავნა</button></form>}
          </details>
          <MeetingDelete id={meeting.id} label={adminMeetingDate(meeting.startsAt)} blockedReason={
            meeting.registrations.length ? 'რეგისტრაციების მქონე შეხვედრა არ იშლება.'
              : meeting.calendarEventId || meeting.meetUrl || meeting.calendarState !== 'pending' ? 'Calendar/Meet-თან დაკავშირებული შეხვედრა არ იშლება.'
                : !meetingDeletionTimingAllowed(meeting) ? 'შეხვედრა ჯერ არ დასრულებულა ან Calendar-ის სამუშაო შესაძლოა დაუმთავრებელი იყოს.' : undefined
          } />
        </section>)}
      </>,
    }))} />
    <details className="rounded-2xl border border-cream-300 bg-cream-50">
      <summary className="cursor-pointer px-4 py-4 text-lg text-plum-800 sm:px-6">მასწავლებლები ({teachers.length})</summary>
      <div className="space-y-3 px-4 pb-4 sm:px-6">
        <p className="text-sm leading-7">მასწავლებლის დამატება Google ანგარიშის დაკავშირებას არ საჭიროებს. დეაქტივაციამდე შეცვალე მისი მომავალი გამოქვეყნებული შეხვედრების მასწავლებლები.</p>
        <details>
          <summary className={`${primaryButton} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>+ ახალი მასწავლებელი</summary>
          <div className="mt-4"><TeacherEditor /></div>
        </details>
        {teachers.map(teacher => <details key={teacher.id} className="border-t border-cream-300">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 py-3 text-sm [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{teacher.fullName}</span>
            <span className={`rounded-full px-2.5 py-1 text-xs ${teacher.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-cream-200 text-plum-700'}`}>
              {teacher.isActive ? 'აქტიური' : 'არააქტიური'}
            </span>
            <span className="rounded-full border border-cream-300 bg-white px-3 py-1.5 text-xs text-plum-700">რედაქტირება</span>
          </summary>
          <TeacherEditor teacher={teacher} />
        </details>)}
      </div>
    </details>
    <p><a href="/admin/workspace" className="text-sm text-plum-700 underline underline-offset-4">Workspace-ის ავტორიზაცია და გაგზავნის რიგი</a></p>
  </div>;
}
