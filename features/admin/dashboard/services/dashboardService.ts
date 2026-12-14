import { getAdminDashboardV3 } from "@/app/api/admin/dashboard";
import type { DashboardData } from "../types";

export async function fetchAdminDashboard(year: number): Promise<DashboardData> {
  const response = await getAdminDashboardV3(year);
  return response.data;
}
