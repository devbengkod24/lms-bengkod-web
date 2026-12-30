import { entityKey } from "@/features/admin/breadcrumb/routes";
import type { CourseData, PreviewSubSectionIds } from "../types";

export const COURSE_PAGE_SIZE = 9;

// Cabang lecture tidak bisa jalan (API menolak); dipertahankan sampai ada keputusan PL.
export function canListCourses(role?: string): boolean {
  return role === "superadmin" || role === "admin" || role === "lecture";
}

export function toToolsList(tools?: string): string[] {
  return (tools || "")
    .split(",")
    .map((tool) => tool.trim())
    .filter(Boolean);
}

export function courseBreadcrumbLabels(courses: CourseData[]): Record<string, string> {
  return Object.fromEntries(courses.map((course) => [entityKey("course", course.id), course.title]));
}

export function courseTemplateHref(pathname: string): string {
  const role = pathname.split("/")[2] === "superadmin" ? "superadmin" : "admin";
  return `/dashboard/${role}/template`;
}

function ordered(items: unknown) {
  if (!Array.isArray(items)) return [];
  return items.filter(item => item && typeof item === "object")
    .sort((a, b) => (a.sort_order ?? Infinity) - (b.sort_order ?? Infinity));
}

export function firstSubSectionId(data: unknown): number | null {
  const sections = data && typeof data === "object" && "sections" in data ? data.sections : data;
  for (const section of ordered(sections)) {
    const first = ordered(section.sub_sections).find(sub => Number.isSafeInteger(sub.id) && sub.id > 0);
    if (first) return first.id;
  }
  return null;
}

export function coursePreviewHref(course: CourseData, previewIds: PreviewSubSectionIds): string | null {
  const id = previewIds[course.id];
  return id ? `/kursus/${course.id}/sub-section/${id}` : null;
}

export function listRange(currentPage: number, pageSize: number, count: number, total: number): string {
  if (!count) return `Menampilkan 0 dari ${total} kursus`;
  const first = (currentPage - 1) * pageSize + 1;
  return `Menampilkan ${first}–${first + count - 1} dari ${total} kursus`;
}

export function visiblePages(current: number, pages: number): (number | null)[] {
  if (pages <= 3) return Array.from({ length: pages }, (_, i) => i + 1);
  if (current <= 2) return [1, 2, 3, null, pages];
  if (current >= pages - 1) return [1, null, pages - 2, pages - 1, pages];
  return [1, null, current - 1, current, current + 1, null, pages];
}
