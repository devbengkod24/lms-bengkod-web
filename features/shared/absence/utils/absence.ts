import type { AbsenceStats, Review } from "../types";

const filters: Record<string, { code?: number; label: string }> = {
  semua: { label: "Absensi" },
  menunggu: { code: 1, label: "Menunggu" },
  approved: { code: 2, label: "Diterima" },
  rejected: { code: 3, label: "Ditolak" },
};

export function getStatusCode(filter: string) {
  return filters[filter]?.code;
}

export function getStatusLabel(filter: string) {
  return filters[filter]?.label ?? "Menunggu";
}

export function absenceRole(role: string) {
  return role === "superadmin" ? "admin" : role;
}

export function absenceTotals(stats?: Partial<AbsenceStats>) {
  return {
    totalAll: stats?.total ?? 0,
    totalMenunggu: stats?.menunggu ?? 0,
    totalApproved: stats?.diterima ?? 0,
    totalRejected: stats?.ditolak ?? 0,
  };
}

export function reviewDecision(action: Review["action"]) {
  return action === "approve"
    ? { status: 2, message: "Absen Mahasiswa Diterima" }
    : { status: 3, message: "Absen Mahasiswa Ditolak" };
}
