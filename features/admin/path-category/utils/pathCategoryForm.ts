import type { PathCategoryFormValues } from "../types";

export function toPathCategoryForm(category?: Partial<PathCategoryFormValues> | null): PathCategoryFormValues {
  return { name: category?.name || "", description: category?.description || "" };
}
