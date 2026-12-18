import type { CourseData, CourseResponse } from "@/app/interface/dashboard/admin/Courses";

export type { CourseData, CourseResponse };
export type CourseListQuery = { search: string; page: number; pageSize: number };
export type PreviewSubSectionIds = Record<number, number>;
