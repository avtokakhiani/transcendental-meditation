export type TeacherOption = { id: string; fullName: string; isActive: boolean };

export function teacherNames(assignments: { teacher: { fullName: string } }[]) {
  return assignments.map(item => item.teacher.fullName).sort((a, b) => a.localeCompare(b, 'ka'));
}

export function teacherDetails(names: string[]) {
  return { teacherLabel: names.length === 1 ? 'მასწავლებელი' : 'მასწავლებლები', teacherNames: names.join(', ') };
}

export function defaultTeacherIds(teachers: TeacherOption[]) {
  const active = teachers.filter(teacher => teacher.isActive);
  return active.length === 1 ? [active[0]!.id] : [];
}
