export type RatingFilter = "all" | "5" | "4" | "lte3";

export interface FeedbackItem {
  id: number;
  studentName: string;
  studentNim: string;
  courseTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface FeedbackPaginationMeta {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}
