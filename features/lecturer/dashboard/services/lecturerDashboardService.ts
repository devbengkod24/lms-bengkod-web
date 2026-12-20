import { getDataDashboard } from "@/app/api/dashboardDosenAsisten";
import { getAllAbsence } from "@/app/api/absence";
import { createRequest } from "@/app/api/request";
import type { DashboardData } from "@/app/interface/DashBoardDosenAsisten";
import type { LecturerClass, LecturerCourse, PendingRequests } from "../types";

export async function loadLecturerDashboard(): Promise<DashboardData> {
  const { data } = await getDataDashboard("lecture");
  if (!data?.class_information || !Array.isArray(data.presence_this_week)) {
    throw new Error("Data dashboard dosen tidak tersedia.");
  }
  return data;
}

export async function loadPendingRequests(): Promise<PendingRequests> {
  // The absence list uses the same waiting status as the verification page.
  const response = await getAllAbsence("", 1, 3, "lecture", 1);
  const requests = response as unknown as PendingRequests;
  if (!Array.isArray(requests?.data) || !Number.isInteger(requests.meta?.pagination?.total)) {
    throw new Error("Daftar izin tidak tersedia.");
  }
  return requests;
}

export async function loadLecturerClasses() {
  // Lecture V1 does not apply the status query. Filter before paginating the visible cards.
  const active: LecturerClass[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const response = await createRequest(`/api/v1/lecture/classrooms?per_page=50&page=${page}`);
    if (!Array.isArray(response?.data) || !Number.isInteger(response.meta?.pagination?.total_pages)) {
      throw new Error("Daftar kelas tidak tersedia.");
    }
    active.push(...response.data.filter((item: LecturerClass) => item.is_active));
    totalPages = response.meta.pagination.total_pages;
    page++;
  } while (page <= totalPages);
  return active;
}

export async function loadLecturerCourses(classroomId: number): Promise<LecturerCourse[]> {
  const response = await createRequest(`/api/v1/lecture/classrooms/${classroomId}/detail`);
  if (!Array.isArray(response?.data?.courses)) throw new Error("Kursus kelas tidak tersedia.");
  return response.data.courses;
}
