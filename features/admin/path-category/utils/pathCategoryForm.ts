import type { PathCategoryFormValues } from "../types";

export function canSubmitPathCategory(editing: boolean, isLoading: boolean, loadFailed: boolean): boolean {
  return !editing || (!isLoading && !loadFailed);
}

export function toPathCategoryForm(category?: Partial<PathCategoryFormValues> | null): PathCategoryFormValues {
  return { name: category?.name || "", description: category?.description || "" };
}
