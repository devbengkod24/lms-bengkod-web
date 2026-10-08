import { createRequest, createPostRequest, createPutRequest } from "./request";
import Cookies from "js-cookie";
import { resolveClassroomId } from "@/app/lib/classroom";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

// ==================== TYPES ====================

export type SubmissionStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'PENDING_GRADING' | 'GRADED';

// Response dari POST /start (quiz bertimer)
export interface StartQuizSessionResponse {
  data: {
    started_at: string;
    expires_at: string;
    remaining_seconds: number;
    restored_answers: { field_id: number; value: string }[];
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
  answers: { builder_field_id: number; value_text: string }[],
  classroom_id?: number
): Promise<SubmitAnswerResponse> => {
  const resolvedClassroomId =
    (classroom_id !== undefined && classroom_id > 0)
      ? classroom_id
      : Number(Cookies.get("current_classroom_id") ?? 0) || (await resolveClassroomId(course_id)).id;

  if (!resolvedClassroomId || Number.isNaN(resolvedClassroomId)) {
    throw new Error(
      "[submitQuizAnswer] classroom_id tidak bisa di-resolve. " +
        "Pastikan Anda membuka course dari halaman Kelas atau Learning Path yang sudah di-enroll.",
    );
  }

  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/submit`;
  try {
    const response = await createPostRequest(url, { classroom_id: resolvedClassroomId, answers });
    return response.data || response;
  } catch (error) {
    // Cookie kelas bisa basi (kelas lain/akun lain): resolve ulang, kirim ulang sekali kalau kelasnya berbeda.
    if ((error as { status?: number } | null)?.status !== 403) throw error;
    const { id } = await resolveClassroomId(course_id, null, true);
    if (!id || id === resolvedClassroomId) throw error;
    const response = await createPostRequest(url, { classroom_id: id, answers });
    return response.data || response;
  }
};

// ==================== GRADING KURSUS (Assistant) ====================

// BE hanya menerima satu soal per request; soal yang gagal dilaporkan, soal lain tetap dikirim.
export async function gradeSubmission(
  submissionId: string,
  scores: Record<number, number>
): Promise<{ totalScore: number | null; failed: { builderFieldId: number; message: string }[] }> {
  let totalScore: number | null = null;
  const failed: { builderFieldId: number; message: string }[] = [];

  for (const [builderFieldId, score] of Object.entries(scores)) {
    try {
      const res = (await createPutRequest(
        `/api/v3/assistant/assistant-submissions/${submissionId}/grade`,
        { builder_field_id: Number(builderFieldId), score }
      )) as { data?: { total_score?: unknown }; total_score?: unknown } | null;
      const returned = res?.data?.total_score ?? res?.total_score;
      if (typeof returned === "number") {
        totalScore = returned;
      }
    } catch (error) {
      failed.push({ builderFieldId: Number(builderFieldId), message: getApiErrorMessage(error, "Gagal menyimpan nilai") });
    }
  }

  return { totalScore, failed };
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

// Get quiz submission (my-submission)
// Works for section, sub-section, and sub-sub-section types
export const getQuizSubmission = async (
  course_id: number,
  type: string,
  item_id: number
): Promise<MySubmissionResponse> => {
  const response = await createRequest(
    `/api/v3/courses/${course_id}/${type}/${item_id}/my-submission`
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
  item_id: number
): Promise<StartQuizSessionResponse> => {
  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/start`;
  const response = await createPostRequest(url, {});
  return response;
};

// Autosave jawaban secara berkala — dipanggil dari QuizForm setiap 30 detik
// Return 200 → tersimpan | 403 → waktu habis
export const autosaveQuizAnswers = async (
  course_id: number,
  type: string,
  item_id: number,
  answers: { field_id: number; value: string }[],
  classroom_id?: number
): Promise<{ message: string }> => {
  const resolvedClassroomId =
    (classroom_id !== undefined && classroom_id > 0)
      ? classroom_id
      : Number(Cookies.get("current_classroom_id") ?? 0);

  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/autosave`;
  const data = { classroom_id: resolvedClassroomId, answers };
  const response = await createPostRequest(url, data);
  return response as unknown as { message: string };
};

// ==================== CONTENT DETAIL ====================

export const getContentDetail = async (
  course_id: number,
  type: string,
  item_id: number
): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/${type}/${item_id}`);

export const getSubSectionDetail = async (
  course_id: number,
  sub_section_id: number
): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/sub-section/${sub_section_id}`);

export const getSubSubSectionDetail = async (
  course_id: number,
  sub_sub_section_id: number
): Promise<any> =>
  createRequest(
    `/api/v3/courses/${course_id}/sub-sub-section/${sub_sub_section_id}`
  );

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
