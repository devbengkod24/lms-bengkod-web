import { getRolePath } from "@/app/lib/getRolePath";
import type { ModuleItem, ModuleType } from "../types/classroomDetail";

export const MODULE_TEXT: Record<ModuleType, { label: string; route: string }> = {
  QUIZ: { label: "Quiz", route: "quiz" },
  ASSIGNMENT: { label: "Assignment", route: "assignment" },
};

export function moduleDetails(item: ModuleItem, classroomId: string, role: string | undefined, type: ModuleType) {
  const { submitted, total_students } = item.submission_summary;
  const progress = total_students > 0 ? (submitted / total_students) * 100 : 0;
  const isManual = item.builder_fields.some(field => field.needs_manual_grading || !field.is_auto_graded);
  const { route } = MODULE_TEXT[type];
  const href = `/dashboard/${getRolePath(role || "")}/kelas/${classroomId}/${route}/${item.id}?assignmentId=${item.id}&itemType=${item.type}&classroomId=${classroomId}`;
  return { submitted, total_students, progress, isManual, href };
}
