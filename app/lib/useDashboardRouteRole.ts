"use client";

import { usePathname } from "next/navigation";

// URL segment for navigation and presentation only. Permissions come from the session.
export function useDashboardRouteRole() {
  return usePathname().split("/")[2];
}
