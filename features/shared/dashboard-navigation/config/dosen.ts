import { RiBookOpenLine, RiCalendarCheckLine, RiDashboardLine } from "@remixicon/react";

import type { NavItem } from "../types/nav";

export const dosenNavigation: NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard/dosen",
    icon: RiDashboardLine,
    exact: true,
  },
  {
    id: "kelas",
    title: "Kelas",
    href: "/dashboard/dosen/kelas",
    icon: RiBookOpenLine,
  },
  {
    id: "absensi",
    title: "Absensi",
    href: "/dashboard/dosen/absensi",
    icon: RiCalendarCheckLine,
  },
];
