import type { CategoryOption, CategoryPill } from "../types";

export const DEFAULT_PAGE_SIZE = 8;

export function canListLearningPaths(role?: string): boolean {
  return role === "superadmin" || role === "admin";
}

export function toCategoryPills(options: CategoryOption[]): CategoryPill[] {
  const master = options
    .filter(option => {
      const name = option.name?.trim();
      return Boolean(name) && name.toLowerCase() !== "lainnya";
    })
    .map(option => ({ id: option.id as number | null, name: option.name.trim() }));
  return [{ id: null, name: "Semua" }, ...master];
}

export function badgeCategoryName(category?: { name?: string } | null): string | null {
  return category?.name && category.name.trim().toLowerCase() !== "lainnya" ? category.name.trim() : null;
}

// request.ts melempar { status }; { response.status } tetap diterima untuk galat axios mentah.
export function isUnprocessable(error: unknown): boolean {
  const value = error as { status?: number; response?: { status?: number } } | null;
  return (value?.status ?? value?.response?.status) === 422;
}

export function listRange(currentPage: number, pageSize: number, count: number, total: number): string {
  if (!count) return `Menampilkan 0 dari ${total} learning path`;
  const first = (currentPage - 1) * pageSize + 1;
  return `Menampilkan ${first}–${first + count - 1} dari ${total} learning path`;
}

export function visiblePages(current: number, pages: number): (number | null)[] {
  if (pages <= 3) return Array.from({ length: pages }, (_, i) => i + 1);
  if (current <= 2) return [1, 2, 3, null, pages];
  if (current >= pages - 1) return [1, null, pages - 2, pages - 1, pages];
  return [1, null, current - 1, current, current + 1, null, pages];
}
