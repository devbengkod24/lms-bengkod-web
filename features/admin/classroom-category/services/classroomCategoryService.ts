import {
  createClassroomCategory,
  deleteClassroomCategory,
  getAllClassroomCategory,
  getClassroomCategory,
  updateClassroomCategory,
} from "@/app/api/clasroomCategory";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import type { Category, CategoryForm, CategoryListResponse } from "../types";

export async function loadCategories(search: string, page: number) {
  const response: CategoryListResponse = await getAllClassroomCategory({ search, page });
  return { rows: response.data, pagination: response.meta?.pagination };
}

export async function loadCategory(id: number): Promise<Category | undefined> {
  const response = await getClassroomCategory(id);
  return response?.data;
}

export async function saveCategory(form: CategoryForm, id?: number) {
  const response = id === undefined
    ? await createClassroomCategory(form)
    : await updateClassroomCategory(id, form);
  return getApiSuccessMessage(response, id === undefined
    ? "Berhasil tambah kategori kelas"
    : "Berhasil simpan kategori kelas");
}

export async function removeCategory(id: number) {
  const response = await deleteClassroomCategory(id);
  return getApiSuccessMessage(response, "Berhasil menghapus kategori kelas");
}
