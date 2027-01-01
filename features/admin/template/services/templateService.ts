import {
  createTemplate,
  deleteTemplate,
  getDetailTemplate,
  getListTemplates,
  updateTemplate,
} from "@/app/api/admin/template-builder";
import type {
  TemplateCategory,
  TemplateFilter,
  TemplateItem,
  TemplatePaginationMeta,
} from "../types";
import type { BuilderComponent, BuilderComponentType } from "../types/builder";
import { validateTemplateDetail } from "../utils/templateAccess";

const TYPE_TO_CATEGORY: Record<string, TemplateCategory> = {
  QUIZ: "quiz",
  ASSIGNMENT: "tugas",
  ARTICLE: "artikel",
  SECTION: "artikel",
};

const FILTER_TO_API_TYPE: Record<TemplateCategory, string> = {
  quiz: "QUIZ",
  tugas: "ASSIGNMENT",
  artikel: "ARTICLE",
};

export async function listTemplates(
  search: string,
  filter: TemplateFilter,
  page: number,
  perPage = 10,
): Promise<{ items: TemplateItem[]; pagination: TemplatePaginationMeta }> {
  const params = new URLSearchParams();
  params.append("page", String(page));
  params.append("per_page", String(perPage));
  if (filter !== "all") {
    params.append("type", FILTER_TO_API_TYPE[filter]);
  }
  if (search.trim()) {
    params.append("search", search.trim());
  }

  const res: any = await getListTemplates(params.toString());
  const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
  const rawPagination = Array.isArray(res)
    ? { last_page: 1, total: rawList.length }
    : res?.pagination ?? res?.meta?.pagination ?? { last_page: 1, total: rawList.length };

  const items: TemplateItem[] = rawList.map((t: any) => ({
    id: String(t.id),
    name: t.title ?? "Tanpa Nama",
    description: t.description ?? "",
    category: TYPE_TO_CATEGORY[String(t.type ?? "").toUpperCase()] ?? "artikel",
  }));

  return {
    items,
    pagination: {
      total: Number(rawPagination.total ?? items.length),
      current_page: page,
      last_page: Number(rawPagination.last_page ?? rawPagination.total_pages ?? 1),
      per_page: perPage,
    },
  };
}

export async function removeTemplate(id: string) {
  return deleteTemplate(Number(id));
}

const API_TYPE_TO_COMP: Record<string, BuilderComponentType> = {
  single: "single_choice",
  multiple: "multiple_choice",
  longtext: "long_text",
  shorttext: "short_text",
  richtext: "rich_text",
  file: "file_upload",
  video: "video_embed",
  image: "image",
};

const COMP_TO_API_TYPE: Record<BuilderComponentType, string> = {
  single_choice: "single",
  multiple_choice: "multiple",
  long_text: "longtext",
  short_text: "shorttext",
  rich_text: "richtext",
  file_upload: "file",
  video_embed: "video",
  image: "image",
};

export async function findTemplateDetail(id: number): Promise<{
  title: string;
  description: string;
  category: TemplateCategory;
  components: BuilderComponent[];
}> {
  const res: any = await getDetailTemplate(id);
  const d = res?.data ?? res;
  validateTemplateDetail(d, id);
  const rawType = String(d.type ?? "QUIZ").toUpperCase();
  const category = TYPE_TO_CATEGORY[rawType] ?? "quiz";
  const fields = Array.isArray(d.builder_fields) ? d.builder_fields : [];

  const components: BuilderComponent[] = fields.map((f: any, idx: number) => ({
    id: `comp_${f.id ?? idx}_${Date.now()}`,
    type: API_TYPE_TO_COMP[String(f.type ?? "longtext")] ?? "long_text",
    label: f.content ?? "",
    hint: "",
    required: Boolean(f.is_required),
    options: Array.isArray(f.options) ? f.options.map((o: any) => o.label ?? "") : undefined,
  }));

  return {
    title: d.title ?? "",
    description: d.description ?? "",
    category,
    components,
  };
}

export async function saveBuilderTemplate(params: {
  id?: number;
  title: string;
  description: string;
  category: TemplateCategory;
  components: BuilderComponent[];
}) {
  const payload = {
    title: params.title.trim(),
    type: FILTER_TO_API_TYPE[params.category] as "QUIZ" | "ASSIGNMENT" | "ARTICLE",
    description: params.description.trim(),
    builder_fields: params.components.map((comp, idx) => ({
      type: COMP_TO_API_TYPE[comp.type] || comp.type,
      content: comp.label,
      points: 0,
      sort_order: idx + 1,
      is_required: comp.required,
      options: comp.options?.map((opt, i) => ({
        label: opt,
        sort_order: i + 1,
        is_correct: false,
      })),
    })),
  };

  return params.id ? updateTemplate(params.id, payload) : createTemplate(payload);
}
