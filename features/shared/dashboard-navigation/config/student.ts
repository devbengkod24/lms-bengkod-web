import {
  RiAwardLine,
  RiBookOpenLine,
  RiDashboardLine,
  RiHistoryLine,
  RiRoadMapLine,
} from "@remixicon/react";

import type { NavItem } from "../types/nav";

export const studentNavigation: NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard/student",
    icon: RiDashboardLine,
    exact: true,
    tourId: "tour-dashboard",
  },
  {
    id: "kelas",
    title: "Kelas",
    href: "/dashboard/student/pengguna",
    icon: RiBookOpenLine,
    tourId: "tour-kelas",
    dynamicChildren: true,
  },
  {
    id: "learning-path",
    title: "Learning Path",
    href: "/dashboard/student/learning-path",
    icon: RiRoadMapLine,
    tourId: "tour-learning-path",
  },
  {
    id: "sertifikat",
    title: "Sertifikat",
    href: "/dashboard/student/sertifikat",
    icon: RiAwardLine,
    tourId: "tour-sertifikat",
  },
  {
    id: "riwayat-kelas",
    title: "Riwayat Kelas",
    href: "/dashboard/student/kelas",
    icon: RiHistoryLine,
    tourId: "tour-riwayat-kelas",
    dynamicChildren: true,
  },
];
