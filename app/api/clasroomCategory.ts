import type { AxiosResponse } from "axios";

import {
  createPatchRequest,
  createPostRequest,
  createRequest,
  deleteRequest,
} from "./request";
import { ClassroomCategoryRequest } from "../interface/ClasroomCategory";

// Get List Kategori Kelas
export const getAllClassroomCategory = async (
  query?: { search: string; page: number }
): Promise<AxiosResponse> => {
  const url = "/api/v2/classroom-category";
  if (!query) return createRequest(url);

  const params = new URLSearchParams();
  if (query.search.trim()) params.set("search", query.search.trim());
  params.set("page", String(query.page));
  return createRequest(`${url}?${params}`);
};

// Get Kategori Kelas
export const getClassroomCategory = async (
  id: number
): Promise<AxiosResponse> => createRequest(`/api/v2/classroom-category/${id}`);

// Create Kategori Kelas
export const createClassroomCategory = async (
  data: ClassroomCategoryRequest
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/classroom-category`, data);

// Update Kategori Kelas
export const updateClassroomCategory = async (
  id: number,
  data: ClassroomCategoryRequest
): Promise<AxiosResponse> =>
  createPatchRequest(`/api/v2/classroom-category/${id}`, data);

// Delete Kategori Kelas
export const deleteClassroomCategory = async (
  id: number
): Promise<AxiosResponse> => deleteRequest(`/api/v2/classroom-category/${id}`);
