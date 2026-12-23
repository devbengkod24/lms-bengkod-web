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
  | { status: "ready"; form: PathCategoryFormValues; imageUrl: string | null }
  | { status: "failed"; kind: LoadErrorKind; message?: string };
export type ImageChange = { type: "keep" } | { type: "replace"; file: File } | { type: "remove" };
export type DeleteTarget = { id: number; title: string };
