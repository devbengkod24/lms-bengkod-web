import type { UserRoleKind } from "../types";

export interface UserRoleConfig {
  kind: UserRoleKind;
  label: string;
  pluralLabel: string;
  subtitle: string;
  searchPlaceholder: string;
  identityLabel: string;
  identityPlaceholder: string;
  editIdParam: string;
  addButtonLabel: string;
  hasCreatedAt?: boolean;
  hasPhone?: boolean;
  hasSignature?: boolean;
  hasImport?: boolean;
  hasClassrooms?: boolean;
}

export const USER_ROLE_CONFIG: Record<UserRoleKind, UserRoleConfig> = {
  admin: {
    kind: "admin",
    label: "Admin",
    pluralLabel: "Pengguna Admin",
    subtitle: "Kelola akun administrator, kode identitas, dan status akses LMS Bengkel Koding",
    searchPlaceholder: "Cari nama, kode, atau email...",
    identityLabel: "Kode Identitas",
    identityPlaceholder: "Contoh: ADM-001",
    editIdParam: "idAdmin",
    addButtonLabel: "Tambah Admin",
    hasCreatedAt: true,
  },
  dosen: {
    kind: "dosen",
    label: "Dosen",
    pluralLabel: "Pengguna Dosen",
    subtitle: "Kelola akun dosen pengampu, NPP, dan status aktif LMS Bengkel Koding",
    searchPlaceholder: "Cari nama dosen, NPP, atau email...",
    identityLabel: "NPP",
    identityPlaceholder: "Contoh: 0686.11.2010.401",
    editIdParam: "idLecture",
    addButtonLabel: "Tambah Dosen",
    hasSignature: true,
  },
  asisten: {
    kind: "asisten",
    label: "Asisten",
    pluralLabel: "Pengguna Asisten",
    subtitle: "Kelola akun asisten pengajar, NIM, kelas & siswa yang dibimbing, serta status aktif",
    searchPlaceholder: "Cari nama asisten, NIM, atau email...",
    identityLabel: "NIM",
    identityPlaceholder: "Contoh: A11.2023.15001",
    editIdParam: "idAssistant",
    addButtonLabel: "Tambah Asisten",
    hasPhone: true,
    hasClassrooms: true,
  },
  mahasiswa: {
    kind: "mahasiswa",
    label: "Mahasiswa",
    pluralLabel: "Pengguna Mahasiswa",
    subtitle: "Kelola akun mahasiswa, NIM, dan status aktif LMS Bengkel Koding",
    searchPlaceholder: "Cari nama mahasiswa, NIM, atau email...",
    identityLabel: "NIM",
    identityPlaceholder: "Contoh: A11.2022.14001",
    editIdParam: "idStudent",
    addButtonLabel: "Tambah Mahasiswa",
    hasImport: true,
  },
};

export function formatShortDate(raw?: string | null): string {
  if (!raw) return "—";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
