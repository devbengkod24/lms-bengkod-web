import {
  postAdminSectionCourses,
  postAdminSubSubSection,
  putAdminSectionCourses,
  putAdminSubSection,
  putAdminSubSubSection,
} from "@/app/api/admin/course";
import type { SaveTarget } from "../types";

export type SaveResponse = { data?: { id?: number }; id?: number; meta?: { message?: string } } | undefined;

export async function saveMaterial(target: SaveTarget, itemId: number, payload: object): Promise<SaveResponse> {
  switch (target.action) {
    case "createContent":
      return postAdminSubSubSection(payload);
    case "createSection":
      return postAdminSectionCourses(payload);
    case "updateSection":
      return putAdminSectionCourses(itemId, payload);
    case "updateContent":
      return putAdminSubSubSection(itemId, payload);
    case "updateSubSection":
      return putAdminSubSection(itemId, payload);
  }
}

export function createdId(response: SaveResponse): number | undefined {
  return response?.data?.id || response?.id;
}

export function isCreate(target: SaveTarget): boolean {
  return target.action === "createContent" || target.action === "createSection";
}
