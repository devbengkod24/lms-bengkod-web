import axios, { AxiosResponse } from "axios";

import { createPostRequest, createRequest, deleteRequest } from "./request";

export const getDownloadAllFile = async (
  classroomId: string,
  assignmentId: string,
  user: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/${user}/classrooms/${classroomId}/assignments/${assignmentId}/tasks/download-zip`
  );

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
    {
      score: inpuScore,
    }
  );

// lecture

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
    {
      score: inpuScore,
    }
  );

export const postForceSubmitLecture = async (
  idClassroom: string,
  idAssignment: string,
  idStudent: string
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/lecture/classrooms/${idClassroom}/assignments/${idAssignment}/tasks/force-submit/${idStudent}`
  );

// assistant

export const getAssigmentAssistant = async (
  search: string,
  page: number,
  limit: number,
  id: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/admin/classrooms/${id}/assignments?search=${search}&page=${page}&limit=${limit}`
  );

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
    {
      score: inpuScore,
    }
  );

// try general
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

// quiz list grouped by course
export const getQuizListByCourse = async (classroomId: string, type?: string) =>
  createRequest(
    `/api/v3/assistant/assistant-submissions?classroom_id=${classroomId}${type ? `&type=${type}` : ""}`
  );

// quiz student list by assignment
export const getQuizStudentList = async (itemId: string, itemType: string) =>
  createRequest(
    `/api/v3/assistant/assistant-submissions/${itemId}/${itemType}/students`
  );

// quiz submission detail for grading
export const getQuizSubmissionDetail = async (courseId: string, type: string, itemId: string) =>
  createRequest(
    `/api/v3/courses/${courseId}/${type}/${itemId}/submissions`
  );
