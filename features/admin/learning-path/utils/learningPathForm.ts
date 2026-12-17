import type { LearningPathDetail, LearningPathFormValues } from "../types";

export function emptyForm(): LearningPathFormValues {
  return {
    name: "",
    description: "",
    short_description: "",
    image: "",
    background_image: "",
    author: "",
    url_trailer: "",
    category: "",
    type_path: "",
    path_category_id: null,
  };
}

export function toFormValues(data: LearningPathDetail): LearningPathFormValues {
  return {
    name: data.name || "",
    description: data.description || "",
    short_description: data.short_description || "",
    image: data.image || "",
    background_image: data.background_image || "",
    author: data.author || "",
    url_trailer: data.url_trailer || "",
    category: data.category || "",
    type_path: data.type_path || "",
    path_category_id: data.path_category?.id ?? data.path_category_id ?? null,
  };
}
