import { AxiosResponse } from "axios";
import {
  createPostRequest,
  createPutRequest,
  createRequest,
  deleteRequest,
} from "./request";
import { PathCategoryRequest } from "../interface/PathCategory";

// Get List Kategori Learning Path (Admin & Superadmin)
export const getAllPathCategories = async (
  page: number = 1,
  search: string = "",
  perPage: number = 10
): Promise<any> => {
  const queryParams = new URLSearchParams();
  if (page) queryParams.append("page", page.toString());
  if (search) queryParams.append("search", search);
  if (perPage) queryParams.append("per_page", perPage.toString());

  const queryString = queryParams.toString();
  return createRequest(`/api/v3/admin/path-categories${queryString ? `?${queryString}` : ""}`);
};

// Get Detail Kategori Learning Path
export const getPathCategoryDetail = async (
  id: number
): Promise<any> => {
  return createRequest(`/api/v3/admin/path-categories/${id}`);
};

// Create Kategori Learning Path
export const createPathCategory = async (
  data: PathCategoryRequest | FormData
): Promise<any> => {
  return createPostRequest(`/api/v3/admin/path-categories`, data);
};

// Update Kategori Learning Path
export const updatePathCategory = async (
  id: number,
  data: PathCategoryRequest | FormData
): Promise<any> => {
  // PHP hanya membaca berkas multipart dari POST.
  if (data instanceof FormData) {
    data.set("_method", "PUT");
    return createPostRequest(`/api/v3/admin/path-categories/${id}`, data);
  }
  return createPutRequest(`/api/v3/admin/path-categories/${id}`, data);
};

// Delete Kategori Learning Path
export const deletePathCategory = async (
  id: number
): Promise<any> => {
  return deleteRequest(`/api/v3/admin/path-categories/${id}`);
};

// Get List Path di dalam Kategori (Read-Only)
export const getPathCategoryPaths = async (
  id: number,
  page: number = 1,
  perPage: number = 10
): Promise<any> => {
  const queryParams = new URLSearchParams();
  if (page) queryParams.append("page", page.toString());
  if (perPage) queryParams.append("per_page", perPage.toString());

  const queryString = queryParams.toString();
  return createRequest(
    `/api/v3/admin/path-categories/${id}/paths${queryString ? `?${queryString}` : ""}`
  );
};

// Dropdown Kategori untuk Form Create/Update Path
export const getDropdownPathCategories = async (): Promise<any> => {
  return createRequest(`/api/v1/admin/dropdown/path-categories`);
};
