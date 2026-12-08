import Link from 'next/link';
import { requirePrivacyAdministrator } from '@/server/auth';
import { prisma } from '@/server/db';
import { searchInquiries } from '@/server/services/admin-inquiries';
import { InquiryList } from '@/components/admin/inquiry-list';

export default async function InquiriesPage() {
  await requirePrivacyAdministrator();
  const result = await searchInquiries(prisma);
  return <div className="mx-auto max-w-4xl space-y-6 text-plum-800">
    <h1 className="text-2xl">ორგანიზაციების მოთხოვნები</h1>
    <p className="text-sm leading-7">მონაცემები კონფიდენციალურია. გაგზავნის დაუდგენელი შედეგები გადაამოწმეთ <Link href="/admin/workspace" className="underline">Workspace-ის რიგში</Link>.</p>
    <InquiryList initial={result}/>
  </div>;
}
