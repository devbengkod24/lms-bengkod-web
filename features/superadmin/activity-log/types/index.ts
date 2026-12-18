export interface ActivityLogItem {
  id: number;
  userId: number;
  name: string;
  action: string;
  ipAddress: string;
  device: string;
  createdAt: string;
}

export interface ActivityLogPaginationMeta {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}
