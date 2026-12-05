import Link from 'next/link';
import { requirePrivacyAdministrator } from '@/server/auth';
import { prisma } from '@/server/db';
import { formatMeetingDate } from '@/lib/meetings';
import { deliveryKindLabel, deliveryStateLabel } from '@/lib/delivery-labels';

export default async function InquiriesPage() {
  await requirePrivacyAdministrator();
  const inquiries = await prisma.corporateInquiry.findMany({ take: 100, orderBy: { createdAt: 'desc' }, include: { deliveries: true } });
  return <div className="mx-auto max-w-4xl space-y-6 text-plum-800">
    <h1 className="text-2xl">ორგანიზაციების მოთხოვნები</h1>
    <p className="text-sm leading-7">მონაცემები კონფიდენციალურია. გაგზავნის დაუდგენელი შედეგები გადაამოწმეთ <Link href="/admin/workspace" className="underline">Workspace-ის რიგში</Link>.</p>
    {!inquiries.length && <p>მოთხოვნები ჯერ არ არის.</p>}
    {inquiries.map(inquiry => <section key={inquiry.id} className="space-y-3 rounded-2xl border border-cream-300 bg-cream-50 p-6">
      <h2 className="text-lg"><Link href={`/admin/inquiries/${inquiry.id}`} className="underline">{inquiry.organization}</Link></h2>
      <p>{inquiry.name} — {inquiry.email}</p><time dateTime={inquiry.createdAt.toISOString()}>{formatMeetingDate(inquiry.createdAt)}</time>
      <p>დამუშავება: {inquiry.processingRestrictedAt ? 'შეზღუდულია' : 'აქტიურია'}</p>
      {inquiry.deliveries.map(job => <p key={job.id}>{deliveryKindLabel(job.kind)}: {deliveryStateLabel(job.state)}</p>)}
    </section>)}
    {inquiries.length === 100 && <p>ნაჩვენებია ბოლო 100 მოთხოვნა. ძველი ჩანაწერები მოძებნეთ მონაცემთა დაცვის გვერდზე ელფოსტით.</p>}
  </div>;
}
