import { AxiosResponse } from "axios";
import { createRequest } from "../request";

// Get Admin Dashboard (v1)
// export const getAdminDashboard = async (): Promise<AxiosResponse> =>
//   createRequest(`/api/v1/admin/dashboards`);

// Get Admin Dashboard (v3)
export const getAdminDashboardV3 = async (): Promise<AxiosResponse> =>
  createRequest(`/api/v3/admin/dashboards`);
