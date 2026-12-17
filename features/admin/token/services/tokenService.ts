import {
  getExportTokens,
  getListTokens,
  postGenerateToken,
  postSendTokenByExcel,
  postSendTokenByForm,
} from "@/app/api/admin/token";
import { getClassroomCategory } from "@/app/api/kelas";
import type { SendTokenByFormRequest } from "@/app/interface/Tokens";
import type { ClassroomCategoryOption, TokenItem, TokenPaginationMeta } from "../types";

export async function listTokens(
  used: string,
  expired: string,
  page: number,
  limit = 10,
): Promise<{ items: TokenItem[]; pagination: TokenPaginationMeta }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getListTokens(used, expired, page, limit);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items: TokenItem[] = (res?.data ?? []).map((row: any) => ({
    id: row.id,
    token: row.token ?? "",
    started: row.started ?? "",
    expired: row.expired ?? "",
    isUsed: Boolean(row.is_used),
    isExpired: Boolean(row.is_expired),
  }));

  const pagination: TokenPaginationMeta = res?.meta?.pagination ?? {
    total: items.length,
    count: items.length,
    per_page: limit,
    current_page: page,
    total_pages: 1,
  };

  return { items, pagination };
}

export async function exportTokensBlob(used: string, expired: string): Promise<Blob> {
  return getExportTokens(used, expired);
}

export async function generateTokens(
  count: number,
  startDate: string,
  endDate: string,
) {
  return postGenerateToken(count, startDate, endDate);
}

export async function sendTokenByForm(data: SendTokenByFormRequest) {
  return postSendTokenByForm(data);
}

export async function sendTokenByExcel(file: File, categoryClassId: number) {
  const formData = new FormData();
  formData.append("student_data", file);
  formData.append("category_class_id", categoryClassId.toString());
  return postSendTokenByExcel(formData);
}

export async function listCategoryOptions(): Promise<ClassroomCategoryOption[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getClassroomCategory();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (res?.data ?? []).map((c: any) => ({ id: c.id, name: c.name ?? "" }));
}
