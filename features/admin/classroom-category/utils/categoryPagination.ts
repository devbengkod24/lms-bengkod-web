import type { CategoryPage } from "../types";

export function categoryRange(page: CategoryPage, count: number, current: number) {
  if (page.total == null || !page.per_page || !page.current_page) {
    return `Menampilkan halaman ${current} dari ${page.total_pages}`;
  }
  const offset = (page.current_page - 1) * page.per_page;
  const range = count ? `${offset + 1}–${offset + count}` : "0";
  return `Menampilkan ${range} dari ${page.total} data`;
}

// Keep the three-page window used by PaginationCustom.
export function visiblePages(current: number, pages: number) {
  if (pages <= 3) return Array.from({ length: pages }, (_, i) => i + 1);
  if (current <= 2) return [1, 2, 3, null, pages];
  if (current >= pages - 1) return [1, null, pages - 2, pages - 1, pages];
  return [1, null, current - 1, current, current + 1, null, pages];
}
