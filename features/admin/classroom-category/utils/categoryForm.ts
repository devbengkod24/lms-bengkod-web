import type { CategoryForm } from "../types";

export function toCategoryForm(category?: Partial<CategoryForm> | null): CategoryForm {
  return { name: category?.name || "", description: category?.description || "" };
}
