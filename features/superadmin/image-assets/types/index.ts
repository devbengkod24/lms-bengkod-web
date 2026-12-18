export type ImageFormatFilter = "all" | "png" | "jpg" | "svg" | "webp";

export interface ImageAssetItem {
  id: number;
  title: string;
  description: string;
  file: string;
  pathName: string;
  fullUrl: string;
}

export interface ImagePaginationMeta {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}
