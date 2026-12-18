import type { ApiSection, ApiSubSection, CategoryType, ContentItem, Section, SubSection, SubSectionMap } from "../types";

function mapSubSection(sub: ApiSubSection): SubSection {
  return {
    id: sub.id,
    name: sub.title,
    category: sub.type as CategoryType,
    sort_order: sub.sort_order ?? 0,
    subSections: [],
    items: sub.sub_sub_sections.map(
      (item): ContentItem => ({
        id: item.id,
        title: item.title,
        type: item.type as CategoryType,
        sort_order: item.sort_order ?? 0,
      }),
    ),
  };
}

export function mapApiToSections(apiSections: ApiSection[]): Section[] {
  return apiSections.map((sec) => ({
    id: sec.id,
    name: sec.title,
    type: sec.type as CategoryType,
    sort_order: sec.sort_order ?? 0,
    is_published: Boolean(sec.is_published ?? false),
    subSections: sec.sub_sections.map(mapSubSection),
  }));
}

export function mapApiToSubSections(apiSections: ApiSection[]): SubSectionMap {
  const result: SubSectionMap = {};
  apiSections.forEach((sec) => {
    result[sec.id] = sec.sub_sections.map(mapSubSection);
  });
  return result;
}

// Tipe daun (kuis, tugas) tidak boleh punya anak.
export function isLeafType(category?: string | null): boolean {
  const normalized = category?.toLowerCase();
  return normalized === "quiz" || normalized === "tugas" || normalized === "assignment";
}

export function toApiSectionType(category: CategoryType): string {
  if (category === "tugas") return "ASSIGNMENT";
  if (category === "quiz") return "QUIZ";
  return "SECTION";
}

export function toApiContentType(category: CategoryType): string {
  if (category === "tugas") return "ASSIGNMENT";
  if (category === "quiz") return "QUIZ";
  return "ARTICLE";
}
