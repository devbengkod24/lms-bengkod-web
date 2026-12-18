import type { Section, SubSection, ContentItem } from "../types";

// URL dan nama parameter form-builder adalah kontrak dengan editor dan breadcrumb: jangan diubah.

export function readSectionRoute(pathname: string): { courseId: string; userRole: string } {
  const segments = pathname.split("/");
  return { courseId: segments[segments.indexOf("kursus") + 1], userRole: segments[2] };
}

const editorBase = (userRole: string, courseId: string, sectionId: number) =>
  `/dashboard/${userRole}/kursus/${courseId}/section/${sectionId}/sub/form-builder`;

export function sectionEditorUrl(pathname: string, section: Section, category: string): string {
  const { courseId, userRole } = readSectionRoute(pathname);
  return `${editorBase(userRole, courseId, section.id)}?category=${category}&itemId=${section.id}&name=${encodeURIComponent(section.name)}&subSectionId=${section.id}&courseId=${courseId}&userRole=${userRole}&fromSection=true`;
}

export function subSectionEditorUrl(pathname: string, section: Section, subSection: SubSection, itemId: string | number): string {
  const { courseId, userRole } = readSectionRoute(pathname);
  const category = (subSection.category || "article").toLowerCase();
  return `${editorBase(userRole, courseId, section.id)}?category=${category}&itemId=${itemId}&name=${encodeURIComponent(subSection.name)}&subSectionId=${section.id}&courseId=${courseId}&userRole=${userRole}`;
}

export function contentEditorUrl(pathname: string, section: Section, subSection: SubSection, item: ContentItem, itemId: string | number): string {
  const { courseId, userRole } = readSectionRoute(pathname);
  const category = (item.type || "article").toLowerCase();
  return `${editorBase(userRole, courseId, section.id)}?category=${category}&itemId=${itemId}&name=${encodeURIComponent(item.title)}&subSectionId=${subSection.id}&parentSectionId=${section.id}&courseId=${courseId}&userRole=${userRole}`;
}
