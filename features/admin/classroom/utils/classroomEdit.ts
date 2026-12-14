import type { ClassroomForm, FreeClassForm, PremiumClassForm } from "../types";
import type { ClassroomDetail } from "../types/classroomEdit";

const parsePercent = (val: unknown): number | undefined => {
  if (val === null || val === undefined) return undefined;
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const num = parseInt(val.replace("%", "").trim(), 10);
    return isNaN(num) ? undefined : num;
  }
  return undefined;
};

const normalizeTime = (val: unknown): string => {
  if (val === null || val === undefined) return "";
  let s = String(val).trim();
  if (!s) return "";
  const tIdx = s.indexOf("T");
  if (tIdx !== -1) s = s.substring(tIdx + 1);
  s = s.replace(/([zZ]|[+-]\d{2}:?\d{2})$/, "").trim();
  s = s.replace(".", ":");
  s = s.replace(/\.\d+/, "");
  const match = s.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  const hh = match[1].padStart(2, "0");
  const mm = match[2];
  return `${hh}:${mm}`;
};

export function freeEditForm(data: ClassroomDetail): FreeClassForm {
  return {
    name: data.name || "",
    is_free: true,
    path_id: data.path_id ?? undefined,
    start_class: data.start_class || "",
    end_class: data.end_class || "",
    description: data.description || "",
    course_percent: data.course_percent ?? 100,
    assignment_percent: data.assignment_percent ?? 0,
  };
}

export function premiumEditForm(classroom: ClassroomDetail): PremiumClassForm {
  const rawAssistants = Array.isArray(classroom.assistants) ? classroom.assistants : [];
  const assistantIds = rawAssistants
    .map((a) => (typeof a === "number" ? a : a.id))
    .filter((id): id is number => id !== undefined && id !== null);
  return {
    name: classroom.name || "",
    is_free: false,
    path_id: classroom.path_id ?? undefined,
    class_category_id: classroom.class_category_id ?? undefined,
    lecture_id: classroom.lecture_id ?? undefined,
    day: classroom.day ?? 1,
    time_start: normalizeTime(classroom.time_start),
    time_end: normalizeTime(classroom.time_end),
    room: classroom.room || "",
    quota: classroom.quota ?? 30,
    start_date: classroom.start_date || "",
    start_class: classroom.start_class || "",
    end_class: classroom.end_class || "",
    max_absent: classroom.max_absent ?? undefined,
    task_percent: parsePercent(classroom.task_percent),
    uts_percent: parsePercent(classroom.uts_percent),
    uas_percent: parsePercent(classroom.uas_percent),
    description: classroom.description || "",
    assistants: assistantIds,
    course_percent: classroom.course_percent ?? 60,
    assignment_percent: classroom.assignment_percent ?? 40,
    total_class_session: classroom.total_class_session ?? undefined,
  };
}

export function editableFields(form: ClassroomForm) {
  const { is_free, start_class, ...editableData } = form;
  return editableData;
}
