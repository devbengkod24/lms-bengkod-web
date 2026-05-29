import { createRequest } from "./request";

// ==================== COURSE SECTIONS (3-LEVEL) ====================
// Get course structure: sections > sub_sections > sub_sub_sections
// Accessible by all authenticated roles (student, lecture, assistant, admin)
export const getCourseSections = async (course_id: number): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/sections?include_progress=true`);

// ==================== CONTENT DETAIL ====================
// Get detail content for any item (article, quiz, assignment)
// type: "article" | "quiz" | "assignment" (or use section type like ARTICLE, QUIZ, ASSIGNMENT)
export const getContentDetail = async (
  course_id: number,
  type: string,
  item_id: number
): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/${type}/${item_id}`);

// Get sub section detail
export const getSubSectionDetail = async (
  course_id: number,
  sub_section_id: number
): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/sub-section/${sub_section_id}`);

// Get sub-sub section detail (leaf content)
export const getSubSubSectionDetail = async (
  course_id: number,
  sub_sub_section_id: number
): Promise<any> =>
  createRequest(`/api/v3/courses/${course_id}/sub-sub-section/${sub_sub_section_id}`);

// ==================== URL HELPERS ====================
export const getSubSectionUrl = (courseId: number, subSectionId: number): string =>
  `/kursus/${courseId}/sub-section/${subSectionId}`;

export const getSubSubSectionUrl = (courseId: number, subSubSectionId: number): string =>
  `/kursus/${courseId}/sub-sub-section/${subSubSectionId}`;

export const getQuizUrl = (courseId: number, quizId: number): string =>
  `/kursus/${courseId}/quiz/${quizId}`;

export const getAssignmentUrl = (courseId: number, assignmentId: number): string =>
  `/kursus/${courseId}/assignment/${assignmentId}`;