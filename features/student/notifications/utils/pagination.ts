import type { ClassInformation } from "../types/studentNotifications";

const PAGE_SIZE = 5;

export function getNotificationPage(items: ClassInformation[], page: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;

  return { totalPages, currentPage, visibleItems: items.slice(start, start + PAGE_SIZE) };
}
