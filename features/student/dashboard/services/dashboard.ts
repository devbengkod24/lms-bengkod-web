import { createRequest } from "@/app/api/request";
import type { ClassroomPage } from "../utils/activeClassrooms";
import type { AssignmentGroups } from "../utils/agenda";

export function getAssignmentPage(offset: number): Promise<{ data: AssignmentGroups }> {
  return createRequest(`/api/v3/student/dashboards/assignments?limit=50&offset=${offset}`);
}

export async function getClassroomPage(page: number) {
  const response: { data: { classrooms?: ClassroomPage } } = await createRequest(`/api/v3/student/dashboards?page=${page}`);
  const result = response.data.classrooms;
  if (result?.current_page !== page || !Array.isArray(result.data)) throw new Error("Kelas gagal dimuat");
  return result.data;
}

export { getStudentDashboardV3 } from "@/app/api/student/dashboard";
export { getProfile } from "@/app/api/general";
