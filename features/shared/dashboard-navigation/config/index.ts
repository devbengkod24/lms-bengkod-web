import type { DashboardRole, NavItem } from "../types/nav";
import { adminNavigation } from "./admin";
import { asistenNavigation } from "./asisten";
import { dosenNavigation } from "./dosen";
import { studentNavigation } from "./student";
import { superadminNavigation } from "./superadmin";

const NAVIGATION_BY_ROLE: Record<DashboardRole, NavItem[]> = {
  superadmin: superadminNavigation,
  admin: adminNavigation,
  dosen: dosenNavigation,
  asisten: asistenNavigation,
  student: studentNavigation,
};

export function getNavigation(role: DashboardRole): NavItem[] {
  return NAVIGATION_BY_ROLE[role];
}

const sections = [
  { title: "Akademik", ids: ["kelas", "kategori-kelas", "absensi", "riwayat-kelas", "sertifikat"] },
  { title: "Kurikulum & Konten", ids: ["kursus", "kategori-learning-path", "learning-path", "manajemen-konten", "aset-gambar"] },
  { title: "Sistem", ids: ["pengguna", "token", "log-aktivitas"] },
];

export function groupNavigation(items: NavItem[]) {
  // Dashboard dan menu baru yang belum dikategorikan tetap terlihat.
  const main = items.filter((item) => !sections.some(({ ids }) => ids.includes(item.id)));
  return [
    { title: "Menu Utama", items: main },
    ...sections.map(({ title, ids }) => ({
      title,
      items: items.filter((item) => ids.includes(item.id)),
    })),
  ].filter((group) => group.items.length > 0);
}
