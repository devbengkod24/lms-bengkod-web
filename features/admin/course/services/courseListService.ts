import { deleteAdminCourse, getAdminListCourses, getAdminSectionCourse } from "@/app/api/admin/course";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import { canListCourses, firstSubSectionId } from "../utils/courseList";
import type { CourseData, CourseListQuery, CourseResponse, PreviewSubSectionIds } from "../types";

// Wrapper bertipe AxiosResponse padahal yang dikembalikan body respons.
export async function loadCourses(query: CourseListQuery, role?: string): Promise<CourseResponse | undefined> {
  if (!canListCourses(role)) return undefined;
  const response = await getAdminListCourses(query.search, query.page, query.pageSize);
  return response as unknown as CourseResponse;
}

export async function loadFirstSubSectionId(courseId: number): Promise<number | null> {
  try {
    const response = await getAdminSectionCourse(String(courseId));
    return firstSubSectionId(response.data);
  } catch {
    return null;
  }
}

// Berurutan satu per satu, sama dengan perilaku lama.
export async function loadPreviewSubSectionIds(
  courses: CourseData[],
  onReady?: (courseId: number, subId: number) => void,
): Promise<PreviewSubSectionIds> {
  const ids: PreviewSubSectionIds = {};
  for (const course of courses) {
    const subSectionId = await loadFirstSubSectionId(course.id);
    if (subSectionId) {
      ids[course.id] = subSectionId;
      onReady?.(course.id, subSectionId);
    }
  }
  return ids;
}

export async function removeCourse(id: number): Promise<string> {
  const response = await deleteAdminCourse(id);
  return getApiSuccessMessage(response, "Berhasil menghapus kursus");
}
