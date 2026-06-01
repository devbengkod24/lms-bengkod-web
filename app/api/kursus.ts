import { createRequest, createPostRequest } from "./request";

// ==================== QUIZ SUBMISSION (Student) ====================
export const submitQuizAnswer = async (
  course_id: number,
  type: string,
  item_id: number,
  answers: { builder_field_id: number; value_text: string }[],
  classroom_id?: number
): Promise<any> => {
  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/submit`;
  const data = {
    classroom_id: classroom_id || 1,
    answers,
  };
  return createPostRequest(url, data);
};

// Mark Article/Material as Completed (Student Only)
export const markContentComplete = async (
  course_id: number,
  type: string, // "sub-section" | "sub-sub-section"
  item_id: number
): Promise<any> => {
  const url = `/api/v3/courses/${course_id}/${type}/${item_id}/complete`;
  return createPostRequest(url, {});
};

// Get quiz submission (to check if student already submitted)
// Works for section, sub-section, and sub-sub-section types
export const getQuizSubmission = async (
  course_id: number,
  type: string,
  item_id: number
): Promise<any> => {
  return createRequest(`/api/v3/courses/${course_id}/${type}/${item_id}/my-submission`);
};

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