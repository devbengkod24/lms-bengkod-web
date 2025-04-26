import axios, { AxiosResponse } from "axios";
import { createRequest } from "../request";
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
          "Content-Type": "application/json",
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
  createRequest(`/api/v2/course/${course_id}/exam-informations`);
