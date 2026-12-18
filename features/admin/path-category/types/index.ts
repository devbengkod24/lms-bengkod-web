import type {
  PathCategoryItem,
  PathCategoryRequest,
  PathCategoryResponse,
} from "@/app/interface/PathCategory";

export type PathCategory = PathCategoryItem;
export type PathCategoryFormValues = PathCategoryRequest;
export type PathCategoryListResponse = PathCategoryResponse;
export type PathCategoryDetailResponse = { data?: PathCategory };
export type PathCategoryListResult = { rows: PathCategory[]; totalPages: number; total: number };
export type LoadErrorKind = "connection" | "other";
export type PathCategoryFormLoad =
  | { status: "ready"; form: PathCategoryFormValues }
  | { status: "failed"; kind: LoadErrorKind; message?: string };
export type DeleteTarget = { id: number; title: string };
