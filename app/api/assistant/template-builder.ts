import { AxiosResponse } from "axios";
import { createRequest } from "../request";

// GET - List Templates (optional filter by type: QUIZ | ASSIGNMENT | SECTION)
export const getListTemplates = async (
  queryString?: string,
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/assistant/builder-templates${queryString ? `?${queryString}` : ""}`,
  );

// GET - Detail Template by ID
export const getDetailTemplate = async (id: number): Promise<AxiosResponse> =>
  createRequest(`/api/v3/assistant/builder-templates/${id}`);
