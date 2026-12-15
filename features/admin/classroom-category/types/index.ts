import type { ClassroomCategoryRequest, ClassroomCategoryResponse } from "@/app/interface/ClasroomCategory";

export type Category = ClassroomCategoryResponse;
export type CategoryForm = ClassroomCategoryRequest;
export type DeleteTarget = { id: number; title: string };
export type CategoryPage = {
  total_pages: number;
  current_page?: number;
  per_page?: number;
  total?: number;
};
export type CategoryListResponse = {
  data: Category[];
  meta?: { pagination?: CategoryPage };
};
