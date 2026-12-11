import type { PathItem } from "../types";

export const LEVELS = ["Pemula", "Menengah", "Mahir"] as const;
export const categoryName = (path: PathItem) =>
  path.path_category?.name?.trim() || path.category?.trim() || "Lainnya";

export function levelName(level?: string | null) {
  const value = level?.trim().toLowerCase();
  if (["beginner", "pemula", "dasar"].includes(value)) return "Pemula";
  if (["intermediate", "menengah"].includes(value)) return "Menengah";
  if (["advanced", "expert", "mahir", "lanjut"].includes(value)) return "Mahir";
  return level?.trim() || "Pemula";
}

export function filterPaths(paths: PathItem[], category: string, search: string, levels: string[]) {
  const query = search.trim().toLocaleLowerCase("id-ID");
  return paths.filter((path) =>
    (category === "Semua" || categoryName(path).toLowerCase() === category.toLowerCase()) &&
    (!levels.length || levels.includes(levelName(path.level))) &&
    (!query || `${path.name} ${path.short_description || ""}`.toLocaleLowerCase("id-ID").includes(query))
  );
}
