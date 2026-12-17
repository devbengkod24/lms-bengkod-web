import { AxiosResponse } from "axios";
import { createPostRequest, createPutRequest, createRequest, type ReadRequestOptions } from "../request";

// Get Student Dashboard (v3 aggregated)
export const getStudentDashboardV3 = async (
  params?: { limit?: number; offset?: number },
  options?: ReadRequestOptions,
): Promise<AxiosResponse> => {
  const search = new URLSearchParams();
  if (params?.limit != null) search.set("limit", String(params.limit));
  if (params?.offset != null) search.set("offset", String(params.offset));
  const qs = search.toString();
  return createRequest(`/api/v3/student/dashboards${qs ? `?${qs}` : ""}`, options);
};

// Get Statistics
export const getStudentStatistics = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/dashboard/statistics`);

// Get Classrooms
export const getStudentClassrooms = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/dashboard/classrooms`);

// Get Classroom Detail
export const getStudentClassroomDetail = async (
  classroom_id: string
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/classrooms/${classroom_id}/detail`);

// Get Assignments
export const getStudentAssignments = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/dashboard/assignments`);

// Get Detail Assignment
export const getStudentAssignmentDetail = async (
  classroom_id: string,
  assignment_id: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/student/classrooms/${classroom_id}/assignments/${assignment_id}/detail`
  );

// Get Detail Assignment V2
export const getStudentAssignmentDetail2 = async (
  classroom_id: number,
  assignment_id: number
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/classroom/${classroom_id}/assignments/${assignment_id}/detail`
  );

// Post Confirm Assignment

// Post Upload Task
export const postUploadTask = async (
  classroom_id: string,
  assignment_id: string,
  answer_file: File,
  comment: string
): Promise<AxiosResponse> => {
  const formData = new FormData();
  formData.append("answer_file", answer_file);
  formData.append("comment", comment);

  return await createPostRequest(
    `/api/v2/classroom/${classroom_id}/assignments/${assignment_id}/task`,
    formData
  );
};

// Post Submit Task
export const postSubmitTask = async (
  classroom_id: number,
  assignment_id: number
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v2/classroom/${classroom_id}/assignments/${assignment_id}/task/submit`
  );

// Get Presences This Week
export const getPresencesThisWeek = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/dashboard/presences`);

// Get All Presences
export const getPresences = async (
  classroom_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/classrooms/${classroom_id}/presences`);

// student stats
export const getStudentStatistics2 = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v2/dashboards/statistics`);

export const getLastStudys = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v2/dashboards/last-study-courses`);

// Get Classrooms
export const getStudentClassroomsV2 = async (options?: ReadRequestOptions): Promise<AxiosResponse> =>
  createRequest(`/api/v2/categories/enrolled`, options);

// Decrypt Token
export const getDecryptedToken = async (
  token: string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/decrypt-token`, { token });

export const getStudentInformations = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v2/dashboards/informations`);

export const getStudentEvents = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/public/events`);
