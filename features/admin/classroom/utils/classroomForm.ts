import type { FreeClassForm, PremiumClassForm } from "../types";

export const DAYS = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 7, label: "Minggu" },
];

export function initialFreeForm(): FreeClassForm {
  return {
    name: "",
    is_free: true,
    path_id: undefined,
    start_class: "",
    end_class: "",
    description: "",
    course_percent: 100,
    assignment_percent: 0,
  };
}

export function initialPremiumForm(): PremiumClassForm {
  return {
    name: "",
    is_free: false,
    path_id: undefined,
    class_category_id: undefined,
    lecture_id: undefined,
    day: 1,
    time_start: "",
    time_end: "",
    room: "",
    quota: 30,
    start_date: "",
    start_class: "",
    end_class: "",
    max_absent: undefined,
    task_percent: 40,
    uts_percent: 30,
    uas_percent: 30,
    description: "",
    assistants: [],
    course_percent: 60,
    assignment_percent: 40,
    total_class_session: undefined,
  };
}

export function gradeTotals(formData: PremiumClassForm) {
  const finalGradeSum = (formData.course_percent || 0) + (formData.assignment_percent || 0);
  const classAssignmentSum = (formData.task_percent || 0) + (formData.uts_percent || 0) + (formData.uas_percent || 0);
  return { finalGradeSum, classAssignmentSum };
}

export function toggleAssistantId(ids: number[], id: number) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}
