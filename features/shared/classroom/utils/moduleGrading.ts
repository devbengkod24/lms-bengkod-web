import type { ModuleType } from "../types/classroomDetail";
import type { GradingContext, ModuleStudent, ModuleStudentList } from "../types/moduleGrading";
import { MODULE_TEXT } from "./classroomModules";

export function showGradingStatus(type: ModuleType, fields: ModuleStudentList["builder_fields"]) {
  return type === "ASSIGNMENT" || Boolean(fields?.some(field => field.needs_manual_grading));
}

export function submissionTimestamp(type: ModuleType, student: ModuleStudent) {
  return type === "QUIZ" ? student.submitted_at :
    student.updated_at || student.last_attempted_at || student.attempted_at || student.submitted_at;
}

export function submissionTime(type: ModuleType, student: ModuleStudent) {
  const value = submissionTimestamp(type, student);
  return value ? new Date(value).toLocaleString("sv-SE").replace("T", " ").slice(0, 19) : "-";
}

export function gradingHref(context: GradingContext, student: Pick<ModuleStudent, "id" | "status">) {
  if (!student.status || !student.id) return null;
  const { user, classroomId, type, assignmentId, courseId, itemType } = context;
  return `/dashboard/${user}/kelas/${classroomId}/${MODULE_TEXT[type].route}/${assignmentId}/grade/${student.id}?courseId=${courseId}&type=${itemType}`;
}

export type SubmissionFilter = "all" | "submitted" | "missing" | "pending";

export function filterModuleStudents(students: ModuleStudent[], filter: SubmissionFilter, search: string) {
  const term = search.trim().toLowerCase();
  const counts = { all: students.length, submitted: 0, missing: 0, pending: 0 };
  const matches = students.filter(student => {
    const submitted = Boolean(student.status);
    const pending = student.status === "PENDING_GRADING";
    counts[submitted ? "submitted" : "missing"]++;
    if (pending) counts.pending++;
    const include = filter === "all" || (filter === "pending" ? pending : submitted === (filter === "submitted"));
    return include && student.student_name.toLowerCase().includes(term);
  });
  return { counts, matches };
}
