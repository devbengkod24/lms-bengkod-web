import { getAllPivotCoursesPathTaken } from "@/app/api/student/path";
import type { PivotCourseResponse } from "@/app/interface/LearningPath";

export { getAllPathTaken, getDetailPathTaken, enrollPath } from "@/app/api/student/path";
export { getCourseSectionsClient } from "@/app/api/kursus";

export async function loadPathCourses(id: number, isActive: () => boolean) {
  const courses: PivotCourseResponse[] = [];
  const perPage = 10;

  for (let page = 1; isActive(); page++) {
    const response = await getAllPivotCoursesPathTaken(id, perPage, page);
    if (!Array.isArray(response.data)) throw new Error("Daftar kursus gagal dimuat. Silakan coba lagi.");
    courses.push(...response.data);

    const pagination = (response as { meta?: { pagination?: {
      last_page?: number;
      total_pages?: number;
      links?: { next?: string | null };
    } } }).meta?.pagination;
    const lastPage = pagination?.last_page ?? pagination?.total_pages;
    const hasNext = lastPage != null ? page < lastPage : Boolean(pagination?.links?.next);
    if (!hasNext || response.data.length === 0) break;
  }

  return courses.sort((first, second) => first.sort_order - second.sort_order);
}
