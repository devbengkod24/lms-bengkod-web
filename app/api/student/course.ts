import axios, { AxiosResponse } from "axios";
import { createPostRequest, createRequest } from "../request";
import { Discussion } from "@/app/interface/Kelas";
import Cookies from "js-cookie";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// Course List Articles
export const getListArticles = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/course/${course_id}/articles`);

// Course Detail Articles
export const getDetailArticles = async (
  course_id: number,
  article_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/course/${course_id}/articles/${article_id}`);

// V2
export const getListArticles2 = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/courses/${course_id}/articles`);

export const getDiscussions = async (
  course_id: number,
  article_id?: number
): Promise<AxiosResponse> => {
  const query = article_id ? `?article_id=${article_id}` : "";
  return createRequest(`/api/v2/course/${course_id}/discussions${query}`);
};

export const submitDiscussions = async (
  course_id: number,
  article_id?: number
): Promise<AxiosResponse> => {
  const query = article_id ? `?article_id=${article_id}` : "";
  return createRequest(`/api/v2/course/${course_id}/discussions${query}`);
};

export const createDiscussion = async (course_id: number, data: Discussion) => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.post(
      `${API_URL}/api/v2/course/${course_id}/discussions`,
      data,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${access_token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      console.error("Error response data:", error.response.data);
      throw new Error(
        error.response.data.message || "Failed to create classroom"
      );
    } else {
      console.error("Error creating classroom:", error);
      throw new Error("An unexpected error occurred");
    }
  }
};

export const postLikeDiscussion = async (
  discussion_id: number
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/discussions/${discussion_id}/like`);

export const getDiscussionReply = async (
  course_id: number,
  discussion_id: number
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/course/${course_id}/discussions/${discussion_id}/reply`
  );

export const createDiscussionReply = async (
  course_id: number,
  discussion_id: number,
  data: FormData
) => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.post(
      `${API_URL}/api/v2/course/${course_id}/discussions/${discussion_id}/reply`,
      data,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${access_token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      console.error("Error response data:", error.response.data);
      throw new Error(
        error.response.data.message || "Failed to create discussion reply"
      );
    } else {
      console.error("Error creating discussion reply:", error);
      throw new Error("An unexpected error occurred");
    }
  }
};

// Course Detail Articles
export const getDetailArticles2 = async (
  course_id: number,
  article_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/courses/${course_id}/articles/${article_id}`);

// Exam Info
export const getDetailExam = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/course/${course_id}/detail-exam-informations`);

// Exam History
export const getHistoriesExam = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/course/${course_id}/exam-histories`);

export const getClassroomDetail2 = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/classroom/${course_id}/detail`);

// V3 endpoint untuk student classroom detail.
// V3 primary, fallback ke V2 kalau V3 return 500 (sesuai pola getAllPathTaken).
export const getClassroomDetail3 = async (
  classroom_id: number
): Promise<AxiosResponse> => {
  try {
    return await createRequest(
      `/api/v3/student/classrooms/${classroom_id}/detail`
    );
  } catch (error: any) {
    if (error?.status === 500) {
      console.warn(
        "[getClassroomDetail3] V3 endpoint 500 — fallback ke V2. Cek BE V3 bug."
      );
      return await createRequest(`/api/v2/classroom/${classroom_id}/detail`);
    }
    throw error;
  }
};

// V3: Student — list kelas history (kelas yang sudah lewat end_class atau period non-aktif).
// Endpoint: GET /api/v3/student/classrooms/history
export const getStudentClassroomsHistoryV3 = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v3/student/classrooms/history`);

// V1: Student — list kelas aktif (untuk tab "Aktif" di halaman Kelas Saya).
// Per spec V3-Classroom-History: tab Aktif pakai V1 dashboard classrooms.
// Endpoint: GET /api/v1/dashboards/classrooms
export const getStudentActiveClassroomsV1 = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/dashboards/classrooms`);

export const getGradesByClassroom2 = async (
  classroom_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/classroom/${classroom_id}/grades`);

// V3 endpoint untuk student classroom grade (Phase 8+ — BREAKING shape).
// V3 primary, fallback ke V2 kalau V3 return 500.
export const getGradesByClassroom3 = async (
  classroom_id: number
): Promise<AxiosResponse> => {
  try {
    return await createRequest(
      `/api/v3/student/classrooms/${classroom_id}/grade`
    );
  } catch (error: any) {
    if (error?.status === 500) {
      console.warn(
        "[getGradesByClassroom3] V3 endpoint 500 — fallback ke V2. Cek BE V3 bug."
      );
      return await createRequest(`/api/v2/classroom/${classroom_id}/grades`);
    }
    throw error;
  }
};

export const getClassroomPresence2 = async (
  classroom_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/classroom/${classroom_id}/presences`);

export const getAllCertificate = async (
  search_course?: string
): Promise<AxiosResponse> => {
  const query = search_course ? `?search_course=${search_course}` : "";
  return createRequest(`/api/v2/certificates${query}`);
};

export const getAllCertificateV3 = async (
  search_path?: string,
  page: number = 1,
  per_page: number = 10
): Promise<AxiosResponse> => {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(per_page),
  });
  if (search_path) params.append("search_path", search_path);
  return createRequest(`/api/v3/student/certificates?${params.toString()}`);
};

export const getCertificateEligibilityV3 = async (
  pathId: number
): Promise<AxiosResponse> => {
  return createRequest(`/api/v3/student/paths/${pathId}/certificate/eligibility`);
};

export const getCertificateV3 = async (
  pathId: number
): Promise<AxiosResponse> => {
  return createRequest(`/api/v3/student/paths/${pathId}/certificate`);
};

export const getCertificate = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/course/${course_id}/certificate`);
