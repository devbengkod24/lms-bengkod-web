import { AxiosResponse } from "axios";
import { createRequest } from "../request";

// Course List Articles
export const getAssistantListArticles = async (
  course_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/assistant/courses/${course_id}/articles`);

// Course Detail Articles
export const getAssistantDetailArticles = async (
  course_id: number,
  article_id: number
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/assistant/courses/${course_id}/articles/${article_id}`
  );
