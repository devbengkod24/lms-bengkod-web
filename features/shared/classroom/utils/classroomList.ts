import type { Classroom, ClassroomQuery } from "../types";

export function classroomAccess(role?: string) {
  return {
    canManage: role === "admin" || role === "superadmin",
    canDelete: role === "superadmin",
  };
}

export function classroomRequest(query: ClassroomQuery) {
  const filterLocally = query.statusFilter !== "all";
  return {
    role: query.role === "superadmin" ? "admin" : query.role,
    page: filterLocally ? 1 : query.currentPage,
    limit: filterLocally ? 1000 : query.itemsPerPage,
  };
}

export function classroomPage<T extends Pick<Classroom, "is_active">>(
  rows: T[],
  { statusFilter, currentPage, itemsPerPage, isMobile }: ClassroomQuery,
  serverPages?: number,
  serverTotal?: number,
) {
  const filtered = statusFilter === "active" || statusFilter === "inactive"
    ? rows.filter((row) => row?.is_active === (statusFilter === "active"))
    : rows;
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  const total = statusFilter === "all" ? serverTotal : filtered.length;
  if (statusFilter !== "all" && !isMobile) {
    const start = (currentPage - 1) * itemsPerPage;
    return { rows: filtered.slice(start, start + itemsPerPage), totalPages, total };
  }
  return { rows: filtered, totalPages: serverPages ?? totalPages, total };
}
