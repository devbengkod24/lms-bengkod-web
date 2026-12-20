import axios, { AxiosResponse } from "axios";

import { createRequest, type ReadRequestOptions } from "./request";

// V1 - Role-based (admin/dosen/assistant)
export const getDetailClassroom = async (
  id: string,
  user: string,
  options?: ReadRequestOptions
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/${user}/classrooms/${id}/detail`, options);

// V3 - Admin specific (GET /v3/admin/classrooms/:id/detail)
export const getDetailClassroomV3 = async (
  id: string | number,
  options?: ReadRequestOptions
): Promise<AxiosResponse> =>
  createRequest(`/api/v3/admin/classrooms/${id}/detail`, options);

// find detail for edit - Only superadmin and admin.
export const findDetailClassroom = async (
  id: string,
  user: string
): Promise<AxiosResponse> => createRequest(`/api/v1/${user}/classrooms/${id}`);
