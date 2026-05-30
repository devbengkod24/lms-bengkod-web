import { AssistantDashboardData } from "@/app/interface/AssistantDashboard";
import { createRequest } from "../request";

export const getAssistantDashboard = async (): Promise<AssistantDashboardData> =>
  createRequest("/api/v1/assistant/dashboard");
