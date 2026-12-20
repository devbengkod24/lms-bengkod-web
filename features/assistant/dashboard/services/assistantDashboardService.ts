import { getCourseSections } from "@/app/api/kursus";
import { createRequest } from "@/app/api/request";
import type { AssistedClassPage, AssistantDashboardData, LastCourse } from "../types";

export function getAssistantDashboard(): Promise<AssistantDashboardData> {
  return createRequest("/api/v1/assistant/dashboard");
}

export async function getPreviewIds(courses: LastCourse[]) {
  const ids: Record<number, number> = {};
  for (const course of courses) {
    try {
      const response = await getCourseSections(course.id);
      for (const section of response?.sections ?? []) {
        if (section.sub_sections?.length) {
          ids[course.id] = section.sub_sections[0].id;
          break;
        }
      }
    } catch {
      // Jika section gagal dimuat, gunakan artikel pertama dari dashboard.
      continue;
    }
  }
  return ids;
}

export async function getAssistedClasses(page: number): Promise<AssistedClassPage> {
  const response = await createRequest(`/api/v1/assistant/classrooms?status=active&per_page=3&page=${page}`);
  if (!Array.isArray(response?.data) || !Number.isInteger(response.meta?.pagination?.total_pages)) {
    throw new Error("Respons daftar kelas tidak valid.");
  }
  return response;
}
