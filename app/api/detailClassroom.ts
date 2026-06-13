import axios, { AxiosResponse } from "axios";

import { createRequest } from "./request";

// V1 - Role-based (admin/dosen/assistant)
export const getDetailClassroom = async (
  id: string,
  user: string
): Promise<AxiosResponse> =>
  createRequest(`/api/v1/${user}/classrooms/${id}/detail`);

// V3 - Admin specific
export const getDetailClassroomV3 = async (
  id: string
): Promise<AxiosResponse> =>
  createRequest(`/api/v3/admin/classrooms/${id}`);

// find detail for edit - Only superadmin and admin.
export const findDetailClassroom = async (
  id: string,
  user: string
): Promise<AxiosResponse> => createRequest(`/api/v1/${user}/classrooms/${id}`);
