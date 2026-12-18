export interface HistoryClassroom {
  id: number;
  name: string;
  classroom_category_name?: string | null;
  path?: { name?: string | null } | null;
  is_free?: boolean;
  period_label?: string | null;
  lecture_name?: string | null;
  start_class?: string | null;
  end_class?: string | null;
}

export interface HistoryPage {
  data: HistoryClassroom[];
  pagination: { current_page: number; last_page: number; total: number };
}

export type HistoryOrder = "latest" | "oldest" | "name";
