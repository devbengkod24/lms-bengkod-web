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
