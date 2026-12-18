import {
  addImage,
  deleteImage,
  findImageData,
  getAllImage,
  updateImage,
} from "@/app/api/imageAsset";
import type { ImageAssetItem, ImagePaginationMeta } from "../types";

export async function listImageAssets(
  search: string,
  page: number,
  limit = 10,
): Promise<{ items: ImageAssetItem[]; pagination: ImagePaginationMeta }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getAllImage(search, page, limit);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items: ImageAssetItem[] = (res?.data ?? []).map((row: any) => ({
    id: row.id,
    title: row.title ?? "",
    description: row.description ?? "",
    file: row.file ?? "",
    pathName: row.path_name ?? "",
    fullUrl: row.full_url ?? "",
  }));

  const pagination: ImagePaginationMeta = res?.meta?.pagination ?? {
    total: items.length,
    count: items.length,
    per_page: limit,
    current_page: page,
    total_pages: 1,
  };

  return { items, pagination };
}

export async function findImageAsset(id: string): Promise<ImageAssetItem> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await findImageData(id);
  const d = res?.data ?? {};
  return {
    id: d.id,
    title: d.title ?? "",
    description: d.description ?? "",
    file: d.file ?? "",
    pathName: d.path_name ?? "",
    fullUrl: d.full_url ?? "",
  };
}

export async function saveImageAsset(
  title: string,
  description: string,
  file: File | null,
  editId?: string | null,
) {
  const formData = new FormData();
  formData.append("title", title.trim());
  formData.append("description", description.trim());
  if (file) {
    formData.append("image", file);
  }
  return editId ? updateImage(formData, editId) : addImage(formData);
}

export async function removeImageAsset(id: number) {
  return deleteImage(id);
}
