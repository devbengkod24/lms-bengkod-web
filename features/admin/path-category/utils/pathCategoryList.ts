import type { PathCategoryListResponse, PathCategoryListResult } from "../types";

export function toListResult(response?: PathCategoryListResponse | null): PathCategoryListResult | undefined {
  if (!response || !response.data) return undefined;
  const pagination = response.meta?.pagination;
  return { rows: response.data, totalPages: pagination ? pagination.total_pages : 1 };
}

export function rowNumber(currentPage: number, pageSize: number, index: number): number {
  return (currentPage - 1) * pageSize + index + 1;
}
