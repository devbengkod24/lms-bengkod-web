import { AssistantDashboardData } from "@/app/interface/AssistantDashboard";
import { createRequest } from "../request";

export const getAssistantDashboard = async (): Promise<AssistantDashboardData> => {
  const response = await createRequest("/api/v1/assistant/dashboard");
  return response as unknown as AssistantDashboardData;
};
