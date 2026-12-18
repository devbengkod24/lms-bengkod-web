import {
  deleteAdminFeedback,
  getAdminListFeedback,
} from "@/app/api/admin/feedback";
import type { FeedbackItem, FeedbackPaginationMeta } from "../types";

interface FeedbackRow {
  id: number;
  student_name?: string;
  student_nim?: string;
  nim?: string;
  identity_code?: string;
  course_title?: string;
  rating?: number;
  comment?: string;
  created_at?: string;
}

export async function listFeedbacks(
  search: string,
  page: number,
  limit = 10,
): Promise<{ items: FeedbackItem[]; pagination: FeedbackPaginationMeta }> {
  const res = await getAdminListFeedback(encodeURIComponent(search), page, limit) as unknown as {
    data: FeedbackRow[]; meta?: { pagination: FeedbackPaginationMeta };
  };
  const items: FeedbackItem[] = (res?.data ?? []).map((row) => ({
    id: row.id,
    studentName: row.student_name ?? "Mahasiswa",
    studentNim: row.student_nim ?? row.nim ?? row.identity_code ?? "",
    courseTitle: row.course_title ?? "—",
    rating: Number(row.rating ?? 0),
    comment: row.comment ?? "",
    createdAt: row.created_at ?? "",
  }));

  const pagination: FeedbackPaginationMeta = res?.meta?.pagination ?? {
    total: items.length,
    count: items.length,
    per_page: limit,
    current_page: page,
    total_pages: 1,
  };

  return { items, pagination };
}

export async function removeFeedback(id: number) {
  return deleteAdminFeedback(id);
}
