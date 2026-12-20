import { getDetailClassroom, getDetailClassroomV3 } from "@/app/api/detailClassroom";
import { createAssignmentAdmin, createAssignmentAssistant } from "@/app/api/penugasan";

export async function classroomName(id: string, role: string) {
  const response = role === "admin" || role === "superadmin"
    ? await getDetailClassroomV3(id)
    : await getDetailClassroom(id, role);
  const detail = response.data?.data ?? response.data;
  const name = detail?.classroom?.name ?? detail?.name;
  return typeof name === "string" ? name : "";
}

export function createAssignment(admin: boolean, classroomId: string, payload: Record<string, unknown>) {
  return (admin ? createAssignmentAdmin : createAssignmentAssistant)(classroomId, payload);
}
