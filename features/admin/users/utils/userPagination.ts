import type { UserPaginationMeta } from "../types";

export function formatUserRange(
  pagination: UserPaginationMeta,
  count: number,
  currentPage: number,
  unitLabel: string,
): string {
  if (!pagination.total || count === 0) return `Menampilkan 0 ${unitLabel}`;
  const start = (currentPage - 1) * pagination.per_page + 1;
  const end = start + count - 1;
  return `Menampilkan ${start}–${end} dari ${pagination.total} ${unitLabel}`;
}

export function getVisiblePages(current: number, total: number): (number | null)[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: (number | null)[] = [1];
  if (current > 3) pages.push(null);
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (current < total - 2) pages.push(null);
  pages.push(total);
  return pages;
}
