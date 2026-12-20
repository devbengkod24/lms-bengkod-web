import { getDetailClassroom, getDetailClassroomV3 } from "@/app/api/detailClassroom";
import {
  createAssignmentAdmin, createAssignmentAssistant, getAssignmentDetailAdmin, getAssignmentDetailAssistant,
  updateAssignmentAdmin, updateAssignmentAssistant,
} from "@/app/api/penugasan";
import type { TugasDraft } from "../../kursus/form-builder/tugas/tugasModel";
import { assignmentDraft, assignmentPayload } from "../utils/assignmentPayload";

const readOptions = { handleMaintenanceLocally: true };

export async function classroomName(id: string, role: string) {
  const response = role === "admin" || role === "superadmin"
    ? await getDetailClassroomV3(id, readOptions)
    : await getDetailClassroom(id, role, readOptions);
  const detail = response.data?.data ?? response.data;
  const name = detail?.classroom?.name ?? detail?.name;
  return typeof name === "string" ? name : "";
}

export async function loadAssignment(admin: boolean, classroomId: string, itemId: string) {
  const get = admin ? getAssignmentDetailAdmin : getAssignmentDetailAssistant;
  const response = await get(classroomId, itemId, readOptions);
  const data = response.data && typeof response.data === "object" && "data" in response.data
    ? response.data.data : response.data;
  if (!data) return null;
  return assignmentDraft(data, classroomId, itemId);
}

export function saveAssignment(admin: boolean, classroomId: string, itemId: string, draft: TugasDraft) {
  if (itemId === "new") {
    const create = admin ? createAssignmentAdmin : createAssignmentAssistant;
    return create(classroomId, assignmentPayload(draft));
  }
  const update = admin ? updateAssignmentAdmin : updateAssignmentAssistant;
  return update(classroomId, itemId, assignmentPayload(draft, true));
}
