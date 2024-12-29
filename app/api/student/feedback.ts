import { AxiosResponse } from "axios";
import { createPostRequest, createRequest } from "../request";

// Get Feedback
export const getFeedback = async (id_course: number): Promise<AxiosResponse> =>
  createRequest(`/api/v1/student/course/${id_course}/feedbacks`);

// Post Feedback
export const postFeedback = async (
  id_course: number,
  rating: number,
  comment: string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v1/student/course/${id_course}/feedbacks`, {
    rating: rating,
    comment: comment,
  });
