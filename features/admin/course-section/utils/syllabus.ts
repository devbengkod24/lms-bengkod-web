import type { Section } from "../types";
import { isLeafType } from "./sectionMapping";

export function summarizeSyllabus(sections: Section[]) {
  const chapters = sections.filter(section => !isLeafType(section.type));
  const numbers = new Map(chapters.map((chapter, index) => [chapter.id, index + 1]));
  return {
    numbers,
    chapters: chapters.length,
    materials: chapters.reduce((sum, chapter) => sum + chapter.subSections.length, 0),
    evaluations: sections.length - chapters.length,
  };
}

export function syllabusPreview(courseId: string, sections: Section[]) {
  for (const section of sections) {
    if (isLeafType(section.type)) {
      const route = section.type.toLowerCase() === "quiz" ? "quiz" : "assignment";
      return `/kursus/${courseId}/${route}/${section.id}`;
    }
    const first = section.subSections[0];
    if (first) return `/kursus/${courseId}/sub-section/${first.id}`;
  }
  return null;
}
