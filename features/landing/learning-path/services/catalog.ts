import { getHomeListPath, getHomeListPathV3 } from "@/app/api/homePage";
import { getMenuLearningPath } from "@/app/api/learning-path/getMenu-learningpaths";
import { getDetailLearningPaths } from "@/app/api/learning-path/API-LearningPath";
import { categoryName } from "../utils/filters";
import type { PathCatalog, PathItem } from "../types";

export async function loadPathCatalog(): Promise<PathCatalog> {
  let paths: PathItem[] = [];
  let categories: string[] = [];
  let loaded = false;
  const [grouped, legacy] = await Promise.allSettled([getHomeListPathV3(), getHomeListPath()]);
  if (grouped.status === "fulfilled" && Array.isArray(grouped.value?.data)) {
    loaded = true;
    for (const group of grouped.value.data) {
      const name = group.name?.trim();
      if (name && group.id) categories.push(name);
      if (Array.isArray(group.paths)) {
        paths.push(...group.paths.map((path: PathItem) => ({
          ...path,
          path_category: group.id && name ? { id: group.id, name } : null,
        })));
      }
    }
  }
  if (legacy.status === "fulfilled" && Array.isArray(legacy.value?.data)) {
    loaded = true;
    const legacyPaths: PathItem[] = legacy.value.data;
    paths = paths.length ? paths.map((path) => {
      const previous = legacyPaths.find((item) => item.id === path.id);
      return {
        ...previous,
        ...path,
        image: path.image || previous?.image,
        short_description: path.short_description || previous?.short_description,
        path_category: path.path_category || previous?.path_category,
      };
    }) : legacyPaths;
  }
  if (!loaded) {
    const menu = await getMenuLearningPath();
    if (!Array.isArray(menu)) throw new Error("Invalid learning path response");
    paths = menu;
  }
  const details = await Promise.allSettled(paths.map((path) => getDetailLearningPaths(path.id)));
  paths = paths.map((path, index) => {
    const detail = details[index];
    if (detail.status !== "fulfilled" || !detail.value?.data?.path) return path;
    const { path: info, roadmap = [] } = detail.value.data;
    // Keep the existing catalog convention: metadata comes from the first course.
    const course = roadmap[0]?.course;
    return {
      ...path,
      name: info.name || path.name,
      short_description: info.short_description || path.short_description,
      image: path.image || info.image,
      category: info.category || path.category,
      path_category: path.path_category || info.path_category,
      level: course?.level || path.level,
      rating: course?.rating ?? path.rating,
      student_count: course?.student_count ?? path.student_count ?? 0,
    };
  });
  categories = Array.from(new Set([...categories, ...paths.map(categoryName)]));
  return { paths, categories: ["Semua", ...categories.filter((name) => name !== "Semua")] };
}
