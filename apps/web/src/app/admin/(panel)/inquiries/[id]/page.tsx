import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requirePrivacyAdministrator } from '@/server/auth';
import { prisma } from '@/server/db';
import { formatMeetingDate } from '@/lib/meetings';
import { deliveryKindLabel, deliveryStateLabel } from '@/lib/delivery-labels';

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePrivacyAdministrator(); const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const inquiry = await prisma.corporateInquiry.findUnique({ where: { id }, include: { deliveries: true } });
  if (!inquiry) notFound();
  return <div className="mx-auto max-w-4xl space-y-5 text-plum-800">
    <h1 className="text-2xl">{inquiry.organization}</h1>
    <section className="space-y-3 rounded-2xl border border-cream-300 bg-cream-50 p-6">
      <p>საკონტაქტო პირი: {inquiry.name}</p><p>ელფოსტა: <a className="underline" href={`mailto:${inquiry.email}`}>{inquiry.email}</a></p>
      {inquiry.phone && <p>ტელეფონი: {inquiry.phone}</p>}<p>დაკავშირების სასურველი ფორმა: {inquiry.contactMethod}</p>
      {inquiry.message && <p className="whitespace-pre-wrap break-words">{inquiry.message}</p>}
      <p>მიღებულია: {formatMeetingDate(inquiry.createdAt)}</p><p>შენახვის ბოლო ვადა: {formatMeetingDate(inquiry.retentionExpiresAt)}</p>
      <p>დამუშავება: {inquiry.processingRestrictedAt ? 'შეზღუდულია' : 'აქტიურია'}</p>
      {inquiry.deliveries.map(job => <p key={job.id}>{deliveryKindLabel(job.kind)}: {deliveryStateLabel(job.state)}</p>)}
    </section>
    <p className="leading-7">მონაცემების გასწორება, დამუშავების შეზღუდვა, შენახვის ვადა და წაშლა იმართება <a href="/admin/privacy" className="underline">მონაცემთა დაცვის გვერდზე</a>, ელფოსტით ძიების შემდეგ. გაგზავნის აღრიცხვა და კონტროლირებადი გამეორება — <a href="/admin/workspace" className="underline">Workspace-ში</a>.</p>
  </div>;
}
