import type { LearningPathData, LearningPathResponse } from "@/app/interface/dashboard/admin/LearningPath";
import type { PathCategoryDropdownItem, PathCategoryItem } from "@/app/interface/PathCategory";

export type LearningPathTab = "active" | "archived";
export type LearningPathItem = LearningPathData & { is_archived?: boolean; archived_at?: string | null };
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

export type DetailTab = "items" | "detail";
export type CoursePreview = { id: number; title: string; image: string; level: string; module_count?: number | null };
export type LearningItem = {
  id: number;
  title: string;
  description: string;
  sort_order: number;
  course: CoursePreview;
};
// Kunci kursus yang belum ada berarti tautan preview masih dimuat.
export type PreviewRoute = { href: string } | { unavailable: "empty" | "failed" };
export type PreviewRoutes = Record<number, PreviewRoute>;
export type LearningPathInfo = {
  name: string;
  description: string;
  short_description: string;
  image: string;
  background_image: string;
  author: string;
  url_trailer: string;
  category: string;
  path_category: { id: number; name: string } | null;
};
export type SectionNode = {
  id: number;
  type?: string;
  sort_order?: number;
  sub_sections?: { id?: number; sort_order?: number }[];
};
export type CourseOption = { id: number; title: string };
export type LearningItemFormValues = { title: string; description: string; course_id: number };
export type LearningItemErrors = { title?: string; description?: string };
export type LearningItemEditData = { form: LearningItemFormValues; courses: CourseOption[] };

export type LoadErrorKind = "connection" | "other";
export type FormLoad<T> =
  | { status: "ready"; value: T }
  | { status: "failed"; kind: LoadErrorKind; message?: string };
