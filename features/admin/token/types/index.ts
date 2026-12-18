export interface TokenItem {
  id: number;
  token: string;
  started: string;
  expired: string;
  isUsed: boolean;
  isExpired: boolean;
}

export interface TokenPaginationMeta {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}

export interface ClassroomCategoryOption {
  id: number;
  name: string;
}
