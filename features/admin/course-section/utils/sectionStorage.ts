import type { CategoryType } from "../types";

// Nama kunci localStorage dipakai bersama data lama di peramban pengguna: jangan diubah.

export function saveSectionType(sectionId: number, type: CategoryType) {
  localStorage.setItem(`section_type_${sectionId}`, type);
}

export function saveRealContentId(tempId: number, realId: number) {
  localStorage.setItem(`real_id_${tempId}`, String(realId));
}

export function saveRealSubSectionId(tempId: number, realId: number) {
  localStorage.setItem(`real_id_sub_${tempId}`, String(realId));
}

export function realContentId(id: number): string | number {
  return localStorage.getItem(`real_id_${id}`) || id;
}

export function realSubSectionId(id: number): string | number {
  return localStorage.getItem(`real_id_sub_${id}`) || id;
}
