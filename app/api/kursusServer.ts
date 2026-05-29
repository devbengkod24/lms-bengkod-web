import { createServerRequest } from "./serverRequest";

export const getCourseSections = async (course_id: number): Promise<any> =>
  createServerRequest(`/api/v3/courses/${course_id}/sections?include_progress=true`);

export const getCourseProgress = async (course_id: number): Promise<any> =>
  createServerRequest(`/api/v3/courses/${course_id}/progress`);

export const getContentDetail = async (
  course_id: number,
  type: string,
  item_id: number
): Promise<any> =>
  createServerRequest(`/api/v3/courses/${course_id}/${type}/${item_id}`);

export const getSubSectionDetail = async (
  course_id: number,
  sub_section_id: number
): Promise<any> =>
  createServerRequest(`/api/v3/courses/${course_id}/sub-section/${sub_section_id}`);

export const getSubSubSectionDetail = async (
  course_id: number,
  sub_sub_section_id: number
): Promise<any> =>
  createServerRequest(`/api/v3/courses/${course_id}/sub-sub-section/${sub_sub_section_id}`);