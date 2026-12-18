export type TemplateCategory = "quiz" | "tugas" | "artikel";
export type TemplateFilter = "all" | TemplateCategory;

export interface TemplateItem {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
}

export interface TemplatePaginationMeta {
  total: number;
  current_page: number;
  last_page: number;
  per_page: number;
}
