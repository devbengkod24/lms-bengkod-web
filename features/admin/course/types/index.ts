import type { CourseData, CourseResponse } from "@/app/interface/dashboard/admin/Courses";

export type { CourseData, CourseResponse };
export type CourseListQuery = { search: string; page: number; pageSize: number };
export type PreviewSubSectionIds = Record<number, number>;
export type { SelectLecture as LectureOption } from "@/app/interface/SelectData";
export type CourseFormValues = {
  title: string;
  description: string;
  image: string;
  tools: string;
  level: string;
  lecture_id: number;
};
export type CourseDetail = {
  title?: string;
  description?: string;
  image?: string;
  tools?: string;
  level?: string;
  lecture_id?: number;
  lecture_name?: string;
};
