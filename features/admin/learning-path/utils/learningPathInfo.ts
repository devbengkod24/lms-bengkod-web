import type { LearningPathDetail, LearningPathInfo } from "../types";

export function emptyInfo(): LearningPathInfo {
  return {
    name: "",
    description: "",
    short_description: "",
    image: "",
    background_image: "",
    author: "",
    url_trailer: "",
    category: "",
    path_category: null,
  };
}

export function toLearningPathInfo(data: LearningPathDetail): LearningPathInfo {
  return {
    name: data.name || "",
    description: data.description || "",
    short_description: data.short_description || "",
    image: data.image || "",
    background_image: data.background_image || "",
    author: data.author || "",
    url_trailer: data.url_trailer || "",
    category: data.category || "",
    path_category: data.path_category || null,
  };
}
