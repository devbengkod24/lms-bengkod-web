import { Meta } from "../../Meta";

export type EnrollmentPathStatus =
  | "enrolled"
  | "available_free"
  | "available_premium"
  | "available_mixed"
  | "not_eligible";

export type LearningStatus = "belum dipelajari" | "dipelajari" | "selesai";

export interface PathCertificate {
  certificate_url: string;
  certificate_code: string;
}

export interface LearningPathResponse {
  id: number;
  name: string;
  description: string;
  type_path: "free" | "premium" | null;
  image: string;
  learning_status: LearningStatus;
  is_enrolled: boolean;
  enrollment_path_status: EnrollmentPathStatus;
  short_description: string | null;
  background_image: string | null;
  author: string | null;
  url_trailer: string | null;
  category: string | null;
  path_category?: { id: number; name: string } | null;
  progress_percentage: number;
  certificate: PathCertificate | null;
}

export interface LearningPathPagination {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
  last_page: number;
  links: {
    next: string | null;
    previous: string | null;
  };
}

export interface LearningPathListResponse {
  data: LearningPathResponse[];
  meta: Meta & {
    pagination?: LearningPathPagination;
  };
}
