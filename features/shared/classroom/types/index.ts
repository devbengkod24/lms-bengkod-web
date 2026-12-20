import type { KelasV3 } from "@/app/interface/Kelas";

export type Classroom = Pick<KelasV3,
  "id" | "name" | "is_active" | "student_count" | "quota" | "classroom_category" |
  "classroom_category_name" | "lecture_name" | "lecture"
> & {
  is_free: boolean | null;
  period_label: string | null;
  day_label: string | null;
  time_start: string | null;
  time_end: string | null;
  room: string | null;
};

export type TeachingRole = "lecture" | "assistant";

export interface ClassroomQuery {
  allPages?: boolean;
  role: string;
  searchTerm: string;
  currentPage: number;
  itemsPerPage: number;
  statusFilter: string;
  kategoriFilter: string;
  isMobile: boolean;
}
