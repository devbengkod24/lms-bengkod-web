import { getAdminCourse, postAdminCourses, putAdminCourses } from "@/app/api/admin/course";
import { getProfile } from "@/app/api/general";
import { getSelectLecture } from "@/app/api/kelas";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import { toCourseFormValues } from "../utils/courseForm";
import type { CourseDetail, CourseFormValues, LectureOption } from "../types";

export async function loadLectureOptions(): Promise<LectureOption[]> {
  const response = await getSelectLecture();
  return response.data;
}

export async function loadOwnLecture(): Promise<{ id: number; name: string }> {
  const response = await getProfile();
  return { id: response.data.id, name: response.data.name };
}

export async function loadCourseForm(id: string) {
  const response = await getAdminCourse(id);
  const data: CourseDetail = response.data;
  return { values: toCourseFormValues(data), title: data.title || "", lectureName: data.lecture_name || "" };
}

export async function saveCourse(values: CourseFormValues, id?: string): Promise<string> {
  if (id === undefined) {
    return getApiSuccessMessage(await postAdminCourses(values), "Berhasil tambah kursus");
  }
  return getApiSuccessMessage(await putAdminCourses(id, values), "Successfully changed the course");
}
