import type { PathCategoryRequest } from "@/app/interface/PathCategory";
import type { ImageChange, PathCategoryFormValues } from "../types";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function imageFileError(file: Pick<File, "type" | "size">): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Format gambar harus JPG, PNG, atau WebP. Pilih file lain.";
  if (file.size > MAX_IMAGE_BYTES) return "Ukuran gambar lebih dari 2 MB. Perkecil gambar atau pilih file lain.";
  return null;
}

export function toPathCategoryPayload(
  form: PathCategoryFormValues, change: ImageChange,
): PathCategoryRequest | FormData {
  if (change.type === "keep") return form;
  if (change.type === "remove") return { ...form, remove_image: true };
  const data = new FormData();
  data.append("name", form.name);
  data.append("description", form.description || "");
  data.append("image", change.file);
  return data;
}
