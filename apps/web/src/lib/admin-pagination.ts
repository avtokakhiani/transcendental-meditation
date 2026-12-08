export const ADMIN_PAGE_SIZE = 30;
export function adminSearch(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, 260) : '';
}
export function adminPage(value: unknown): number {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}
export function adminPagination(total: number, requested: number) {
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const page = Math.min(Math.max(1, requested), pages);
  return { total, page, pages, take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE };
}
