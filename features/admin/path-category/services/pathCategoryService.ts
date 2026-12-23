import {
  createPathCategory,
  deletePathCategory,
  getAllPathCategories,
  getPathCategoryDetail,
  updatePathCategory,
} from "@/app/api/pathCategory";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { loadErrorKind } from "../utils/loadError";
import { toPathCategoryForm } from "../utils/pathCategoryForm";
import { toPathCategoryPayload } from "../utils/pathCategoryImage";
import { toListResult } from "../utils/pathCategoryList";
import type {
  ImageChange,
  PathCategory,
  PathCategoryDetailResponse,
  PathCategoryFormLoad,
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

export async function loadPathCategoryForm(id: number): Promise<PathCategoryFormLoad> {
  try {
    const category = await loadPathCategory(id);
    if (!category) return { status: "failed", kind: "other" };
    return { status: "ready", form: toPathCategoryForm(category), imageUrl: category.image_url || null };
  } catch (error) {
    const kind = loadErrorKind(error);
    if (kind === "connection") return { status: "failed", kind };
    return { status: "failed", kind, message: getApiErrorMessage(error, "Gagal mendapatkan data kategori learning path") };
  }
}

export async function savePathCategory(
  form: PathCategoryFormValues, id?: number, imageChange: ImageChange = { type: "keep" },
) {
  const payload = toPathCategoryPayload(form, imageChange);
  const response = id === undefined
    ? await createPathCategory(payload)
    : await updatePathCategory(id, payload);
  return getApiSuccessMessage(response, id === undefined
    ? "Berhasil tambah kategori learning path"
    : "Berhasil simpan kategori learning path");
}

export async function removePathCategory(id: number) {
  const response = await deletePathCategory(id);
  return getApiSuccessMessage(response, "Berhasil menghapus kategori learning path");
}
