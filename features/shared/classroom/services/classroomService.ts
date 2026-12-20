import { getRole } from "@/app/api/general";
import { getAllClassroomV3 } from "@/app/api/kelas";
import { createRequest } from "@/app/api/request";
import type { Classroom, ClassroomQuery, TeachingRole } from "../types";
import { classroomPage, classroomRequest } from "../utils/classroomList";

export async function getClassroomRole(): Promise<string> {
  const response = await getRole();
  return response.data.role;
}

type TeachingRow = Pick<Classroom,
  "id" | "name" | "is_active" | "student_count" | "quota" | "time_start" | "time_end" | "room"
> & {
  lecture: string | null;
  class_category?: string;
  period: string | null;
  day: string | null;
  is_free?: boolean;
};

async function listTeachingClassrooms(query: ClassroomQuery, role: TeachingRole) {
  // Load all pages for accurate counts across tabs. Lecture V1 ignores the status filter.
  const loadAll = query.allPages || query.isMobile || query.statusFilter !== "all";
  let page = loadAll ? 1 : query.currentPage;
  const rows: Classroom[] = [];
  const params = new URLSearchParams({
    search: query.searchTerm, per_page: String(loadAll ? 100 : query.itemsPerPage),
  });
  while (true) {
    params.set("page", String(page));
    const response = await createRequest(`/api/v1/${role}/classrooms?${params}`);
    const pagination = response?.meta?.pagination;
    if (!Array.isArray(response?.data) || !Number.isInteger(pagination?.total_pages) ||
        !Number.isInteger(pagination?.total) || pagination.current_page !== page) {
      throw new Error("Respons daftar kelas tidak valid");
    }
    for (const item of response.data as TeachingRow[]) {
      const { lecture, period, day, class_category, ...row } = item;
      rows.push({
        ...row, classroom_category_name: class_category, lecture_name: lecture ?? undefined, period_label: period,
        day_label: day, is_free: item.is_free ?? null,
      });
    }
    if (!loadAll) return classroomPage(rows, query, pagination.total_pages, pagination.total);
    if (page >= pagination.total_pages) return classroomPage(rows, query, undefined, rows.length);
    page++;
  }
}

export async function listClassrooms(query: ClassroomQuery) {
  if (query.role === "lecture" || query.role === "assistant") return listTeachingClassrooms(query, query.role);
  const { page, limit, role } = classroomRequest(query);
  const response = await getAllClassroomV3(
    query.searchTerm, page, limit, role, query.statusFilter, "latest", query.kategoriFilter,
  );
  return classroomPage(
    Array.isArray(response?.data) ? response.data : [],
    query,
    response?.meta?.pagination?.total_pages,
    response?.meta?.pagination?.total,
  );
}
