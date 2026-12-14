import { getDetailClassroomV3 } from "@/app/api/detailClassroom";
import { putClassroomV3 } from "@/app/api/kelas";
import { findAssistantData } from "@/app/api/manageUser";
import type { ClassFormData } from "@/app/interface/Kelas";
import type { AssistantItem, ClassroomForm } from "../types";
import type { AssistantDetail, ClassroomDetail } from "../types/classroomEdit";
import { editableFields } from "../utils/classroomEdit";

export async function loadClassroomDetail(id: string, premium: boolean): Promise<ClassroomDetail> {
  const response = await getDetailClassroomV3(id);
  const data = response.data?.data ?? response.data;
  return premium ? data.classroom ?? data : data;
}

export async function loadAssistantItems(raw: AssistantDetail[] = [], ids: number[]): Promise<AssistantItem[]> {
  if (!Array.isArray(raw) || !raw.length) return [];
  if (typeof raw[0] === "object") {
    return raw
      .filter((item): item is Partial<AssistantItem> => !!item && typeof item === "object")
      .map((item) => ({ id: Number(item.id), name: item.name ?? "", nim: item.nim }));
  }

  const items = await Promise.all(ids.map(async (id): Promise<AssistantItem | null> => {
    try {
      const response = await findAssistantData(String(id));
      const item = response?.data?.data ?? response?.data ?? response;
      if (!item) return null;
      return { id: Number(item.id ?? id), name: item.name ?? "", nim: item.nim };
    } catch {
      return null;
    }
  }));
  return items.filter((item): item is AssistantItem => !!item);
}

export function updateClassroom(id: string, form: ClassroomForm) {
  // The legacy PUT helper requires premium fields even for free classes.
  return putClassroomV3(id, editableFields(form) as ClassFormData);
}
