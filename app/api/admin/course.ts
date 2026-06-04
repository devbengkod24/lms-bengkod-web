import axios, { AxiosResponse } from "axios";
import {
  createPatchRequest,
  createPostRequest,
  createPutRequest,
  createRequest,
  deleteRequest,
} from "../request";
import { ExamQuestion, ExamQuestionExcel } from "@/app/interface/Exam";
import { SectionResponse } from "@/app/interface/dashboard/admin/Courses";
import Cookies from "js-cookie";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// List Courses
export const getAdminListCourses = async (
  search?: string,
  page?: number,
  limit?: number
): Promise<AxiosResponse> => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (page) params.append("page", String(page));
  if (limit) params.append("limit", String(limit));
  return createRequest(`/api/v2/courses?${params.toString()}`);
};

// Create Courses
export const postAdminCourses = async (
  image: string,
  background_image: string,
  title: string,
  author: string,
  url_trailer: string,
  description: string,
  brief_description: string,
  tools: string,
  teaching_method: string,
  level: string,
  category: string,
  lecture_id: number
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/courses`, {
    image,
    background_image,
    title,
    author,
    url_trailer,
    description,
    brief_description,
    tools,
    teaching_method,
    level,
    category,
    lecture_id,
  });

// Update Courses
export const putAdminCourses = async (
  course_id: string,
  image: string,
  background_image: string,
  title: string,
  author: string,
  url_trailer: string,
  description: string,
  brief_description: string,
  tools: string,
  teaching_method: string,
  level: string,
  category: string,
  lecture_id: number
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v2/courses/${course_id}`, {
    image,
    background_image,
    title,
    author,
    url_trailer,
    description,
    brief_description,
    tools,
    teaching_method,
    level,
    category,
    lecture_id,
  });

// Delete Course
export const deleteAdminCourse = async (
  course_id: number
): Promise<AxiosResponse> => deleteRequest(`/api/v2/courses/${course_id}`);

// Detail Courses
export const getAdminCourse = async (
  course_id: string
): Promise<AxiosResponse> => createRequest(`/api/v2/courses/${course_id}`);


// ==================== SECTIONS V3 ====================

// List Sections (nested: includes sub_sections & sub_sub_sections)
export const getAdminSectionCourse = async (
  course_id: string
): Promise<any> =>
  createRequest(`/api/v3/admin/sections?course_id=${course_id}`);

// List Sections using unified endpoint (includes is_published)
export const getAdminSectionCourseBaru = async (
  course_id: string
): Promise<any> =>
  createRequest(`/v3/courses/${course_id}/sections?include_progress=true`);

// Detail Section
export const getAdminDetailSection = async (
  section_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v3/admin/sections/${section_id}`);

// Create Section
export const postAdminSectionCourses = async (
  data: object
): Promise<any> =>
  createPostRequest(`/api/v3/admin/sections`, data);

// Update Section
export const putAdminSectionCourses = async (
  section_id: number,
  data: object
): Promise<any> =>
  createPutRequest(`/api/v3/admin/sections/${section_id}`, data);

// Publish/Unpublish Section
export const putAdminSectionPublish = async (
  section_id: number,
  is_published: boolean
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v3/admin/sections/${section_id}/publish`, {
    is_published,
  });

// Delete Section (cascade sub & sub-sub)
export const deleteAdminSectionCourses = async (
  section_id: number
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v3/admin/sections/${section_id}`);


// ==================== SUB SECTIONS V3 ====================

// Detail Sub Section
export const getAdminDetailSubSection = async (
  sub_section_id: number
): Promise<any> =>
  createRequest(`/api/v3/admin/sub-sections/${sub_section_id}`);

// List Sub Sections (nested: includes sub_sub_sections)
export const getAdminSubSectionList = async (
  section_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v3/admin/sub-sections?section_id=${section_id}`);

// Create Sub Section
export const postAdminSubSection = async (
  data: object
): Promise<any> =>
  createPostRequest(`/api/v3/admin/sub-sections`, data);

// Update Sub Section
export const putAdminSubSection = async (
  sub_section_id: number,
  data: object
): Promise<any> =>
  createPutRequest(`/api/v3/admin/sub-sections/${sub_section_id}`, data);

// Delete Sub Section (cascade sub_sub)
export const deleteAdminSubSection = async (
  sub_section_id: number
): Promise<any> =>
  deleteRequest(`/api/v3/admin/sub-sections/${sub_section_id}`);


// ==================== SUB SUB SECTIONS V3 ====================

// List Sub Sub Sections
export const getAdminSubSubSectionList = async (
  sub_section_id: number
): Promise<any> =>
  createRequest(`/api/v3/admin/sub-sub-sections?sub_section_id=${sub_section_id}`);

// Create Sub Sub Section
export const postAdminSubSubSection = async (
  data: object
): Promise<any> =>
  createPostRequest(`/api/v3/admin/sub-sub-sections`, data);

// Update Sub Sub Section
export const putAdminSubSubSection = async (
  sub_sub_section_id: number,
  data: object
): Promise<any> =>
  createPutRequest(`/api/v3/admin/sub-sub-sections/${sub_sub_section_id}`, data);

// Delete Sub Sub Section
export const deleteAdminSubSubSection = async (
  sub_sub_section_id: number
): Promise<any> =>
  deleteRequest(`/api/v3/admin/sub-sub-sections/${sub_sub_section_id}`);

// Detail Sub Sub Section
export const getAdminDetailSubSubSection = async (
  sub_sub_section_id: number
): Promise<any> =>
  createRequest(`/api/v3/admin/sub-sub-sections/${sub_sub_section_id}`);


// ==================== FINAL EXAM ====================

export const getAdminFinalExamCourses = async (
  course_id?: number,
  search?: string,
  page?: number,
  limit: number = 100
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/courses/${course_id}/final-exams?search=${search ?? ""}&page=${page ?? ""}&limit=${limit}`
  );

export const postAdminFinalExamCoursess = async (
  course_id: number,
  data: ExamQuestion
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/courses/${course_id}/final-exams`, data);

export const putAdminFinalExamCourses = async (
  course_id: number,
  id_question: number,
  data: ExamQuestion
): Promise<AxiosResponse> =>
  createPutRequest(
    `/api/v2/courses/${course_id}/final-exams/${id_question}`,
    data
  );

export const deleteAdminFinalExamCourses = async (
  course_id: number,
  id_question: number
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v2/courses/${course_id}/final-exams/${id_question}`);

export const postAdminFinalExamCoursesByExcel = async (
  course_id: number,
  data: ExamQuestionExcel
) => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.post(
      `${API_URL}/api/v2/courses/${course_id}/final-exams/import`,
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
    if (error.response) {
      throw {
        message: `API Request for /api/v2/courses/${course_id}/final-exams/import failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      throw {
        message: `No response received for API Request to /api/v2/courses/${course_id}/final-exams/import`,
        request: error.request,
      };
    } else {
      throw {
        message: `Error setting up API Request to /api/v2/courses/${course_id}/final-exams/import: ${error.message}`,
      };
    }
  }
};

export const exportAdminFinalExamTemplate = async () => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.get(
      `${API_URL}/api/v2/courses/final-exams/export-excel`,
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

// ==================== FIELD TYPE MAPPING ====================

export type FieldType = "shorttext" | "longtext" | "single" | "multiple" | "date" | "number" | "file" | "richtext" | "video" | "image";

// UI labels for each field type
export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  shorttext: "Short Text",
  longtext: "Long Text",
  single: "Single Choice",
  multiple: "Multiple Choice",
  date: "Date",
  number: "Number",
  file: "File Upload",
  richtext: "Rich Text",
  video: "Video Embed",
  image: "Image",
};

// Convert UI type to API type (for sending to API)
// UI type: single_choice, multiple_choice, long_text, short_text, rich_text, file_upload
// API type: single, multiple, longtext, shorttext, richtext, file
export const toApiFieldType = (uiType: string): FieldType => {
  const mapping: Record<string, FieldType> = {
    single_choice: "single",
    multiple_choice: "multiple",
    long_text: "longtext",
    short_text: "shorttext",
    rich_text: "richtext",
    file_upload: "file",
  };
  return mapping[uiType] || (uiType as FieldType);
};

// Convert API type to UI type (for display/editing)
export const fromApiFieldType = (apiType: string): string => {
  const mapping: Record<string, string> = {
    single: "single_choice",
    multiple: "multiple_choice",
    longtext: "long_text",
    shorttext: "short_text",
    richtext: "rich_text",
    file: "file_upload",
  };
  return mapping[apiType] || apiType;
};

// Check if type is choice type
export const isChoiceType = (type: string): boolean => {
  return type === "single" || type === "multiple" || type === "single_choice" || type === "multiple_choice";
};

// ==================== REORDER V3 ====================

// Reorder sections in course
export const patchReorderSections = async (
  courseId: number,
  order: { id: number; sort_order: number }[]
): Promise<AxiosResponse> => {
  return createPatchRequest(`/api/v3/courses/${courseId}/sections/reorder`, { order });
};

// Reorder sub-sections in section
export const patchReorderSubSections = async (
  sectionId: number,
  order: { id: number; sort_order: number }[]
): Promise<AxiosResponse> => {
  return createPatchRequest(`/api/v3/sections/${sectionId}/sub-sections/reorder`, { order });
};

// Reorder sub-sub-sections in sub-section
export const patchReorderSubSubSections = async (
  subSectionId: number,
  order: { id: number; sort_order: number }[]
): Promise<AxiosResponse> => {
  return createPatchRequest(`/api/v3/sub-sections/${subSectionId}/sub-sub-sections/reorder`, { order });
};