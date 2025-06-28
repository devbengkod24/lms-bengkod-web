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
  query_status?: string
): Promise<AxiosResponse> => {
  const query = query_status ? `?learning_status=${query_status}` : "";
  return createRequest(`/api/v2/path-students${query}`);
};

export const getDetailPathTaken = async (
  path_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/path-students/${path_id}/detail`);

export const getAllPivotCoursesPathTaken = async (
  path_id: number
): Promise<AxiosResponse> =>
  createRequest(`/api/v2/path-students/${path_id}/detail-path`);

export const enrollPath = async (path_id: number): Promise<AxiosResponse> =>
  createPostRequest(`/api/v2/path-students/${path_id}`);
