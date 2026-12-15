import { createClassroomV3, getSelectLecture, getSelectPaths } from "@/app/api/kelas";
import { getAllClassroomCategory } from "@/app/api/clasroomCategory";
import { getAllAssistantData } from "@/app/api/manageUser";
import type { SelectPath } from "@/app/interface/SelectData";
import type { AssistantItem, ClassroomForm, PremiumOptions } from "../types";

export async function loadPaths(): Promise<SelectPath[]> {
  const response = await getSelectPaths();
  return response.data;
}

export async function loadPremiumOptions(): Promise<PremiumOptions> {
  const [paths, lectures, categories] = await Promise.all([
    getSelectPaths(),
    getSelectLecture(),
    getAllClassroomCategory(),
  ]);
  return { paths: paths.data, lectures: lectures.data, categories: categories.data };
}

export async function searchAssistants(term: string): Promise<AssistantItem[]> {
  const { data } = await getAllAssistantData(term, 1, 100);
  return Array.isArray(data) ? data : data?.data || [];
}

export function createClassroom(form: ClassroomForm) {
  return createClassroomV3({ ...form });
}

export { deleteClassroom, finishClassroomV3, reopenClassroomV3 } from "@/app/api/kelas";
