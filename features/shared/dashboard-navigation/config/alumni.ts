import { RiAccountCircleLine, RiBriefcaseLine, RiDashboardLine } from "@remixicon/react";

import type { NavItem } from "../types/nav";

export const alumniNavigation: NavItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    href: "/dashboard/alumni",
    icon: RiDashboardLine,
    exact: true,
  },
  {
    id: "profil-saya",
    title: "Profil Saya",
    href: "/dashboard/alumni/profil",
    icon: RiAccountCircleLine,
  },
  {
    id: "lowongan-kerja",
    title: "Lowongan Kerja",
    href: "/dashboard/alumni/lowongan",
    icon: RiBriefcaseLine,
  },
];
