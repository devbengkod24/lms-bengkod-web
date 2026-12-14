import { getRole } from "@/app/api/general";
import { deleteClassroom, getAllClassroomV3 } from "@/app/api/kelas";
import type { ClassroomQuery } from "../types";
import { classroomPage, classroomRequest } from "../utils/classroomList";

export async function getClassroomRole(): Promise<string> {
  const response = await getRole();
  return response.data.role;
}

export async function listClassrooms(query: ClassroomQuery) {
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

export { deleteClassroom };
