import type { TeachingClassPage } from "@/features/shared/teaching-dashboard";
import type { Absence } from "@/app/interface/Absence";

export type LecturerClass = TeachingClassPage["data"][number] & { is_active: boolean };

export interface LecturerCourse {
  id: number;
  title: string;
  first_article_id: number | null;
  image?: string | null;
}

export interface PendingRequests {
  data: Absence[];
  meta: { pagination: { total: number } };
}
