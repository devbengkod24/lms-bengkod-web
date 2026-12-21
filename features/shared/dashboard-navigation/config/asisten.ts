import { RiBookOpenLine, RiCalendarCheckLine, RiDashboardLine } from "@remixicon/react";

import type { NavItem } from "../types/nav";

export const asistenNavigation: NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard/asisten",
    icon: RiDashboardLine,
    exact: true,
  },
  {
    id: "kelas",
    title: "Kelas",
    href: "/dashboard/asisten/kelas",
    icon: RiBookOpenLine,
  },
  {
    id: "absensi",
    title: "Absensi",
    href: "/dashboard/asisten/absensi",
    icon: RiCalendarCheckLine,
  },
];
