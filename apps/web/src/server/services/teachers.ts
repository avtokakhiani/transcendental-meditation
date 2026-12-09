import { z } from 'zod';
import type { Prisma, PrismaClient } from '../../generated/prisma/client';

export class TeacherEditBlocked extends Error {}

/** All teacher/assignment administration takes this lock before meeting locks. */
export async function lockTeacherDirectory(tx: Prisma.TransactionClient) {
  await tx.$queryRaw`SELECT [id] FROM [dbo].[teachers] WITH (UPDLOCK, HOLDLOCK)`;
}

const teacherInput = z.object({
  id: z.union([z.uuid(), z.literal('')]),
  fullName: z.string().trim().min(1).max(201).regex(/^[^\r\n]+$/),
  isActive: z.boolean(),
});

export async function saveTeacherData(db: PrismaClient, data: FormData): Promise<{ error?: string; success?: string }> {
  const parsed = teacherInput.safeParse({ id: data.get('id') || '', fullName: data.get('fullName'), isActive: data.get('isActive') === 'on' });
  if (!parsed.success) return { error: 'მიუთითე მასწავლებლის სახელი და გვარი (მაქსიმუმ 201 სიმბოლო).' };
  const { id, ...value } = parsed.data;
  try {
    await db.$transaction(async tx => {
      await lockTeacherDirectory(tx);
      if (id) {
        const previous = await tx.teacher.findUniqueOrThrow({ where: { id } });
        const upcoming = { startsAt: { gt: new Date() }, status: { in: ['open', 'closed'] } };
        if (!value.isActive && await tx.introductoryMeetingTeacher.count({ where: { teacherId: id, meeting: upcoming } })) {
          throw new TeacherEditBlocked('დეაქტივაციამდე შეცვალე მასწავლებელი მომავალ გამოქვეყნებულ შეხვედრებში.');
        }
        if (previous.fullName !== value.fullName && await tx.introductoryMeetingTeacher.count({
          where: { teacherId: id, meeting: { ...upcoming, registrations: { some: {} } } },
        })) throw new TeacherEditBlocked('რეგისტრირებულ მომავალ შეხვედრებში მასწავლებლის სახელის შეცვლა შეზღუდულია.');
        await tx.teacher.update({ where: { id }, data: value });
      } else await tx.teacher.create({ data: value });
    });
    return { success: 'მასწავლებელი შენახულია.' };
  } catch (error) {
    return { error: error instanceof TeacherEditBlocked ? error.message : 'მასწავლებლის შენახვა ვერ მოხერხდა.' };
  }
}
