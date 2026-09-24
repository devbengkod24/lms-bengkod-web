import { AxiosResponse } from "axios";
import {
  createPostRequest,
  createPutRequest,
  createRequest,
  deleteRequest,
} from "../request";

// List Learning Path
export const getAdminListLearningPath = async (
  search: string,
  page: number,
  limit: number,
  pathCategoryId: number | null = null
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/admin/learning-paths?search=${search}&page=${page}&limit=${limit}&per_page=${limit}${pathCategoryId ? `&path_category_id=${pathCategoryId}` : ""}`
  );

export const getAdminListLearningPath2 = async (
  search: string,
  page: number,
  limit: number
): Promise<AxiosResponse> => createRequest(`/api/v2/learning-paths`);

// Course Detail Learning Path
export const getAdminDetailLearningPath = async (
  learning_path_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/admin/learning-paths/${learning_path_id}`);

export const getAdminDetailLearningPath2 = async (
  learning_path_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/learning-paths/${learning_path_id}`);

// Create Learning Path
export const postAdminLearningPath = async (
  name: string,
  description: string,
  image: string,
  typePath: string | null,
  shortDescription: string | null,
  backgroundImage: string | null,
  author: string | null,
  urlTrailer: string | null,
  category: string | null,
  pathCategoryId?: number | null
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v1/admin/learning-paths`, {
    name: name,
    description: description,
    image: image,
    type_path: typePath,
    short_description: shortDescription,
    background_image: backgroundImage,
    author: author,
    url_trailer: urlTrailer,
    category: category,
    path_category_id: pathCategoryId ?? null,
  });

// Update Learning Path
export const putAdminLearningPath = async (
  learning_path_id: number,
  name: string,
  description: string,
  image: string,
  typePath: string | null,
  shortDescription: string | null,
  backgroundImage: string | null,
  author: string | null,
  urlTrailer: string | null,
  category: string | null,
  pathCategoryId?: number | null
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v1/admin/learning-paths/${learning_path_id}`, {
    name: name,
    description: description,
    image: image,
    type_path: typePath,
    short_description: shortDescription,
    background_image: backgroundImage,
    author: author,
    url_trailer: urlTrailer,
    category: category,
    path_category_id: pathCategoryId ?? null,
  });

// Create Learning Path
export const postAdminLearningPath2 = async (
  name: string,
  description: string,
  image: string,
  typePath: string
): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/learning-paths`, {
    name: name,
    description: description,
    image: image,
    type_path: typePath,
  });

// Update Learning Path
export const putAdminLearningPath2 = async (
  learning_path_id: number,
  name: string,
  description: string,
  image: string,
  typePath: string
): Promise<AxiosResponse> =>
  createPutRequest(`/api/v2/learning-paths/${learning_path_id}`, {
    name: name,
    description: description,
    image: image,
    type_path: typePath,
  });

// Delete / Arsipkan Learning Path (admin — sekarang soft delete / arsip di BE)
export const deleteAdminLerningPath = async (
  learning_path_id: number
): Promise<AxiosResponse> =>
  deleteRequest(`/api/v1/admin/learning-paths/${learning_path_id}`);

// Pulihkan Learning Path dari arsip (admin & superadmin)
export const restoreAdminLearningPath = async (
  learning_path_id: number
): Promise<AxiosResponse> =>
  createPostRequest(
    `/api/v1/admin/learning-paths/${learning_path_id}/restore`,
    {}
  );

// Hapus Permanen Learning Path (superadmin only — hanya untuk path yang benar-benar kosong)
export const permanentDeleteLearningPath = async (
  learning_path_id: number
): Promise<AxiosResponse> =>
  deleteRequest(
    `/api/v1/superadmin/learning-paths/${learning_path_id}/destroy`
  );

// List Learning Path dengan filter status (aktif | arsip | semua)
export const getAdminListLearningPathByStatus = async (
  search: string,
  page: number,
  limit: number,
  status: "active" | "archived" | "all" = "active",
  pathCategoryId: number | null = null
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v1/admin/learning-paths?search=${search}&page=${page}&limit=${limit}&per_page=${limit}${status !== "active" ? `&status=${status}` : ""}${pathCategoryId ? `&path_category_id=${pathCategoryId}` : ""}`
  );

