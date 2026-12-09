import { formatMeetingDate } from '@/lib/meetings';
import { requirePrivacyAdministrator } from '@/server/auth';
import { calendarStateLabel, deliveryStateLabel, deliveryKindLabel } from '@/lib/delivery-labels';
import { prisma } from '@/server/db';
import { meetingDeliveryEnabled } from '@/server/meeting-workspace-policy';
import { retryMeetingNotifications } from './actions';
import { MeetingEditor } from './meeting-editor';
import { TeacherEditor } from './teacher-editor';

function localInput(value: Date | null) {
  // Asia/Tbilisi is UTC+04:00, with no daylight-saving transitions for scheduled meetings.
  return value ? new Date(value.getTime() + 4 * 3600000).toISOString().slice(0, 16) : '';
}

export default async function MeetingsAdminPage() {
  await requirePrivacyAdministrator();
  const teachers = await prisma.teacher.findMany({ orderBy: [{ fullName: 'asc' }, { id: 'asc' }] });
  const meetings = await prisma.introductoryMeeting.findMany({ orderBy: { startsAt: 'desc' }, include: { teachers: true, registrations: { orderBy: { createdAt: 'asc' }, include: { deliveries: { orderBy: { kind: 'asc' } } } } } });
  const emailConfigured = meetingDeliveryEnabled();
  return <div className="mx-auto max-w-4xl space-y-8">
    <p><a href="/admin/workspace" className="underline">Workspace-ის ავტორიზაცია და გაგზავნის რიგი</a></p>
    <h1 className="text-2xl text-plum-800">გაცნობითი შეხვედრები</h1>
    <section className="space-y-6 rounded-2xl border border-cream-300 bg-cream-50 p-6">
      <h2 className="text-xl">მასწავლებლები</h2>
      <p className="text-sm leading-7">მასწავლებლის დამატება Google ანგარიშის დაკავშირებას არ საჭიროებს. დეაქტივაციამდე შეცვალე მისი მომავალი გამოქვეყნებული შეხვედრების მასწავლებლები.</p>
      <TeacherEditor />
      {teachers.map(teacher => <details key={teacher.id} className="border-t border-cream-300 pt-4">
        <summary className="cursor-pointer">{teacher.fullName}{!teacher.isActive && ' (არააქტიური)'}</summary>
        <div className="mt-4"><TeacherEditor teacher={teacher} /></div>
      </details>)}
    </section>
    {!emailConfigured && <p role="status" className="rounded-xl bg-cream-200 p-4 text-sm leading-7">ელფოსტის გაგზავნა სრულად არ არის გამართული. რეგისტრაციები უსაფრთხოდ ინახება; წერილების გაგზავნა მოგვიანებით შეგიძლია გაიმეორო.</p>}
    <section className="rounded-2xl border border-cream-300 bg-cream-50 p-6">
      <h2 className="mb-6 text-xl">ახალი შეხვედრა</h2>
      <MeetingEditor key={teachers.filter(teacher => teacher.isActive).map(teacher => teacher.id).join(',')} teachers={teachers} />
    </section>
    {meetings.map(meeting => <section key={meeting.id} className="rounded-2xl border border-cream-300 bg-cream-50 p-6">
      <h2 className="mb-4 text-lg">{formatMeetingDate(meeting.startsAt)}</h2>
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
        {meeting.registrations.length > 0 && <form action={retryMeetingNotifications} className="mt-4"><input type="hidden" name="meetingId" value={meeting.id} /><button className="rounded-full bg-mist-300 px-5 py-3">გაუგზავნელი წერილების გაგზავნა</button></form>}
      </details>
    </section>)}
  </div>;
}
