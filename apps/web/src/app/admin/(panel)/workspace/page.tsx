import { requirePrivacyAdministrator } from '@/server/auth';
import { configuredWorkspaceTokenStore } from '@/server/workspace-token-store';
import { WORKSPACE_ACCOUNT, meetingDeliveryEnabled, corporateDeliveryEnabled, meetingPrivacyBlocked } from '@/server/meeting-workspace-policy';
import { publicMeetingRegistrationEnabled } from '@/lib/meeting-registration-policy';
import { publicCorporateInquiryEnabled } from '@/lib/corporate-registration-policy';
import { meetingEmailTemplates, meetingMessages } from '@/lib/meeting-messages';
import { deliveryStateLabel, deliveryKindLabel } from '@/lib/delivery-labels';
import { prisma } from '@/server/db';
import { reconcileMeetingDelivery } from './actions';

export default async function WorkspacePage({ searchParams }: { searchParams: Promise<{ authorization?: string }> }) {
  await requirePrivacyAdministrator();
  const { authorization } = await searchParams;
  let connected = false;
  try { connected = Boolean(await configuredWorkspaceTokenStore().load()); } catch { /* Configuration state only; no secret details. */ }
  const jobs = await prisma.meetingDelivery.groupBy({ by: ['state'], _count: true });
  const unresolved = await prisma.meetingDelivery.findMany({ where: { state: { in: ['uncertain', 'blocked'] } }, take: 25, orderBy: { dueAt: 'asc' } });
  return <div className="mx-auto max-w-4xl space-y-5">
    <h1 className="text-2xl">Workspace-ის ინტეგრაცია</h1>
    <p>გამგზავნი და ორგანიზატორი: {WORKSPACE_ACCOUNT}</p>
    <p>მუდმივი ავტორიზაცია: {connected ? 'შენახულია (ცოცხალი წვდომა აქ არ მოწმდება)' : 'არ არის გამართული'}</p>
    {authorization && <p role="status">ავტორიზაცია: {authorization === 'saved' ? 'გადამოწმებულია და უსაფრთხოდ ინახება' : 'ვერ დასრულდა; შეამოწმეთ Google-ის პარამეტრები და უფლებები'}</p>}
    <p>წერილების ტექსტები დამტკიცებულია: {meetingEmailTemplates.approved ? 'კი' : 'ელოდება დამტკიცებულ ტექსტს'}. საიტის შეტყობინებები: {meetingMessages.approved ? 'კი' : 'ელოდება დამტკიცებულ ტექსტს'}.</p>
    <p>საჯარო რეგისტრაცია: {publicMeetingRegistrationEnabled() && !meetingPrivacyBlocked() ? 'ჩართულია' : 'გამორთულია'}.</p>
    <p>ორგანიზაციების მოთხოვნების მიღება: {publicCorporateInquiryEnabled() && !meetingPrivacyBlocked() ? 'ჩართულია' : 'გამორთულია'}.</p>
    <p>შეხვედრების ავტომატური წერილები: {meetingDeliveryEnabled() ? 'ჩართულია' : 'გამორთულია'}.</p>
    {process.env.NODE_ENV === 'development' && !connected && <form method="post" action="/api/admin/workspace/start">
      <button type="submit" className="rounded-lg border p-3">ორგანიზატორის Calendar-ისა და Gmail-ის ავტორიზაცია</button>
      <p>ავტორიზაცია ინახება დაშიფრულ ადგილობრივ ფაილში და გამოიყენება წვდომის ავტომატურად გასაახლებლად. ეს მოქმედება წერილს არ აგზავნის და შეხვედრას არ ქმნის.</p>
    </form>}
    <p>ორგანიზაციების ავტომატური წერილები: {corporateDeliveryEnabled() ? 'ჩართულია' : 'გამორთულია'}. <a href="/admin/inquiries" className="underline">მოთხოვნების მართვა</a></p>
    <h2 className="text-xl">შეტყობინებების გაგზავნის რიგი</h2>
    <ul>{jobs.map(job => <li key={job.state}>{deliveryStateLabel(job.state)}: {job._count}</li>)}</ul>
    <p>თუ გაგზავნის შედეგი დაუდგენელია, განმეორებამდე ორგანიზატორის გაგზავნილ წერილებში მოძებნეთ Message-ID. ასეთი წერილები ავტომატურად ხელახლა არ იგზავნება.</p>
    {unresolved.map(job => <form key={job.id} action={reconcileMeetingDelivery} className="space-y-3 break-words rounded-lg border p-4">
      <p>{deliveryKindLabel(job.kind)}: {deliveryStateLabel(job.state)} ({job.lastError})</p>
      <p>ძიება გაგზავნილ წერილებში: <code>rfc822msgid:learntm-{job.id}@tmgeorgia.ge</code></p>
      <input name="id" type="hidden" value={job.id} />
      <label><input name="reviewed" value="yes" type="checkbox" required /> გამგზავნის საფოსტო ყუთში გადავამოწმე გაგზავნის შედეგი.</label>
      <select name="outcome"><option value="sent">გაგზავნა დადასტურებულია</option><option value="not_sent">არ გაგზავნილა — დასაშვები გაგზავნის გამეორება</option></select>
      <label>გადამოწმებული Gmail შეტყობინების ID (აუცილებელია გაგზავნის დადასტურებისთვის)<input name="providerId" maxLength={80} /></label>
      <button type="submit" className="rounded border p-2">შედეგის აღრიცხვა</button>
    </form>)}
  </div>;
}
