export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  status: number;
  status_label?: string;
}

export interface FaqPaginationMeta {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}

export interface FaqFormValues {
  id?: number;
  question: string;
  answer: string;
  showOnHomepage: boolean;
}
