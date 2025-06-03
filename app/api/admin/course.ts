import axios, { AxiosResponse } from "axios";
import {
  createPostRequest,
  createPutRequest,
  createRequest,
  deleteRequest,
} from "../request";
import { ExamQuestion, ExamQuestionExcel } from "@/app/interface/Exam";
import Cookies from "js-cookie";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// List Courses
export const getAdminListCourses = async (
  search?: string,
  page?: number,
  limit?: number
): Promise<AxiosResponse> => {
  const params = [
    `search=${search ?? ""}`,
    `page=${page ?? ""}`,
    `limit=${limit ?? ""}`,
  ].join("&");
  return createRequest(`/api/v2/courses?${params}`);
};

// Course List Articles
export const getAdminListArticles = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/courses/${course_id}/articles`);

// Course Detail Articles
export const getAdminDetailArticles = async (
  course_id: number,
  article_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/courses/${course_id}/articles/${article_id}`);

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
    image: image,
    background_image: background_image,
    title: title,
    author: author,
    url_trailer: url_trailer,
    description: description,
    brief_description: brief_description,
    tools: tools,
    teaching_method: teaching_method,
    level: level,
    category: category,
    lecture_id: lecture_id,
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
    image: image,
    background_image: background_image,
    title: title,
    author: author,
    url_trailer: url_trailer,
    description: description,
    brief_description: brief_description,
    tools: tools,
    teaching_method: teaching_method,
    level: level,
    category: category,
    lecture_id: lecture_id,
  });

// Delete Course
export const deleteAdminCourse = async (
  course_id: number
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v1/admin/courses/${course_id}`);

// Detail Courses
export const getAdminCourse = async (
  course_id: string
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/courses/${course_id}`);

// List Section Courses
export const getAdminSectionCourse = async (
  course_id: string
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/courses/${course_id}/sections`);

// Create Section Course
export const postAdminSectionCourses = async (
  course_id: string,
  name: string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v1/admin/courses/${course_id}/sections`, {
    name: name,
  });

// Update Section Course
export const putAdminSectionCourses = async (
  course_id: string,
  section_id: string,
  name: string
): Promise<AxiosResponse> =>
  createPutRequest(
    `/api/v1/admin/courses/${course_id}/sections/${section_id}`,
    {
      name: name,
    }
  );

// Delete Section Course
export const deleteAdminSectionCourses = async (
  course_id: string,
  section_id: string
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v1/admin/courses/${course_id}/sections/${section_id}`);

// Update Sort Section Course
interface SortSection {
  id: number;
  sort_order: number;
}
export const putAdminSortSectionCourses = async (
  course_id: string,
  sections: SortSection[]
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v1/admin/courses/${course_id}/sections`, {
    sections,
  });

// List Article Courses
export const getAdminArticleCourse = async (
  course_id: string,
  section_id: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/admin/courses/${course_id}/sections/${section_id}/articles`
  );

// Detail Article Courses
export const getAdminDetailArticleCourse = async (
  course_id: string,
  section_id: string,
  article_id: string
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/admin/courses/${course_id}/sections/${section_id}/articles/${article_id}`
  );

// Create Article Course
export const postAdminArticleCourses = async (
  course_id: string,
  section_id: string,
  title: string,
  content: string
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/admin/courses/${course_id}/sections/${section_id}/articles`,
    {
      title: title,
      content: content,
    }
  );

// Update Article Course
export const putAdminArticleCourses = async (
  course_id: string,
  section_id: string,
  article_id: string,
  title: string,
  content: string
): Promise<AxiosResponse> =>
  createPutRequest(
    `/api/v1/admin/courses/${course_id}/sections/${section_id}/articles/${article_id}`,
    {
      title: title,
      content: content,
    }
  );

// Delete Article Course
export const deleteAdminArticleCourses = async (
  course_id: string,
  section_id: string,
  article_id: string
): Promise<AxiosResponse> =>
  deleteRequest(
    `/api/v1/admin/courses/${course_id}/sections/${section_id}/articles/${article_id}`
  );

// Update Sort Article
interface SortSection {
  id: number;
  sort_order: number;
}

export const putAdminSortArticleCourses = async (
  course_id: string,
  section_id: string,
  articles: SortSection[]
): Promise<AxiosResponse> =>
  createPutRequest(
    `/api/v1/admin/courses/${course_id}/sections/${section_id}/articles`,
    { articles }
  );

export const getAdminFinalExamCourses = async (
  course_id?: number,
  search?: string,
  page?: number,
  limit: number = 100
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/courses/${course_id}/final-exams?search=${search ?? ""}&page=${
      page ?? ""
    }&limit=${limit}`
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
      // Error dari server (status 4xx atau 5xx)
      throw {
        message: `API Request for /api/v2/courses/${course_id}/final-exams/import failed with status ${error.response.status}`,
        status: error.response.status,
        data: error.response.data.meta,
      };
    } else if (error.request) {
      // Tidak ada respons dari server
      throw {
        message: `No response received for API Request to /api/v2/courses/${course_id}/final-exams/import`,
        request: error.request,
      };
    } else {
      // Error saat mengatur request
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
