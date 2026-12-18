import { getAdminListCourses, getAdminSectionCourse } from "@/app/api/admin/course";
import { getAdminDetailLearningPath2 } from "@/app/api/admin/learning-path";
import {
  deleteAdminLerningPathItem,
  getAdminDetailLearningPathItem,
  getAdminListLearningPathItem,
  postAdminLearningPathItem,
  putAdminLearningPathItem,
  putAdminSortLearningPathItem,
} from "@/app/api/admin/learning-path-item";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import { previewRoute, toSortPayload } from "../utils/learningItem";
import { toLearningPathInfo } from "../utils/learningPathInfo";
import { toFormLoad } from "./formLoad";
import type {
  CourseOption,
  FormLoad,
  LearningItem,
  LearningItemEditData,
  LearningItemFormValues,
  LearningPathInfo,
  PreviewRoutes,
} from "../types";

// undefined: respons tanpa data (jangan ditampilkan sebagai detail atau daftar kosong).
export async function loadLearningPathInfo(id: number): Promise<LearningPathInfo | undefined> {
  const response = await getAdminDetailLearningPath2(id);
  return response?.data ? toLearningPathInfo(response.data) : undefined;
}

export async function loadLearningItems(pathId: number): Promise<LearningItem[] | undefined> {
  const response = await getAdminListLearningPathItem(pathId);
  return Array.isArray(response?.data) ? response.data : undefined;
}

export async function loadPreviewRoutes(items: LearningItem[]): Promise<PreviewRoutes | undefined> {
  if (items.length === 0) return undefined;
  const routes: PreviewRoutes = {};
  await Promise.all(
    items.map(async (item) => {
      const courseId = item.course?.id;
      if (!courseId) return;
      try {
        const response = await getAdminSectionCourse(String(courseId));
        const route = previewRoute(courseId, response.data);
        if (route) routes[courseId] = route;
      } catch {
        // fallback ke rute bawaan
      }
    })
  );
  return routes;
}

export async function removeLearningItem(pathId: number, itemId: number) {
  const response = await deleteAdminLerningPathItem(pathId, itemId);
  return getApiSuccessMessage(response, "Berhasil menghapus item");
}

export async function saveLearningItemOrder(pathId: number, items: LearningItem[]) {
  const response = await putAdminSortLearningPathItem(pathId, toSortPayload(items));
  return getApiSuccessMessage(response, "Urutan berhasil diperbarui");
}

export async function loadAllCourses(): Promise<CourseOption[]> {
  let allCourses: CourseOption[] = [];
  let page = 1;
  let hasMore = true;
  while (hasMore) {
    const response = await getAdminListCourses("", page, 100);
    const courses: CourseOption[] = response.data;
    if (courses.length === 0) {
      hasMore = false;
    } else {
      allCourses = [...allCourses, ...courses];
      const next = (response as { meta?: { pagination?: { links?: { next?: string | null } } } }).meta?.pagination?.links?.next;
      if (next) {
        page++;
      } else {
        hasMore = false;
      }
    }
  }
  return allCourses;
}

export async function loadFirstPageCourses(): Promise<CourseOption[]> {
  const response = await getAdminListCourses();
  return response.data;
}

export async function loadLearningItemForm(pathId: number, itemId: number): Promise<LearningItemFormValues | undefined> {
  const response = await getAdminDetailLearningPathItem(pathId, itemId);
  return response?.data;
}

// Detail lalu kursus halaman pertama; salah satunya gagal berarti form edit tidak boleh tampil.
export function loadLearningItemEdit(pathId: number, itemId: number): Promise<FormLoad<LearningItemEditData>> {
  return toFormLoad(async () => {
    const form = await loadLearningItemForm(pathId, itemId);
    if (!form) return undefined;
    const courses = await loadFirstPageCourses();
    return Array.isArray(courses) ? { form, courses } : undefined;
  }, "Gagal memuat data learning item");
}

export async function saveLearningItem(pathId: number, form: LearningItemFormValues, itemId?: number) {
  const response = itemId === undefined
    ? await postAdminLearningPathItem(pathId, form.course_id, form.title, form.description)
    : await putAdminLearningPathItem(pathId, itemId, form.course_id, form.title, form.description);
  return getApiSuccessMessage(response, itemId === undefined ? "Berhasil tambah learning path" : "Berhasil edit learning path");
}
