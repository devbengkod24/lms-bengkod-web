import { AxiosResponse } from "axios";
import {
  createRequest,
  createPostRequest,
  createPutRequest,
  deleteRequest,
} from "../request";

// GET - List Templates (optional filter by type: QUIZ | ASSIGNMENT | SECTION)
export const getListTemplates = async (queryString?: string): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/admin/builder-templates${queryString ? `?${queryString}` : ""}`
  );

// GET - Detail Template by ID
export const getDetailTemplate = async (id: number): Promise<AxiosResponse> =>
  createRequest(`/api/v3/admin/builder-templates/${id}`);

// POST - Create Template
export const createTemplate = async (payload: {
  title: string;
  type: "QUIZ" | "ASSIGNMENT" | "ARTICLE";
  description: string;
  fields: {
    type: string;
    content: string | null;
    points: number;
    sort_order: number;
    is_required: boolean;
    options?: {
      label: string;
      sort_order: number;
      is_correct: boolean;
    }[];
  }[];
}): Promise<AxiosResponse> =>
  createPostRequest(`/api/v3/admin/builder-templates`, payload);

// POST - Apply Template to SubSection
export const applyTemplateToSubSection = async (
  templateId: number,
  subSectionId: number
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v3/admin/builder-templates/${templateId}/apply/sub_section/${subSectionId}`);

// PUT - Update Template
export const updateTemplate = async (
  id: number,
  payload: {
    title: string;
    type: "QUIZ" | "ASSIGNMENT" | "ARTICLE";
    description: string;
    fields: {
      type: string;
      content: string | null;
      points: number;
      sort_order: number;
      is_required: boolean;
      options?: { label: string; sort_order: number }[];
    }[];
  }
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v3/admin/builder-templates/${id}`, payload);

// DELETE - Delete Template
export const deleteTemplate = async (id: number): Promise<AxiosResponse> =>
  deleteRequest(`/api/v3/admin/builder-templates/${id}`);