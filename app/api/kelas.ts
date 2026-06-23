import axios, { AxiosResponse } from "axios";
import { EditFormClassroom, KelasV3, KelasV3Response } from "@/app/interface/Kelas";
import { ClassFormData } from "@/app/interface/Kelas";
import Cookies from "js-cookie";
import {
  createPatchRequest,
  createPostRequest,
  createPutRequest,
  createRequest,
  deleteRequest,
} from "./request";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

  // Get List Kelas
  export const getAllClassroom = async (
    search: string,
    page: number,
    limit: number,
    user: string,
    status: string,
    sort: string,
    period: string
  ): Promise<AxiosResponse> => {

    let url = `/api/v1/${user}/classrooms?search=${search}&page=${page}&limit=${limit}`;

    if (status && status !== "all") {
      url += `&status=${status}`;
    }

    if (period && period !== "all") {
    url += `&period_id=${period}`;
     }

    if (sort) {
      url += `&sort=${sort}`;
    }

    return createRequest(url);
  };

// V3: Get List Classroom (GET /v3/admin/classrooms)
export const getAllClassroomV3 = async (
  search: string,
  page: number,
  limit: number,
  user: string,
  status: string,
  sort: string,
  kategori: string
): Promise<KelasV3Response> => {
  let url = `/api/v3/${user}/classrooms?search=${search}&page=${page}&limit=${limit}`;

  if (status && status !== "all") {
    url += `&status=${status}`;
  }
  if (kategori === "free") {
    url += `&is_free=true`;
  } else if (kategori === "premium") {
    url += `&is_free=false`;
  }
  if (sort) {
    url += `&sort=${sort}`;
  }

  return createRequest(url) as unknown as Promise<KelasV3Response>;
};

// V3: Create Classroom Free / Premium (POST /v3/admin/classrooms/store)
export const createClassroomV3 = async (
  data: ClassFormData
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v3/admin/classrooms/store`, data);

// V3: Update Classroom Free / Premium (PUT /v3/admin/classrooms/:id/update)
export const putClassroomV3 = async (
  classroomId: number | string,
  data: ClassFormData
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v3/admin/classrooms/${classroomId}/update`, data);

// V3: Delete Classroom (DELETE /v3/admin/classrooms/:id)
export const deleteClassroomV3 = async (
  classroomId: number | string
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v3/admin/classrooms/${classroomId}`);

// V3: Selesaikan kelas lebih awal (POST /v3/admin/classrooms/:id/finish)
export const finishClassroomV3 = async (
  classroomId: number | string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v3/admin/classrooms/${classroomId}/finish`, {});

// V3: Buka kembali kelas yang di-finish (POST /v3/admin/classrooms/:id/reopen)
// Body: { end_class: "YYYY-MM-DD" }
export const reopenClassroomV3 = async (
  classroomId: number | string,
  endClass: string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v3/admin/classrooms/${classroomId}/reopen`, {
    end_class: endClass,
  });

// Get Active Classes for Asisten (for sidebar menu)
export const getAsistenActiveClasses = async (): Promise<AxiosResponse> => {
  return createRequest(`/api/v1/assistant/classrooms?status=active&limit=100`);
};
// Create Kelas
export const createClassroom = async (
  data: ClassFormData
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v1/admin/classrooms/store`, data);

// Update Classoom
export const updateClassroom = async (
  data: EditFormClassroom,
  idClassroom: number
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v1/admin/classrooms/${idClassroom}/update`, data);

// Select Lecture
export const getSelectLecture = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/dropdown/lectures`);

// Select Assistant
export const getSelectAssistant = async (
  idClassroom: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/classrooms/${idClassroom}/assistants`);

// Select Path
export const getSelectPaths = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/dropdown/paths`);

// Select Periods
export const getSelectPeriods = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/dropdown/periods`);

// Post Assistant
export const postAssistant = async (
  classroomId: number,
  assistantId: string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v1/admin/classrooms/${classroomId}/assistants`, {
    assistant_id: assistantId.toString(),
  });

// Konfirmasi nilai
export const postFinalScore = async (
  classroomId: number,
  studentId: number,
  user: string,
  access_token: string
): Promise<AxiosResponse> =>
  createPutRequest(
    `/api/v1/${user}/classrooms/${classroomId}/students/${studentId}/save-score`,
    {},
    access_token
  );

// Cancel Konfirmasi nilai
export const deleteFinalScore = async (
  classroomId: number,
  studentId: number,
  user: string
): Promise<AxiosResponse> =>
  deleteRequest(
    `/api/v1/${user}/classrooms/${classroomId}/students/${studentId}/clear-score`
  );

// Delete Assistant
export const deleteAssistant = async (
  classroomId: number,
  assistantId: string
): Promise<AxiosResponse> =>
  deleteRequest(
    `/api/v1/admin/classrooms/${classroomId}/assistants/${assistantId}`
  );

// destroy classroom (Only Superadmin)
export const deleteClassroom = async (
  idClass: number
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v1/superadmin/classrooms/${idClass}/destroy`);

export const getClassroomCategory = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v2/classroom-category`);

export const exportGradesAndAttendance = async (idClassroom: number) => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.get(
      `${API_URL}/api/v2/classroom/${idClassroom}/export`,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${access_token}`,
        },
        responseType: "blob",
      }
    );
    return response;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      console.error("Error response data:", error.response.data);
      throw new Error(
        error.response.data.message || "Failed to export grades and attendance"
      );
    } else {
      console.error("Error exporting grades and attendance:", error);
      throw new Error("An unexpected error occurred");
    }
  }
};

export const updateStudentClassroom = async (
  idClassroom: number,
  studentId: number,
  selectedClassroomId: number
): Promise<AxiosResponse> =>
  createPatchRequest(
    `/api/v2/classrooms/${idClassroom}/students/${studentId}/move`,
    { classroom_id: selectedClassroomId }
  );

export const deleteStudentClassroom = async (
  idClassroom: number,
  studentId: number
): Promise<AxiosResponse> =>
  deleteRequest(
    `/api/v2/classrooms/${idClassroom}/students/${studentId}/delete-student`
  );

export const addStudentClassroom = async (
  idClassroom: number,
  studentId: number
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/classrooms/${idClassroom}/student`, {
    student_id: studentId,
  });
