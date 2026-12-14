import type { AssistantItem, PremiumClassForm } from "../types";

export type AssistantDetail = number | Partial<AssistantItem>;

export interface ClassroomDetail extends Partial<Omit<PremiumClassForm,
  "is_free" | "assistants" | "task_percent" | "uts_percent" | "uas_percent"
>> {
  lecture?: { name?: string };
  assistants?: AssistantDetail[];
  task_percent?: number | string;
  uts_percent?: number | string;
  uas_percent?: number | string;
}
