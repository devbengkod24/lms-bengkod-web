import {
  RiArticleLine,
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCoinLine,
  RiDashboardLine,
  RiFileHistoryLine,
  RiGraduationCapLine,
  RiGroupLine,
  RiImageLine,
  RiPriceTag3Line,
  RiRoadMapLine,
} from "@remixicon/react";

import type { NavItem } from "../types/nav";

export const superadminNavigation: NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard/superadmin",
    icon: RiDashboardLine,
    exact: true,
  },
  {
    id: "kelas",
    title: "Kelas",
    href: "/dashboard/superadmin/kelas",
    icon: RiBookOpenLine,
  },
  {
    id: "absensi",
    title: "Absensi",
    href: "/dashboard/superadmin/absensi",
    icon: RiCalendarCheckLine,
  },
  {
    id: "pengguna",
    title: "Pengguna",
    href: "/dashboard/superadmin/pengguna",
    icon: RiGroupLine,
    children: [
      { title: "Admin", href: "/dashboard/superadmin/pengguna/admin" },
      { title: "Dosen", href: "/dashboard/superadmin/pengguna/dosen" },
      { title: "Asisten", href: "/dashboard/superadmin/pengguna/asisten" },
      { title: "Mahasiswa", href: "/dashboard/superadmin/pengguna/mahasiswa" },
    ],
  },
  {
    id: "kursus",
    title: "Kursus",
    href: "/dashboard/superadmin/kursus",
    icon: RiGraduationCapLine,
  },
  {
    id: "kategori-learning-path",
    title: "Kategori Learning Path",
    href: "/dashboard/superadmin/kategori-learning-path",
    icon: RiPriceTag3Line,
  },
  {
    id: "learning-path",
    title: "Learning Path",
    href: "/dashboard/superadmin/learning-path",
    icon: RiRoadMapLine,
  },
  {
    id: "manajemen-konten",
    title: "Manajemen Konten",
    href: "/dashboard/superadmin/pertanyaan",
    icon: RiArticleLine,
    children: [
      { title: "Pertanyaan", href: "/dashboard/superadmin/pertanyaan" },
      { title: "Feedback", href: "/dashboard/superadmin/feedback" },
      { title: "Event", href: "/dashboard/superadmin/event" },
    ],
  },
  {
    id: "token",
    title: "Token",
    href: "/dashboard/superadmin/token",
    icon: RiCoinLine,
  },
  {
    id: "aset-gambar",
    title: "Aset Gambar",
    href: "/dashboard/superadmin/aset-gambar",
    icon: RiImageLine,
  },
  {
    id: "log-aktivitas",
    title: "Log Aktivitas",
    href: "/dashboard/superadmin/log-aktivitas",
    icon: RiFileHistoryLine,
  },
];
