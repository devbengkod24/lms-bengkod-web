import { entityKey } from "@/features/admin/breadcrumb/routes";
import type { CourseData, PreviewSubSectionIds } from "../types";

export const COURSE_PAGE_SIZE = 9;
export const COURSE_PAGE_SIZE_OPTIONS = [9, 18, 27, 45];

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

type SectionLike = { sub_sections?: { id: number }[] };

// BE mengirim objek {final_quiz_section_id, sections}, bukan array: for...of melempar TypeError,
// sehingga preview selalu memakai first_article_id (perilaku lama, fix/ terpisah).
export function firstSubSectionId(data: unknown): number | null {
  const sections = (data || []) as SectionLike[];
  for (const section of sections) {
    const first = section.sub_sections?.[0];
    if (first) return first.id;
  }
  return null;
}

export function coursePreviewHref(course: CourseData, previewIds: PreviewSubSectionIds): string {
  return `/kursus/${course.id}/sub-section/${previewIds[course.id] || course.first_article_id}`;
}
