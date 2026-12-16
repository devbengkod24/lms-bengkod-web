import {
  createPathCategory,
  deletePathCategory,
  getAllPathCategories,
  getPathCategoryDetail,
  updatePathCategory,
} from "@/app/api/pathCategory";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import { toListResult } from "../utils/pathCategoryList";
import type {
  PathCategory,
  PathCategoryDetailResponse,
  PathCategoryFormValues,
  PathCategoryListResponse,
} from "../types";

export async function loadPathCategories(page: number, search: string, perPage: number) {
  const response: PathCategoryListResponse = await getAllPathCategories(page, search, perPage);
  return toListResult(response);
}

export async function loadPathCategory(id: number): Promise<PathCategory | undefined> {
  const response: PathCategoryDetailResponse = await getPathCategoryDetail(id);
  return response?.data;
}

export async function savePathCategory(form: PathCategoryFormValues, id?: number) {
  const response = id === undefined
    ? await createPathCategory(form)
    : await updatePathCategory(id, form);
  return getApiSuccessMessage(response, id === undefined
    ? "Berhasil tambah kategori learning path"
    : "Berhasil simpan kategori learning path");
}

export async function removePathCategory(id: number) {
  const response = await deletePathCategory(id);
  return getApiSuccessMessage(response, "Berhasil menghapus kategori learning path");
}
