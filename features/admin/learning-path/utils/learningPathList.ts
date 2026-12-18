import type { CategoryOption, CategoryPill } from "../types";

export const DEFAULT_PAGE_SIZE = 8;
export const PAGE_SIZE_OPTIONS = [8, 12, 20, 40, 100];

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
