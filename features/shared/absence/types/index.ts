import type { Absence, AbsenceStats } from "@/app/interface/Absence";

export type { Absence, AbsenceStats };

export type AbsencePagination = {
  total_pages: number;
  current_page?: number;
  per_page?: number;
  total?: number;
};

export type AbsenceListResponse = {
  data: Absence[];
  meta: { pagination: AbsencePagination };
};

export type Review = {
  presenceId: number;
  absenceId: number;
  action: "approve" | "reject";
};

export interface AbsenceActions {
  openModalForApproval: (presenceId: number, absenceId: number) => void;
  openModalForRejection: (presenceId: number, absenceId: number) => void;
}

export interface AbsenceListProps extends AbsenceActions {
  filteredData: Absence[];
  filteredStatus: string;
}
