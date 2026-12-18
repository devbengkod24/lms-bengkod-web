import {
  deleteAdminFAQ,
  getAdminAnsweredFAQ,
  postAdminFAQ,
  putAdminFAQ,
} from "@/app/api/admin/faq";
import type { FaqFormValues, FaqItem, FaqPaginationMeta } from "../types";

export async function listFaqs(
  search: string,
  page: number,
  limit = 10,
  status = 0,
): Promise<{ items: FaqItem[]; pagination: FaqPaginationMeta }> {
  const res = await getAdminAnsweredFAQ(encodeURIComponent(search), page, limit, status) as unknown as {
    data: FaqItem[]; meta?: { pagination: FaqPaginationMeta };
  };
  const items: FaqItem[] = res?.data ?? [];
  const pagination: FaqPaginationMeta = res?.meta?.pagination ?? {
    total: items.length,
    count: items.length,
    per_page: limit,
    current_page: page,
    total_pages: 1,
  };
  return { items, pagination };
}

export async function saveFaq(values: FaqFormValues) {
  const status = values.status;
  if (values.id) {
    return putAdminFAQ(values.id, values.question.trim(), values.answer.trim(), status);
  }
  return postAdminFAQ(values.question.trim(), values.answer.trim(), status);
}

export async function removeFaq(id: number) {
  return deleteAdminFAQ(id);
}
