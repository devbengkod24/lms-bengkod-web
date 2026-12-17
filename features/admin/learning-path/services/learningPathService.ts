import {
  deleteAdminLerningPath,
  getAdminDetailLearningPath,
  getAdminListLearningPath,
  getAdminListLearningPathByStatus,
  permanentDeleteLearningPath,
  postAdminLearningPath,
  putAdminLearningPath,
  restoreAdminLearningPath,
} from "@/app/api/admin/learning-path";
import { getAllPathCategories, getDropdownPathCategories } from "@/app/api/pathCategory";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import { toFormValues } from "../utils/learningPathForm";
import { canListLearningPaths } from "../utils/learningPathList";
import type {
  CategoryOption,
  LearningPathFormValues,
  LearningPathList,
  ListQuery,
} from "../types";
import type { PathCategoryDropdownItem } from "@/app/interface/PathCategory";

// Wrapper bertipe AxiosResponse padahal yang dikembalikan body respons.
export async function loadLearningPaths(query: ListQuery, role?: string) {
  if (!canListLearningPaths(role)) return undefined;
  const { search, page, pageSize, tab, categoryId } = query;
  const response = tab === "archived"
    ? await getAdminListLearningPathByStatus(search, page, pageSize, "archived", categoryId)
    : await getAdminListLearningPath(search, page, pageSize, categoryId);
  return response as unknown as LearningPathList;
}

async function loadDropdownOptions(): Promise<CategoryOption[] | undefined> {
  const response = await getDropdownPathCategories();
  return response && response.data && Array.isArray(response.data) ? response.data : undefined;
}

export async function loadCategoryOptions(): Promise<CategoryOption[] | undefined> {
  try {
    const response = await getAllPathCategories(1, "", 100);
    if (response && response.data && Array.isArray(response.data)) return response.data;
    return await loadDropdownOptions();
  } catch {
    try {
      return await loadDropdownOptions();
    } catch {
      return undefined;
    }
  }
}

export async function loadFormCategoryOptions(): Promise<PathCategoryDropdownItem[] | undefined> {
  try {
    const response = await getDropdownPathCategories();
    return response && response.data ? response.data : undefined;
  } catch {
    return undefined;
  }
}

export async function archiveLearningPath(id: number, name: string) {
  const response = await deleteAdminLerningPath(id);
  return getApiSuccessMessage(response, `Berhasil mengarsipkan alur pembelajaran ${name}`);
}

export async function restoreLearningPath(id: number, name: string) {
  const response = await restoreAdminLearningPath(id);
  return getApiSuccessMessage(response, `Berhasil memulihkan alur pembelajaran ${name}`);
}

export async function removeLearningPath(id: number, name: string) {
  const response = await permanentDeleteLearningPath(id);
  return getApiSuccessMessage(response, `Berhasil menghapus permanen alur pembelajaran ${name}`);
}

export async function loadLearningPathForm(id: number): Promise<LearningPathFormValues> {
  const response = await getAdminDetailLearningPath(id);
  return toFormValues(response.data);
}

const orNull = (value: string) => value || null;

export async function saveLearningPath(form: LearningPathFormValues, id?: number) {
  const fields = [
    form.name,
    form.description,
    form.image,
    orNull(form.type_path),
    orNull(form.short_description),
    orNull(form.background_image),
    orNull(form.author),
    orNull(form.url_trailer),
    orNull(form.category),
    form.path_category_id,
  ] as const;
  const response = id === undefined
    ? await postAdminLearningPath(...fields)
    : await putAdminLearningPath(id, ...fields);
  return getApiSuccessMessage(response, id === undefined ? "Berhasil tambah learning path" : "Berhasil edit learning path");
}
