import { createRequest } from "@/app/api/request";
import { getStudentDashboardV3 } from "@/app/api/student/dashboard";
import type { ClassroomPage } from "../utils/activeClassrooms";
import type { AssignmentGroups } from "../utils/agenda";

export function getAssignmentPage(offset: number): Promise<{ data: AssignmentGroups }> {
  return createRequest(`/api/v3/student/dashboards/assignments?limit=50&offset=${offset}`);
}

async function getClassroomPage(page: number) {
  const response = await createRequest(`/api/v3/student/dashboards?page=${page}`, localClassroomRead);
  const result = dashboardClassrooms(response, page);
  if (!result) throw new Error("Kelas gagal dimuat");
  return result;
}

function dashboardClassrooms(response: unknown, pageNumber = 1) {
  const { data, meta } = response as {
    data?: { classrooms?: ClassroomPage };
    meta?: { sections?: { classrooms?: { ok: boolean } } };
  };
  const page = data?.classrooms;
  if (meta?.sections?.classrooms?.ok !== false && Array.isArray(page?.data) &&
      (page.current_page ?? 1) === pageNumber) return page;
}

const localClassroomRead = { handleMaintenanceLocally: true };

export function createDashboardClassroomRequests() {
  const pages = new Map<number, Promise<ClassroomPage>>();
  let dashboard: ReturnType<typeof getStudentDashboardV3> | undefined;

  function getDashboard(handleMaintenanceLocally = false) {
    dashboard ??= getStudentDashboardV3({ limit: 50 }, { handleMaintenanceLocally }).then(response => {
      const page = dashboardClassrooms(response);
      if (page) pages.set(1, Promise.resolve(page));
      return response;
    }).finally(() => { dashboard = undefined; });
    return dashboard;
  }

  function getPage(page: number) {
    const cached = pages.get(page);
    if (cached) return cached;

    const request = (page === 1 ? getDashboard(true).then(response => {
      const first = dashboardClassrooms(response);
      if (!first) throw new Error("Kelas gagal dimuat");
      return first;
    }) : getClassroomPage(page)).catch((error: unknown) => {
      if (pages.get(page) === request) pages.delete(page);
      throw error;
    });
    pages.set(page, request);
    return request;
  }

  return { getDashboard, getPage };
}
export { getProfile } from "@/app/api/general";
