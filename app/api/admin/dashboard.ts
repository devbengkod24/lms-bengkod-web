import { AxiosResponse } from "axios";
import { createRequest } from "../request";

// Get Admin Dashboard (v3)
export const getAdminDashboardV3 = async (year: number): Promise<AxiosResponse> =>
  createRequest(`/api/v3/admin/dashboards?year=${year}`);
