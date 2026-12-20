import { createRequest, createPostRequest, createPutRequest } from "./request";
import { chooseCourseClassroomMessage, resolveClassroomId } from "@/app/lib/classroom";
import type { SubmitAnswer } from "@/app/lib/quiz";

// ==================== TYPES ====================

export type SubmissionStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'PENDING_GRADING' | 'GRADED';

// Response dari POST /start (quiz bertimer)
export interface StartQuizSessionResponse {
  data: {
    started_at: string;
    expires_at: string;
    remaining_seconds: number;
    restored_answers: { field_id: number; value: string; selected_options?: number[] }[];
  };
}

// Payload pada error 423 Locked
export interface QuizLockErrorPayload {
  message: string;
  active_quiz: {
    course_id: number;
    quiz_type: string;
    quiz_id: number;
    title: string;
    remaining_seconds: number;
  };
}

export interface SubmissionAnswer {
  attempt_number: number;
  is_best: boolean;
  builder_field_id: number;
  value_text: string | null;
  score: string | null;
}

export interface SubmitAnswerResponse {
  submission_id: number;
  status: SubmissionStatus;
  best_score: number;
  passing_grade: number | null;
  max_attempts: number | null;
  attempts_used: number;
  attempts_left: number | null;  // null = unlimited
  is_new_best: boolean;
  best_attempt_number: number;
  graded_at: string | null;
}

export interface MySubmissionResponse {
  submission_id: number;
  status: SubmissionStatus;
  best_score: number;
  latest_score?: number;
  passing_grade: number | null;
  max_attempts: number | null;
  attempts_used: number;
  attempts_left: number | null;  // null = unlimited
  best_attempt_number: number;
  latest_attempt_number: number;
  is_latest_best: boolean;
  attempted_at: string | null;
  last_attempted_at: string | null;  // pengganti submitted_at lama
  graded_at: string | null;
  answers: SubmissionAnswer[];
  is_passed?: boolean;
  score: number;        // backward compat = best_score
  total_points: number;
}

export interface QuizConfiguration {
  max_attempts: number | null;
  duration_minutes: number | null;
  start_time: string | null;
  end_time: string | null;
  passing_grade: number | null;
}

// ==================== KURSUS SUBMISSION (Student) ====================

export const submitQuizAnswer = async (
  course_id: number,
  type: string,
  item_id: number,
  answers: SubmitAnswer[],
  classroom_id?: number | null
): Promise<SubmitAnswerResponse> => {
  const resolvedClassroomId = classroom_id === undefined ? (await resolveClassroomId(course_id)).id : classroom_id;
  if (!Number.isSafeInteger(resolvedClassroomId) || resolvedClassroomId < 1) {
    throw new Error(chooseCourseClassroomMessage);
  }

  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/submit`;
  const response = await createPostRequest(url, { classroom_id: resolvedClassroomId, answers });
  return response.data || response;
};

// ==================== GRADING KURSUS (Assistant) ====================

// Field yang dinilai manual oleh asisten; field lain dinilai otomatis dan ditolak BE (400).
export const isManualGradingField = (field: { type?: string }) => field.type === "longtext" || field.type === "file";

// Satu request untuk semua field manual: BE menyimpan semuanya atau menolak semuanya (pesan di meta.error).
export async function gradeSubmissionWithStatus(
  submissionId: string,
  scores: { builder_field_id: number; score: number }[]
) {
  type Result = { total_score?: unknown; status?: SubmissionStatus };
  const res = (await createPutRequest(
    `/api/v3/assistant/assistant-submissions/${submissionId}/grade`,
    { scores }
  )) as (Result & { data?: Result }) | null;
  const returned = res?.data?.total_score ?? res?.total_score;
  return {
    total: typeof returned === "number" ? returned : null,
    status: res?.data?.status ?? res?.status,
  };
}

export async function gradeSubmission(
  submissionId: string,
  scores: { builder_field_id: number; score: number }[]
): Promise<number | null> {
  return (await gradeSubmissionWithStatus(submissionId, scores)).total;
}

// Mark Article/Material as Completed (Student Only)
export const markContentComplete = async (
  course_id: number,
  type: string,
  item_id: number
): Promise<any> => {
  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/complete`;
  return createPostRequest(url, {});
};

// Only legacy callers may omit the class. A failed lookup must not fall back to a cookie.
function classroomQuery(id?: number | null) {
  if (id === undefined) return "";
  if (id === null || !Number.isSafeInteger(id) || id < 1) throw new Error(chooseCourseClassroomMessage);
  return "?classroom_id=" + id;
}

// Get quiz submission (my-submission)
// Works for section, sub-section, and sub-sub-section types
export const getQuizSubmission = async (
  course_id: number,
  type: string,
  item_id: number,
  classroomId?: number | null,
): Promise<MySubmissionResponse> => {
  const query = classroomQuery(classroomId);
  const response = await createRequest(
    `/api/v3/courses/${course_id}/${type}/${item_id}/my-submission${query}`
  );
  return response.data || response;
};

// ==================== COURSE SECTIONS (3-LEVEL) ====================

export const getCourseSections = async (course_id: number): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/sections?include_progress=true`);

// ==================== QUIZ LOCK (Timer) ====================

// Memulai sesi quiz bertimer — hanya untuk Final Quiz (section-level) dengan duration_minutes > 0
// Return 201 → sesi aktif | 422 → tidak ada durasi | 409 → sudah ada sesi aktif
export const startQuizSession = async (
  course_id: number,
  type: string,
  item_id: number,
  classroomId?: number | null,
): Promise<StartQuizSessionResponse> => {
  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/start${classroomQuery(classroomId)}`;
  const response = await createPostRequest(url, {});
  return response;
};

// Autosave jawaban secara berkala — dipanggil dari QuizForm setiap 30 detik
// Return 200 → tersimpan | 403 → waktu habis
export const autosaveQuizAnswers = async (
  course_id: number,
  type: string,
  item_id: number,
  answers: { field_id: number; value: string; selected_options?: number[] }[],
  classroom_id?: number | null
): Promise<{ message: string }> => {
  const resolvedClassroomId = classroom_id === undefined ? (await resolveClassroomId(course_id)).id : classroom_id;
  if (!Number.isSafeInteger(resolvedClassroomId) || resolvedClassroomId < 1) {
    throw new Error(chooseCourseClassroomMessage);
  }

  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/autosave`;
  const data = { classroom_id: resolvedClassroomId, answers };
  const response = await createPostRequest(url, data);
  return response as unknown as { message: string };
};

// ==================== CONTENT DETAIL ====================

export const getContentDetail = async (
  course_id: number,
  type: string,
  item_id: number,
  classroomId?: number,
): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/${type}/${item_id}${classroomQuery(classroomId)}`);

export const getSubSectionDetail = (courseId: number, id: number, classroomId?: number) =>
  getContentDetail(courseId, "sub-section", id, classroomId);

export const getSubSubSectionDetail = (courseId: number, id: number, classroomId?: number) =>
  getContentDetail(courseId, "sub-sub-section", id, classroomId);

// ==================== URL HELPERS ====================

export const getSubSectionUrl = (courseId: number, subSectionId: number): string =>
  `/kursus/${courseId}/sub-section/${subSectionId}`;

export const getSubSubSectionUrl = (
  courseId: number,
  subSubSectionId: number
): string => `/kursus/${courseId}/sub-sub-section/${subSubSectionId}`;

export const getQuizUrl = (courseId: number, quizId: number): string =>
  `/kursus/${courseId}/quiz/${quizId}`;

export const getAssignmentUrl = (
  courseId: number,
  assignmentId: number
): string => `/kursus/${courseId}/assignment/${assignmentId}`;

// Get Course Sections (Client Side)
export const getCourseSectionsClient = async (course_id: number): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/sections?include_progress=true`);
