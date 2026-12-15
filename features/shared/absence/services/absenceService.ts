import { getAbsenceStats, getAllAbsence, postUpdateStatusAbsence } from "@/app/api/absence";
import { getRole } from "@/app/api/general";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import type { AbsenceListResponse, AbsenceStats, Review } from "../types";
import { absenceRole, getStatusCode } from "../utils/absence";

const pageSize = 3;

export async function loadAbsenceRole() {
  const response = await getRole();
  return absenceRole(response.data.role);
}

export async function loadAbsences(role: string, search: string, page: number, filter: string) {
  const response = await getAllAbsence(search, page, pageSize, role, getStatusCode(filter));
  if (!response) return;
  // The request helper already unwraps the Axios response.
  const { data, meta } = response as unknown as AbsenceListResponse;
  return { rows: data || [], pagination: meta.pagination };
}

export async function loadAbsenceStats(role: string): Promise<AbsenceStats | undefined> {
  const response = await getAbsenceStats(role);
  return response?.data;
}

export async function saveAbsenceReview(
  role: string, review: Review, note: string, decision: { status: number; message: string }
) {
  const response = await postUpdateStatusAbsence(
    review.presenceId, review.absenceId, decision.status, note, role
  );
  return getApiSuccessMessage(response, decision.message);
}
