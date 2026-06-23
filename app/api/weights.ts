import { createRequest, createPutRequest } from "./request";

export interface ClassroomWeights {
  classroom_id: number;
  name: string;
  course_percent: number;
  assignment_percent: number;
  task_percent: number;
  uts_percent: number;
  uas_percent: number;
  regular_quiz_pct: number;
  final_quiz_pct: number;
}

export interface ClassroomWeightsResponse {
  data: ClassroomWeights;
  meta: {
    status_code: number;
    success: boolean;
    message: string;
  };
}

export interface ClassroomWeightsPayload {
  course_percent: number;
  assignment_percent: number;
  task_percent: number;
  uts_percent: number;
  uas_percent: number;
  regular_quiz_pct: number;
  final_quiz_pct: number;
}

export const getClassroomWeights = async (
  classroomId: number | string
): Promise<ClassroomWeightsResponse> =>
  (await createRequest(
    `/api/v3/assistant/classrooms/${classroomId}/weights`
  )) as unknown as ClassroomWeightsResponse;

export const updateClassroomWeights = async (
  classroomId: number | string,
  payload: ClassroomWeightsPayload
): Promise<ClassroomWeightsResponse> =>
  (await createPutRequest(
    `/api/v3/assistant/classrooms/${classroomId}/weights`,
    payload
  )) as unknown as ClassroomWeightsResponse; 

// ==========================================
// Assistant Classroom Grades (V3)
// ==========================================
// Sumber nilai akhir per siswa — dipakai oleh MahasiswaSection
// untuk preview Nilai Kursus / Tugas / Akhir dengan bobot yang benar.
// Lihat FE_CONTEXT_BOBOT_ASISTEN.md §7.1.
//
// Actual BE response shape (2026-06-21):
// {
//   "data": {
//     "classroom_id": 13,
//     "classroom_name": "TESTING",
//     "weights": { course: {...}, assignment: {...} },
//     "students": [
//       {
//         "student_id": 22,
//         "student_name": "Tri Yuliana",
//         "enrolled_at": "...",
//         "summary": {
//           "course_score": 95.5,
//           "assignment_score": 0,
//           "final_score": 47.75
//         },
//         "status": { "course": {...}, "assignment": {...}, "is_graded": true }
//       }
//     ],
//     "meta": { "total_students": 1, "graded_students": 1, "no_grade_students": 0 }
//   },
//   "meta": { "status_code": 200, "success": true, "message": "..." }
// }

export interface AssistantGradeWeights {
  course?: {
    course_pct?: number;
    regular_quiz_pct?: number;
    final_quiz_pct?: number;
  };
  assignment?: {
    assignment_pct?: number;
    task_pct?: number;
    uts_pct?: number;
    uas_pct?: number;
  };
}

export interface AssistantStudentSummary {
  course_score: number | null;
  assignment_score: number | null;
  final_score: number | null;
}

export interface AssistantStudentGrade {
  student_id: number;
  student_name?: string;
  identity_code?: string;
  enrolled_at?: string;
  score?: number | null; // NEW (per FE_CONTEXT_BOBOT_ASISTEN.md §7.2): final score, sama dengan detail
  summary: AssistantStudentSummary;
  status?: {
    course?: Record<string, unknown>;
    assignment?: Record<string, unknown>;
    is_graded?: boolean;
  };
}

export interface AssistantGradesPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface AssistantGradesFilter {
  graded_only: boolean;
  search: string | null;
}

export interface AssistantGradesDataMeta {
  total_students?: number;
  graded_students?: number;
  no_grade_students?: number;
  returned_count?: number; // NEW: count in current response
  filter?: AssistantGradesFilter; // NEW: echo active filter
  pagination?: AssistantGradesPagination; // NEW: pagination meta
}

export interface AssistantGradesData {
  classroom_id: number;
  classroom_name?: string;
  weights?: AssistantGradeWeights;
  students: AssistantStudentGrade[];
  meta?: AssistantGradesDataMeta;
}

export interface AssistantGradesResponse {
  data: AssistantGradesData;
  meta: {
    status_code: number;
    success: boolean;
    message: string;
  };
}

export interface AssistantGradesQuery {
  graded_only?: boolean;
  search?: string;
  page?: number;
  per_page?: number;
}

export const getAssistantClassroomGrades = async (
  classroomId: number | string,
  query: AssistantGradesQuery = {}
): Promise<AssistantGradesResponse> => {
  const params = new URLSearchParams();
  if (query.graded_only !== undefined) {
    params.set("graded_only", String(query.graded_only));
  }
  if (query.search && query.search.trim() !== "") {
    params.set("search", query.search.trim());
  }
  if (query.page && query.page > 0) {
    params.set("page", String(query.page));
  }
  if (query.per_page && query.per_page > 0) {
    params.set("per_page", String(query.per_page));
  }
  const qs = params.toString();
  const url = `/api/v3/assistant/classrooms/${classroomId}/grades${
    qs ? `?${qs}` : ""
  }`;
  return (await createRequest(url)) as unknown as AssistantGradesResponse;
};

export const getAssistantStudentGrade = async (
  classroomId: number | string,
  studentId: number | string
): Promise<{ data: AssistantStudentGrade }> =>
  (await createRequest(
    `/api/v3/assistant/classrooms/${classroomId}/students/${studentId}/grade`
  )) as unknown as { data: AssistantStudentGrade };