import type { PathCategoryListResponse, PathCategoryListResult } from "../types";

export function toListResult(response?: PathCategoryListResponse | null): PathCategoryListResult | undefined {
  if (!response || !response.data) return undefined;
  const pagination = response.meta?.pagination;
  return {
    rows: response.data,
    totalPages: pagination ? pagination.total_pages : 1,
    total: pagination ? pagination.total : response.data.length,
  };
}

export function rowNumber(currentPage: number, pageSize: number, index: number): number {
  return (currentPage - 1) * pageSize + index + 1;
}

export function listRange(currentPage: number, pageSize: number, count: number, total: number): string {
  if (!count) return `Menampilkan 0 dari ${total} kategori`;
  const first = rowNumber(currentPage, pageSize, 0);
  return `Menampilkan ${first}–${first + count - 1} dari ${total} kategori`;
}

export function visiblePages(current: number, pages: number): (number | null)[] {
  if (pages <= 3) return Array.from({ length: pages }, (_, i) => i + 1);
  if (current <= 2) return [1, 2, 3, null, pages];
  if (current >= pages - 1) return [1, null, pages - 2, pages - 1, pages];
  return [1, null, current - 1, current, current + 1, null, pages];
}
