import axios, { AxiosResponse } from "axios";
import { createRequest } from "../request";
import Cookies from "js-cookie";
import { ExamAnswer } from "@/app/interface/Exam";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// get exam information
export const getExamInfo = async (course_id: number): Promise<AxiosResponse> =>
  createRequest(`/api/v2/course/${course_id}/detail-exam-informations`);

// get exam history
export const getExamHistory = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/course/${course_id}/exam-informations`);

// Start Exam
export const startExam = async (course_id: number) => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.post(
      `${API_URL}/api/v2/course/${course_id}/exams`,
      {},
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
      throw new Error(error.response.data.message || "Failed to finish exam");
    } else {
      console.error("Error finishing exam:", error);
      throw new Error("An unexpected error occurred");
    }
  }
};

//  Get exam
export const getRunningExam = async (
  course_id: number,
  current_page?: number
): Promise<AxiosResponse> => {
  const url = current_page
    ? `/api/v2/course/${course_id}/exams?page=${current_page}`
    : `/api/v2/course/${course_id}/exams`;

  return createRequest(url);
};

export const sendAnswer = async (course_id: number, data: ExamAnswer) => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.post(
      `${API_URL}/api/v2/course/${course_id}/exams/answer`,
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
      throw new Error(error.response.data.message || "Failed to save answer");
    } else {
      console.error("Error saving answer:", error);
      throw new Error("An unexpected error occurred");
    }
  }
};

export const finishExam = async (course_id: number) => {
  const access_token = Cookies.get("access_token");

  if (!access_token) {
    throw new Error("Access token not found");
  }

  try {
    const response = await axios.post(
      `${API_URL}/api/v2/course/${course_id}/finish-exams`,
      {},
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
      throw new Error(error.response.data.message || "Failed to finish exam");
    } else {
      console.error("Error finishing exam:", error);
      throw new Error("An unexpected error occurred");
    }
  }
};
