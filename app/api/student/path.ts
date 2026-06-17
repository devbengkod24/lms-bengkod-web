import axios, { AxiosResponse } from "axios";
import { createPostRequest, createRequest } from "../request";
import { Discussion } from "@/app/interface/Kelas";
import Cookies from "js-cookie";
import path from "path";

const API_URL: string = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "";

// Course List Articles
export const getAllPath = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v2/learning-paths/`);

export const getPathByCategories = async (
  category_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/categories/${category_id}/paths`);

export const getClassroomByPath = async (
  path_id: number,
  category_id: number
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v2/learning-paths/${path_id}/categories/${category_id}/classrooms`
  );

export const getAllPathTaken = async (
  learning_status?: "belum dipelajari" | "dipelajari" | "selesai" | ""
): Promise<AxiosResponse> => {
  const query = learning_status ? `?learning_status=${learning_status}` : "";
  try {
    return await createRequest(`/api/v3/path-students${query}`);
  } catch (error: any) {
    if (error?.status === 500) {
      console.warn(
        "[getAllPathTaken] V3 endpoint 500 — fallback ke V2. Cek BE V3 bug."
      );
      return await createRequest(`/api/v2/path-students${query}`);
    }
    throw error;
  }
};

export const getDetailPathTaken = async (
  path_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v3/path-students/${path_id}/detail`);

export const getAllPivotCoursesPathTaken = async (
  path_id: number,
  per_page = 10,
  page = 1
): Promise<AxiosResponse> =>
  createRequest(
    `/api/v3/path-students/${path_id}/detail-path?per_page=${per_page}&page=${page}`
  );

export const enrollPath = async (path_id: number): Promise<AxiosResponse> =>
  createPostRequest(`/api/v3/student/paths/${path_id}/enroll`, {});
