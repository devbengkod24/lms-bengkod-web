import axios, { AxiosResponse } from "axios";
import Cookies from "js-cookie";

import { createPostRequest, createRequest, deleteRequest } from "./request";

// ==========================================
// DOWNLOAD FILE
// ==========================================
export const getDownloadAllFile = async (
  classroomId: string,
  assignmentId: string,
  user: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/${user}/classrooms/${classroomId}/assignments/${assignmentId}/tasks/download-zip`
  );

// ==========================================
// ADMIN - Assignments
// ==========================================

export const getSubmissionAdmin = async (
  idClassroom: number,
  idAssignment: number,
  search: string,
  page: number,
  limit: number
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/classrooms/${idClassroom}/assignments/${idAssignment}/tasks?search=${search}&per_page=${limit}&page=${page}`
  );

export const postGradeAdmin = async (
  idClassroom: string,
  idAssignment: string,
  idTask: number,
  inpuScore: number
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/admin/classrooms/${idClassroom}/assignments/${idAssignment}/tasks/${idTask}/grade`,
    { score: inpuScore }
  );

// ==========================================
// ADMIN - Assignments V3
// ==========================================
export const getAssigmentAdmin = async (
  classroomId: string,
  search: string = "",
  page: number = 1,
  limit: number = 10
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/admin/classrooms/${classroomId}/assignments?search=${search}&page=${page}&per_page=${limit}`
  );

export const getAssignmentDetailAdmin = async (
  classroomId: string,
  assignmentId: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/admin/classrooms/${classroomId}/assignments/${assignmentId}`
  );

export const createAssignmentAdmin = async (
  classroomId: string,
  data: FormData | Record<string, any>
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v3/admin/classrooms/${classroomId}/assignments`,
    data
  );

export const updateAssignmentAdmin = async (
  classroomId: string,
  assignmentId: string,
  data: FormData | Record<string, any>
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v3/admin/classrooms/${classroomId}/assignments/${assignmentId}?_method=PUT`,
    data
  );

export const deleteAssignmentAdmin = async (
  classroomId: string,
  assignmentId: string
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v3/admin/classrooms/${classroomId}/assignments/${assignmentId}`);


// ==========================================
// ASSISTANT - Assignments V3
// ==========================================
export const getAssigmentAssistant = async (
  classroomId: string,
  search: string = "",
  page: number = 1,
  limit: number = 10
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/assistant/classrooms/${classroomId}/assignments?search=${search}&page=${page}&per_page=${limit}`
  );

export const createAssignmentAssistant = async (
  classroomId: string,
  data: FormData | Record<string, any>
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v3/assistant/classrooms/${classroomId}/assignments`,
    data
  );

export const getAssignmentDetailAssistant = async (
  classroomId: string,
  assignmentId: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/assistant/classrooms/${classroomId}/assignments/${assignmentId}`
  );

export const updateAssignmentAssistant = async (
  classroomId: string,
  assignmentId: string,
  data: FormData | Record<string, any>
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v3/assistant/classrooms/${classroomId}/assignments/${assignmentId}?_method=PUT`,
    data
  );

export const deleteAssignmentAssistant = async (
  classroomId: string,
  assignmentId: string
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v3/assistant/classrooms/${classroomId}/assignments/${assignmentId}`);

export const getSubmissionTasksAssistant = async (
  classroomId: string,
  assignmentId: string,
  search: string = "",
  page: number = 1,
  limit: number = 10
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/assistant/classrooms/${classroomId}/assignments/${assignmentId}/tasks?search=${search}&page=${page}&per_page=${limit}`
  );

export const gradeSubmissionByFieldsAssistant = async (
  classroomId: string,
  assignmentId: string,
  submissionId: string,
  scores: { builder_field_id: number; score: number }[]
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v3/assistant/classrooms/${classroomId}/assignments/${assignmentId}/submissions/${submissionId}/grade`,
    { scores }
  );

// ==========================================
// ASSISTANT - Submissions & Grading V3
// ==========================================
export const getSubmissionsAssistant = async (
  classroomId: string,
  assignmentId: string,
  search: string = "",
  page: number = 1,
  limit: number = 10
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/assistant/classrooms/${classroomId}/assignments/${assignmentId}/submissions?search=${search}&page=${page}&per_page=${limit}`
  );

export const gradeSubmissionAssistant = async (
  classroomId: string,
  assignmentId: string,
  submissionId: string,
  scores: Record<number, number>
): Promise<number | null> => {
  let latestTotalScore: number | null = null;

  for (const [builderFieldId, score] of Object.entries(scores)) {
    const res: any = await createPostRequest(
      `/api/v3/assistant/classrooms/${classroomId}/assignments/${assignmentId}/submissions/${submissionId}/grade`,
      { builder_field_id: Number(builderFieldId), score }
    );
    const returned = res?.data?.data?.total_score ?? res?.data?.total_score;
    if (returned != null) {
      latestTotalScore = Number(returned);
    }
  }

  return latestTotalScore;
};

// ==========================================
// LECTURE - Assignments
// ==========================================
export const getAssigment = async (
  search: string,
  page: number,
  limit: number,
  id: string,
  user: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/admin/classrooms/${id}/assignments?search=${search}&page=${page}&limit=${limit}`
  );

export const getAssigment2 = async (
  search: string,
  page: number,
  limit: number,
  id: string,
  user: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/classrooms/${id}/assignments?per_page=${limit}&page=${page}&search=${search}`
  );

export const getSubmissionLecture = async (
  idClassroom: number,
  idAssignment: number,
  search: string,
  page: number,
  limit: number
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/classrooms/${idClassroom}/assignments/${idAssignment}/tasks?search=${search}&per_page=${limit}&page=${page}`
  );

export const postGradeLecture = async (
  idClassroom: string,
  idAssignment: string,
  idTask: number,
  inpuScore: number
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/lecture/classrooms/${idClassroom}/assignments/${idAssignment}/tasks/${idTask}/grade`,
    { score: inpuScore }
  );

export const postForceSubmitLecture = async (
  idClassroom: string,
  idAssignment: string,
  idStudent: string
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/lecture/classrooms/${idClassroom}/assignments/${idAssignment}/tasks/force-submit/${idStudent}`
  );

// ==========================================
// ASSISTANT - Submissions & Grading
// ==========================================
export const getSubmissionAssistant = async (
  idClassroom: number,
  idAssignment: number,
  search: string,
  page: number,
  limit: number
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/classrooms/${idClassroom}/assignments/${idAssignment}/tasks?search=${search}&per_page=${limit}&page=${page}`
  );

export const postGradeAssistant = async (
  idClassroom: string,
  idAssignment: string,
  idTask: number,
  inpuScore: number
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/assistant/classrooms/${idClassroom}/assignments/${idAssignment}/tasks/${idTask}/grade`,
    { score: inpuScore }
  );

// ==========================================
// QUIZ - Grouped by Course (Assistant only)
// ==========================================
export const getQuizListByCourse = async (classroomId: string, type?: string) =>
  createRequest(
    `/api/v3/assistant/assistant-submissions?classroom_id=${classroomId}${type ? `&type=${type}` : ""}`
  );

export const getQuizStudentList = async (
  itemId: string,
  itemType: string,
  classroomId?: string
) =>
  createRequest(
    `/api/v3/assistant/assistant-submissions/${itemId}/${itemType}/students${
      classroomId ? `?classroom_id=${classroomId}` : ""
    }`
  );

export const getQuizSubmissionDetail = async (courseId: string, type: string, itemId: string) =>
  createRequest(
    `/api/v3/courses/${courseId}/${type}/${itemId}/submissions`
  );

// ==========================================
// GENERAL / CROSS-ROLE
// ==========================================
export const createAssigment = async (
  data: FormData,
  id: string,
  user: string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/classrooms/${id}/assignments`, data);

export const getDetailAssignment = async (
  classroomId: string,
  assignmentId: string,
  user: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/classrooms/${classroomId}/assignments/${assignmentId}/detail`
  );

export const updateAssignment = async (
  data: FormData,
  classroomId: string,
  assignmentId: string,
  user: string
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v2/classrooms/${classroomId}/assignments/${assignmentId}?_method=PUT`,
    data
  );

export const deleteAssignment = async (
  idClassroom: string,
  idAssigment: string,
  user: string
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v2/classrooms/${idClassroom}/assignments/${idAssigment}`);

export const postForceSubmit = async (
  idClassroom: string,
  idAssignment: string,
  idStudent: string,
  user: string
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/${user}/classrooms/${idClassroom}/assignments/${idAssignment}/tasks/force-submit/${idStudent}`
  );

export const postChangeStatusTask = async (
  idClassroom: string,
  idAssignment: string,
  idTask: number,
  user: string,
  status: number
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/${user}/classrooms/${idClassroom}/assignments/${idAssignment}/tasks/${idTask}/change-status`,
    { task_status: status }
  );


// ==========================================
// STUDENT - Assignments V3
// ==========================================

export const getAssignmentsStudent = async (
  classroomId: string,
  search: string = "",
  page: number = 1,
  limit: number = 10
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/student/classrooms/${classroomId}/assignments?search=${search}&page=${page}&per_page=${limit}`
  );

export const getAssignmentDetailStudent = async (
  classroomId: string,
  assignmentId: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/student/classrooms/${classroomId}/assignments/${assignmentId}`
  );

export const submitAssignmentStudent = async (
  classroomId: string,
  assignmentId: string,
  data: FormData | Record<string, any>
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v3/student/classrooms/${classroomId}/assignments/${assignmentId}/submit`,
    data
  );

export const getMySubmissionStudent = async (
  classroomId: string,
  assignmentId: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/student/classrooms/${classroomId}/assignments/${assignmentId}/my-submission`
  );