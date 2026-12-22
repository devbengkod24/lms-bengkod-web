import { getStudentClassroomsHistoryV3 } from "@/app/api/student/course";
import type { HistoryPage } from "../types/classroomHistory";

export function getHistoryPage(page: number): Promise<HistoryPage> {
  return getStudentClassroomsHistoryV3(page, { handleMaintenanceLocally: true });
}
