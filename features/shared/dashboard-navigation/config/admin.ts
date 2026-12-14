import {
  RiArticleLine,
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCoinLine,
  RiDashboardLine,
  RiGraduationCapLine,
  RiGroupLine,
  RiNodeTree,
  RiPriceTag3Line,
  RiRoadMapLine,
} from "@remixicon/react";

import type { NavItem } from "../types/nav";

export const adminNavigation: NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard/admin",
    icon: RiDashboardLine,
    exact: true,
  },
  {
    id: "pengguna",
    title: "Pengguna",
    href: "/dashboard/admin/pengguna",
    icon: RiGroupLine,
    children: [
      { title: "Dosen", href: "/dashboard/admin/pengguna/dosen" },
      { title: "Asisten", href: "/dashboard/admin/pengguna/asisten" },
      { title: "Mahasiswa", href: "/dashboard/admin/pengguna/mahasiswa" },
    ],
  },
  {
    id: "kelas",
    title: "Kelas",
    href: "/dashboard/admin/kelas",
    icon: RiBookOpenLine,
  },
  {
    id: "kategori-kelas",
    title: "Kategori Kelas",
    href: "/dashboard/admin/kategori-kelas",
    icon: RiNodeTree,
  },
  {
    id: "absensi",
    title: "Absensi",
    href: "/dashboard/admin/absensi",
    icon: RiCalendarCheckLine,
  },
  {
    id: "kursus",
    title: "Kursus",
    href: "/dashboard/admin/kursus",
    icon: RiGraduationCapLine,
  },
  {
    id: "kategori-learning-path",
    title: "Kategori Learning Path",
    href: "/dashboard/admin/kategori-learning-path",
    icon: RiPriceTag3Line,
  },
  {
    id: "learning-path",
    title: "Learning Path",
    href: "/dashboard/admin/learning-path",
    icon: RiRoadMapLine,
  },
  {
    id: "manajemen-konten",
    title: "Manajemen Konten",
    href: "/dashboard/admin/pertanyaan",
    icon: RiArticleLine,
    children: [
      { title: "Pertanyaan", href: "/dashboard/admin/pertanyaan" },
      { title: "Feedback", href: "/dashboard/admin/feedback" },
      { title: "Event", href: "/dashboard/admin/event" },
    ],
  },
  {
    id: "token",
    title: "Token",
    href: "/dashboard/admin/token",
    icon: RiCoinLine,
  },
];
