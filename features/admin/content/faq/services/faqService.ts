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
): Promise<{ items: FaqItem[]; pagination: FaqPaginationMeta }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getAdminAnsweredFAQ(search, page, limit, 0);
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
  const status = values.showOnHomepage ? 3 : 1;
  if (values.id) {
    return putAdminFAQ(values.id, values.question.trim(), values.answer.trim(), status);
  }
  return postAdminFAQ(values.question.trim(), values.answer.trim(), status);
}

export async function removeFaq(id: number) {
  return deleteAdminFAQ(id);
}
