import type { LearningPathData, LearningPathResponse } from "@/app/interface/dashboard/admin/LearningPath";
import type { PathCategoryDropdownItem, PathCategoryItem } from "@/app/interface/PathCategory";

export type LearningPathTab = "active" | "archived";
export type LearningPathItem = LearningPathData & { archived_at?: string | null };
export type LearningPathList = Omit<LearningPathResponse, "data"> & { data: LearningPathItem[] };
export type CategoryOption = PathCategoryItem | PathCategoryDropdownItem;
export type CategoryPill = { id: number | null; name: string };
export type ListQuery = {
  search: string;
  page: number;
  pageSize: number;
  tab: LearningPathTab;
  categoryId: number | null;
};
export type ActionTarget = { id: number; name: string };

export type LearningPathFormValues = {
  name: string;
  description: string;
  short_description: string;
  image: string;
  background_image: string;
  author: string;
  url_trailer: string;
  category: string;
  type_path: string;
  path_category_id: number | null;
};
export type LearningPathDetail = Partial<LearningPathData>;
export type ImageField = "image" | "background_image";
