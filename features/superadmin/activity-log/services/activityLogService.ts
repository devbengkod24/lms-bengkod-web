import {
  deleteActivityLogs,
  getActivityLogs,
} from "@/app/api/superadmin/activityLogs";
import type { ActivityLogItem, ActivityLogPaginationMeta } from "../types";

export async function listActivityLogs(
  search: string,
  page: number,
  perPage = 10,
): Promise<{ items: ActivityLogItem[]; pagination: ActivityLogPaginationMeta }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = await getActivityLogs(search, page, perPage, "", "");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items: ActivityLogItem[] = (res?.data ?? []).map((row: any) => ({
    id: row.id,
    userId: row.user_id,
    name: row.name ?? "Pengguna",
    action: row.action ?? "",
    ipAddress: row.ip_address ?? "—",
    device: row.device ?? "—",
    createdAt: row.created_at ?? "",
  }));

  const pagination: ActivityLogPaginationMeta = res?.meta?.pagination ?? {
    total: items.length,
    count: items.length,
    per_page: perPage,
    current_page: page,
    total_pages: 1,
  };

  return { items, pagination };
}

export async function removeActivityLog(id: number) {
  return deleteActivityLogs(id);
}

export async function removeActivityLogsBulk(ids: number[]) {
  return Promise.all(ids.map((id) => deleteActivityLogs(id)));
}
