import type { KelasV3 } from "@/app/interface/Kelas";

export type Classroom = KelasV3;

export interface ClassroomQuery {
  role: string;
  searchTerm: string;
  currentPage: number;
  itemsPerPage: number;
  statusFilter: string;
  kategoriFilter: string;
  isMobile: boolean;
}
